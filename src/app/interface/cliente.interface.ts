export interface Party {
  name: string;
  gender: string;
  age: number;
  identification: string;
  address: string;
  phone: string;
}

export interface Customer {
  password: string;
  status?: boolean;
}

export interface Cliente {
  id?: string;
  party: Party;
  customer: Customer;
}

export interface ClienteResponse {
  id: string;
  party: Party;
  customer: Customer;
  createdAt?: string;
  updatedAt?: string;
}
