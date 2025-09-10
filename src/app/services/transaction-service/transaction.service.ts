import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  TransactionRequest,
  TransactionResponse,
  CreateTransactionRequest,
} from '../../interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private readonly baseUrl = `${environment.apiUrl}/movimientos`;

  constructor(private readonly http: HttpClient) {}

  getAllTransactions(): Observable<TransactionResponse[]> {
    return this.http.get<TransactionResponse[]>(this.baseUrl);
  }

  getTransactionById(id: string): Observable<TransactionResponse> {
    return this.http.get<TransactionResponse>(`${this.baseUrl}/${id}`);
  }

  getTransactionsByCustomerAndAccount(
    customerId: string,
    accountNumber: string,
    startDate?: string,
    endDate?: string
  ): Observable<TransactionResponse[]> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);

    return this.http.get<TransactionResponse[]>(
      `${this.baseUrl}/customer/${customerId}/account/${accountNumber}`,
      { params }
    );
  }

  createTransaction(
    transaction: CreateTransactionRequest
  ): Observable<TransactionResponse> {
    return this.http.post<TransactionResponse>(this.baseUrl, transaction);
  }

  updateTransaction(
    id: string,
    transaction: TransactionRequest
  ): Observable<TransactionResponse> {
    return this.http.put<TransactionResponse>(
      `${this.baseUrl}/${id}`,
      transaction
    );
  }

  deleteTransaction(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
