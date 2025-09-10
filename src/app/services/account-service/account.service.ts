import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AccountRequest,
  AccountResponse,
  UpdateBalanceRequest,
} from '../../interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AccountService {
  private readonly baseUrl = `${environment.apiUrl}/cuentas`;

  constructor(private readonly http: HttpClient) {}

  getAllAccounts(): Observable<AccountResponse[]> {
    return this.http.get<AccountResponse[]>(this.baseUrl);
  }

  getAccountById(id: string): Observable<AccountResponse> {
    return this.http.get<AccountResponse>(`${this.baseUrl}/${id}`);
  }

  getAccountByNumber(accountNumber: string): Observable<AccountResponse> {
    return this.http.get<AccountResponse>(
      `${this.baseUrl}/number/${accountNumber}`
    );
  }

  getAccountsByCustomer(customerId: string): Observable<AccountResponse[]> {
    return this.http.get<AccountResponse[]>(
      `${this.baseUrl}/customer/${customerId}`
    );
  }

  createAccount(account: AccountRequest): Observable<AccountResponse> {
    return this.http.post<AccountResponse>(this.baseUrl, account);
  }

  updateAccount(
    id: string,
    account: AccountRequest
  ): Observable<AccountResponse> {
    return this.http.put<AccountResponse>(`${this.baseUrl}/${id}`, account);
  }

  updateBalance(
    accountNumber: string,
    balanceRequest: UpdateBalanceRequest
  ): Observable<AccountResponse> {
    return this.http.patch<AccountResponse>(
      `${this.baseUrl}/${accountNumber}/balance`,
      balanceRequest
    );
  }

  deleteAccount(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
