import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { DashboardStatsResponse, Order } from '../models/solview.models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);

  createOrder(productId: string, notes = ''): Observable<{ order: Order }> {
    return this.http.post<{ order: Order }>(`${API_BASE_URL}/orders`, { productId, notes });
  }

  getMyPurchases(): Observable<{ orders: Order[] }> {
    return this.http.get<{ orders: Order[] }>(`${API_BASE_URL}/orders/my-purchases`);
  }

  getMySales(): Observable<{ orders: Order[] }> {
    return this.http.get<{ orders: Order[] }>(`${API_BASE_URL}/orders/my-sales`);
  }

  getDashboardStats(): Observable<DashboardStatsResponse> {
    return this.http.get<DashboardStatsResponse>(`${API_BASE_URL}/orders/dashboard-stats`);
  }
}
