import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cuenta, CuentaResponse, UpdateBalanceRequest } from '../../interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CuentaService {
  private readonly baseUrl = `${environment.apiUrl}/cuentas`;

  constructor(private readonly http: HttpClient) {}

  getAllCuentas(): Observable<CuentaResponse[]> {
    return this.http.get<CuentaResponse[]>(this.baseUrl);
  }

  getCuentaById(id: string): Observable<CuentaResponse> {
    return this.http.get<CuentaResponse>(`${this.baseUrl}/${id}`);
  }

  getCuentaByNumber(accountNumber: string): Observable<CuentaResponse> {
    return this.http.get<CuentaResponse>(
      `${this.baseUrl}/number/${accountNumber}`
    );
  }

  getCuentasByCustomer(customerId: string): Observable<CuentaResponse[]> {
    return this.http.get<CuentaResponse[]>(
      `${this.baseUrl}/customer/${customerId}`
    );
  }

  createCuenta(cuenta: Cuenta): Observable<CuentaResponse> {
    return this.http.post<CuentaResponse>(this.baseUrl, cuenta);
  }

  updateCuenta(id: string, cuenta: Cuenta): Observable<CuentaResponse> {
    return this.http.put<CuentaResponse>(`${this.baseUrl}/${id}`, cuenta);
  }

  updateBalance(
    accountNumber: string,
    balanceRequest: UpdateBalanceRequest
  ): Observable<CuentaResponse> {
    return this.http.patch<CuentaResponse>(
      `${this.baseUrl}/${accountNumber}/balance`,
      balanceRequest
    );
  }

  deleteCuenta(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
