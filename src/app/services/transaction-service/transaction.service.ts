import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Movimiento,
  MovimientoResponse,
  MovimientoRequest,
} from '../../interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class MovimientoService {
  private readonly baseUrl = `${environment.apiUrl}/movimientos`;

  constructor(private readonly http: HttpClient) {}

  getAllMovimientos(): Observable<MovimientoResponse[]> {
    return this.http.get<MovimientoResponse[]>(this.baseUrl);
  }

  getMovimientoById(id: string): Observable<MovimientoResponse> {
    return this.http.get<MovimientoResponse>(`${this.baseUrl}/${id}`);
  }

  getMovimientosByCustomerAndAccount(
    customerId: string,
    accountNumber: string,
    startDate?: string,
    endDate?: string
  ): Observable<MovimientoResponse[]> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);

    return this.http.get<MovimientoResponse[]>(
      `${this.baseUrl}/customer/${customerId}/account/${accountNumber}`,
      { params }
    );
  }

  createMovimiento(
    movimiento: MovimientoRequest
  ): Observable<MovimientoResponse> {
    return this.http.post<MovimientoResponse>(this.baseUrl, movimiento);
  }

  updateMovimiento(
    id: string,
    movimiento: Movimiento
  ): Observable<MovimientoResponse> {
    return this.http.put<MovimientoResponse>(
      `${this.baseUrl}/${id}`,
      movimiento
    );
  }

  deleteMovimiento(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
