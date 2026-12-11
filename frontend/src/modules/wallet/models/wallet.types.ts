export type TransactionType =
  | "TOP_UP"
  | "DONATION_SENT"
  | "DONATION_RECEIVED"
  | "WITHDRAWAL"
  | "ADJUSTMENT";

export type TransactionStatus =
  | "PENDING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";

export type WithdrawalStatus = "PENDING" | "APPROVED" | "REJECTED";

export type BankAccountStatus = "ACTIVE" | "INACTIVE";

export interface WalletResponse {
  id?: number;
  accountId: number;
  coinBalance: number | string;
  cashBalance: number | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionResponse {
  id: number;
  walletId: number;
  amount: number | string;
  coins: number | string;
  type: TransactionType;
  status: TransactionStatus;
  description?: string | null;
  balanceAfter?: number | string | null;
  createdAt?: string;
}

export interface BankAccountResponse {
  id: number;
  creatorId?: number;
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  status?: BankAccountStatus | string;
  createdAt?: string;
}

export interface WithdrawalResponse {
  id: number;
  creatorId?: number;
  bankAccountId: number;
  amount: number | string;
  status: WithdrawalStatus | string;
  rejectionReason?: string | null;
  createdAt?: string;
}

export interface TopUpRequest {
  amount: number;
  coins?: number;
  paymentMethod?: string;
}

export interface BankAccountRequest {
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
}

export interface CreateWithdrawalRequest {
  bankAccountId: number;
  amount: number;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  first?: boolean;
  last?: boolean;
  empty?: boolean;
}