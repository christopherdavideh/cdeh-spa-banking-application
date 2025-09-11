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

export interface ClientRequest {
  id?: string;
  party: Party;
  customer: Customer;
}

export interface ClientResponse {
  customerId: string;
  party: Party;
  password: string;
  status?: boolean;
}
