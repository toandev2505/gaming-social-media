"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { walletService } from "../models/wallet.service";
import {
  BankAccountResponse,
  TransactionResponse,
  TransactionType,
  WalletResponse,
  WithdrawalResponse,
} from "../models/wallet.types";

export type TransactionFilterType = "ALL" | TransactionType;
export type DateRangeFilter = "all" | "7d" | "30d";

export function formatMoney(value: number | string | null | undefined): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatCoins(value: number | string | null | undefined): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return "0";
  return num.toLocaleString("vi-VN", {
    maximumFractionDigits: 2,
  });
}

export function formatTxDate(iso?: string): { dateText: string; timeText: string } {
  if (!iso) return { dateText: "Vừa xong", timeText: "" };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { dateText: iso, timeText: "" };
  return {
    dateText: d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }),
    timeText: d.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export function getTransactionTitle(type: TransactionType): string {
  switch (type) {
    case "TOP_UP":
      return "Nạp xu";
    case "DONATION_SENT":
      return "Ủng hộ streamer";
    case "DONATION_RECEIVED":
      return "Nhận donate";
    case "WITHDRAWAL":
      return "Rút tiền";
    case "ADJUSTMENT":
      return "Điều chỉnh số dư";
    default:
      return "Giao dịch";
  }
}

export function getStatusLabel(status: string): string {
  switch (status?.toUpperCase()) {
    case "COMPLETED":
    case "APPROVED":
      return "Hoàn tất";
    case "PENDING":
      return "Đang xử lý";
    case "REJECTED":
      return "Bị từ chối";
    case "FAILED":
      return "Thất bại";
    case "CANCELLED":
      return "Đã hủy";
    default:
      return status || "Đang xử lý";
  }
}

export function useWalletViewModel() {
  const [wallet, setWallet] = useState<WalletResponse | null>(null);
  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalResponse[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponse[]>([]);
  const [selectedBankId, setSelectedBankId] = useState<number | null>(null);

  const [txTypeFilter, setTxTypeFilter] =
    useState<TransactionFilterType>("ALL");
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>("all");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [referenceTimeMs, setReferenceTimeMs] = useState<number>(0);

  // Top-up modal states
  const [topUpModalOpen, setTopUpModalOpen] = useState(false);
  const [topUpAmountInput, setTopUpAmountInput] = useState("50");
  const [topUpSubmitting, setTopUpSubmitting] = useState(false);

  // Bank account modal states
  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [bankNameInput, setBankNameInput] = useState("");
  const [accountNumberInput, setAccountNumberInput] = useState("");
  const [accountHolderInput, setAccountHolderInput] = useState("");
  const [bankSubmitting, setBankSubmitting] = useState(false);

  // Withdrawal form states
  const [withdrawAmountInput, setWithdrawAmountInput] = useState("250.00");
  const [withdrawSubmitting, setWithdrawSubmitting] = useState(false);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const loadWalletData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const [walletRes, txPage, banksRes, wdPage] = await Promise.all([
        walletService.getMyWallet(),
        walletService.getTransactions(0, 20),
        walletService.getMyBankAccounts().catch(() => []),
        walletService.getMyWithdrawals(0, 10).catch(() => ({
          content: [],
          totalPages: 0,
          totalElements: 0,
          number: 0,
          size: 10,
        })),
      ]);

      setWallet(walletRes);
      setTransactions(txPage.content ?? []);
      setBankAccounts(banksRes);
      setWithdrawals(wdPage.content ?? []);

      if (banksRes.length > 0) {
        setSelectedBankId((prev) =>
          prev && banksRes.some((b) => b.id === prev) ? prev : banksRes[0].id
        );
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể tải thông tin ví và lịch sử giao dịch.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWalletData();
  }, [loadWalletData]);

  useEffect(() => {
    setReferenceTimeMs(Date.now());
  }, [transactions, dateFilter]);

  const coinBalance = Number(wallet?.coinBalance ?? 0);
  const cashBalance = Number(wallet?.cashBalance ?? 0);

  const filteredTransactions = useMemo(() => {
    const q = searchKeyword.trim().toLowerCase();

    return transactions.filter((tx) => {
      if (txTypeFilter !== "ALL" && tx.type !== txTypeFilter) {
        return false;
      }

      if (dateFilter !== "all" && tx.createdAt && referenceTimeMs > 0) {
        const ts = new Date(tx.createdAt).getTime();
        if (!Number.isNaN(ts)) {
          const days = dateFilter === "7d" ? 7 : 30;
          if (referenceTimeMs - ts > days * 24 * 60 * 60 * 1000) {
            return false;
          }
        }
      }

      if (q) {
        const title = getTransactionTitle(tx.type).toLowerCase();
        const status = getStatusLabel(tx.status).toLowerCase();
        const desc = (tx.description ?? "").toLowerCase();
        if (!title.includes(q) && !status.includes(q) && !desc.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [transactions, txTypeFilter, dateFilter, searchKeyword, referenceTimeMs]);

  const activeBankAccount = useMemo(
    () =>
      bankAccounts.find((b) => b.id === selectedBankId) ??
      bankAccounts[0] ??
      null,
    [bankAccounts, selectedBankId]
  );

  // Top-up handler
  const submitTopUp = async () => {
    const amount = Number(topUpAmountInput);
    if (!Number.isFinite(amount) || amount <= 0) {
      setErrorMessage("Vui lòng nhập số tiền nạp hợp lệ (> 0).");
      return;
    }

    try {
      setTopUpSubmitting(true);
      setErrorMessage(null);
      setFeedbackMessage(null);

      // Quy đổi mặc định 100 xu = $1.00 (có thể điều chỉnh theo cấu hình backend)
      const coins = Math.round(amount * 100);
      await walletService.topUp({ amount, coins });

      setTopUpModalOpen(false);
      setFeedbackMessage(
        `Nạp thành công ${formatMoney(amount)} (+${formatCoins(coins)} xu).`
      );
      await loadWalletData();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể thực hiện nạp xu.");
      }
    } finally {
      setTopUpSubmitting(false);
    }
  };

  // Bank account handler
  const submitAddBankAccount = async () => {
    const bankName = bankNameInput.trim();
    const accountNumber = accountNumberInput.trim();
    const accountHolderName = accountHolderInput.trim();

    if (!bankName || !accountNumber || !accountHolderName) {
      setErrorMessage("Vui lòng nhập đầy đủ tên ngân hàng, số tài khoản và chủ tài khoản.");
      return;
    }

    try {
      setBankSubmitting(true);
      setErrorMessage(null);
      setFeedbackMessage(null);

      const created = await walletService.addBankAccount({
        bankName,
        accountNumber,
        accountHolderName,
      });

      setBankModalOpen(false);
      setBankNameInput("");
      setAccountNumberInput("");
      setAccountHolderInput("");
      if (created?.id) {
        setSelectedBankId(created.id);
      }
      setFeedbackMessage(`Đã liên kết tài khoản ngân hàng ${bankName}.`);
      await loadWalletData();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể thêm tài khoản ngân hàng.");
      }
    } finally {
      setBankSubmitting(false);
    }
  };

  // Withdrawal handler
  const withdrawAmount = useMemo(() => {
    const parsed = Number(withdrawAmountInput);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [withdrawAmountInput]);

  const transferFee = 0;
  const youWillReceive = Math.max(0, withdrawAmount - transferFee);
  const balanceAfterWithdraw = Math.max(0, cashBalance - withdrawAmount);

  const setMaxWithdrawAmount = () => {
    setWithdrawAmountInput(cashBalance.toFixed(2));
  };

  const submitWithdrawal = async () => {
    if (!activeBankAccount) {
      setErrorMessage("Vui lòng liên kết tài khoản ngân hàng trước khi rút tiền.");
      setBankModalOpen(true);
      return;
    }
    if (withdrawAmount <= 0) {
      setErrorMessage("Số tiền rút phải lớn hơn 0.");
      return;
    }
    if (withdrawAmount > cashBalance) {
      setErrorMessage("Số dư tiền mặt không đủ để thực hiện yêu cầu rút tiền.");
      return;
    }

    try {
      setWithdrawSubmitting(true);
      setErrorMessage(null);
      setFeedbackMessage(null);

      await walletService.requestWithdrawal({
        bankAccountId: activeBankAccount.id,
        amount: withdrawAmount,
      });

      setFeedbackMessage(
        `Đã gửi yêu cầu rút ${formatMoney(withdrawAmount)} về ${activeBankAccount.bankName}.`
      );
      await loadWalletData();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể gửi yêu cầu rút tiền.");
      }
    } finally {
      setWithdrawSubmitting(false);
    }
  };

  // Export CSV
  const exportTransactionsCsv = () => {
    const headers = ["ID", "Loại giao dịch", "Tiền (USD)", "Xu", "Trạng thái", "Thời gian"];
    const rows = filteredTransactions.map((tx) => [
      tx.id,
      getTransactionTitle(tx.type),
      Number(tx.amount ?? 0).toFixed(2),
      Number(tx.coins ?? 0),
      getStatusLabel(tx.status),
      tx.createdAt ?? "",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows]
        .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
        .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "leemed-lich-su-giao-dich.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return {
    wallet,
    coinBalance,
    cashBalance,
    transactions: filteredTransactions,
    withdrawals,
    bankAccounts,
    activeBankAccount,
    selectedBankId,
    setSelectedBankId,
    txTypeFilter,
    setTxTypeFilter,
    dateFilter,
    setDateFilter,
    searchKeyword,
    setSearchKeyword,
    topUpModalOpen,
    setTopUpModalOpen,
    topUpAmountInput,
    setTopUpAmountInput,
    topUpSubmitting,
    submitTopUp,
    bankModalOpen,
    setBankModalOpen,
    bankNameInput,
    setBankNameInput,
    accountNumberInput,
    setAccountNumberInput,
    accountHolderInput,
    setAccountHolderInput,
    bankSubmitting,
    submitAddBankAccount,
    withdrawAmountInput,
    setWithdrawAmountInput,
    withdrawAmount,
    transferFee,
    youWillReceive,
    balanceAfterWithdraw,
    setMaxWithdrawAmount,
    withdrawSubmitting,
    submitWithdrawal,
    exportTransactionsCsv,
    loading,
    errorMessage,
    feedbackMessage,
    refresh: loadWalletData,
  };
}