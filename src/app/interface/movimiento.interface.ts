export interface Movimiento {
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

export interface MovimientoResponse {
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

export interface MovimientoRequest {
  customerId: string;
  sourceAccount: string;
  amount: number;
}
