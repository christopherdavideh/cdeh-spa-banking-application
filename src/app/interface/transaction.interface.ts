export interface TransactionRequest {
  id?: string;
  customerId: string;
  sourceAccount: string;
  initialBalance?: number;
  amount: number;
  availableBalance?: number;
  transactionStatus?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionResponse {
  id: string;
  customerId: string;
  sourceAccount: string;
  initialBalance: number;
  amount: number;
  availableBalance: number;
  transactionStatus: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionRequest {
  customerId: string;
  sourceAccount: string;
  amount: number;
}
