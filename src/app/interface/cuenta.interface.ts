export interface Cuenta {
  id?: string;
  accountNumber?: string;
  accountType: 'AHORRO' | 'CORRIENTE';
  initialBalance?: number;
  accountStatus?: boolean;
  customerId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CuentaResponse {
  id: string;
  accountNumber: string;
  accountType: 'AHORRO' | 'CORRIENTE';
  initialBalance: number;
  accountStatus: boolean;
  customerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateBalanceRequest {
  initialBalance: number;
}
