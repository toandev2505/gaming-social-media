import { getJson, postJson } from "@/core/api/http-client";
import {
  BankAccountRequest,
  BankAccountResponse,
  CreateWithdrawalRequest,
  PageResponse,
  TopUpRequest,
  TransactionResponse,
  WalletResponse,
  WithdrawalResponse,
} from "./wallet.types";

function unwrapItem<T>(res: unknown): T {
  const wrapper = res as { data?: unknown; result?: unknown } | null;
  return (wrapper?.data ?? wrapper?.result ?? res) as T;
}

function unwrapList<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  const wrapper = res as {
    data?: unknown;
    content?: unknown;
    result?: unknown;
  } | null;
  if (Array.isArray(wrapper?.data)) return wrapper.data as T[];
  if (Array.isArray(wrapper?.content)) return wrapper.content as T[];
  if (Array.isArray(wrapper?.result)) return wrapper.result as T[];
  return [];
}

function unwrapPage<T>(res: unknown, fallbackSize = 10): PageResponse<T> {
  const unwrapped = unwrapItem<PageResponse<T> | T[]>(res);
  if (Array.isArray(unwrapped)) {
    return {
      content: unwrapped,
      totalPages: unwrapped.length > 0 ? 1 : 0,
      totalElements: unwrapped.length,
      number: 0,
      size: fallbackSize,
      first: true,
      last: true,
      empty: unwrapped.length === 0,
    };
  }
  return {
    content: Array.isArray(unwrapped?.content) ? unwrapped.content : [],
    totalPages: Number(unwrapped?.totalPages ?? 0),
    totalElements: Number(unwrapped?.totalElements ?? 0),
    number: Number(unwrapped?.number ?? 0),
    size: Number(unwrapped?.size ?? fallbackSize),
    first: Boolean(unwrapped?.first ?? true),
    last: Boolean(unwrapped?.last ?? true),
    empty: Boolean(unwrapped?.empty ?? false),
  };
}

export const walletService = {
  async getMyWallet(): Promise<WalletResponse> {
    const res = await getJson<unknown>("/api/v1/wallets/me");
    return unwrapItem<WalletResponse>(res);
  },

  async topUp(payload: TopUpRequest): Promise<TransactionResponse> {
    const res = await postJson<unknown, TopUpRequest>(
      "/api/v1/wallets/me/top-up",
      payload
    );
    return unwrapItem<TransactionResponse>(res);
  },

  async getTransactions(
    page = 0,
    size = 10
  ): Promise<PageResponse<TransactionResponse>> {
    const query = new URLSearchParams({
      page: String(page),
      size: String(size),
    });
    const res = await getJson<unknown>(
      `/api/v1/wallets/me/transactions?${query.toString()}`
    );
    return unwrapPage<TransactionResponse>(res, size);
  },

  async getMyBankAccounts(): Promise<BankAccountResponse[]> {
    const res = await getJson<unknown>("/api/v1/wallets/me/bank-accounts");
    return unwrapList<BankAccountResponse>(res);
  },

  async addBankAccount(
    payload: BankAccountRequest
  ): Promise<BankAccountResponse> {
    const res = await postJson<unknown, BankAccountRequest>(
      "/api/v1/wallets/me/bank-accounts",
      payload
    );
    return unwrapItem<BankAccountResponse>(res);
  },

  async requestWithdrawal(
    payload: CreateWithdrawalRequest
  ): Promise<WithdrawalResponse> {
    const res = await postJson<unknown, CreateWithdrawalRequest>(
      "/api/v1/wallets/me/withdrawals",
      payload
    );
    return unwrapItem<WithdrawalResponse>(res);
  },

  async getMyWithdrawals(
    page = 0,
    size = 10
  ): Promise<PageResponse<WithdrawalResponse>> {
    const query = new URLSearchParams({
      page: String(page),
      size: String(size),
    });
    const res = await getJson<unknown>(
      `/api/v1/wallets/me/withdrawals?${query.toString()}`
    );
    return unwrapPage<WithdrawalResponse>(res, size);
  },
};