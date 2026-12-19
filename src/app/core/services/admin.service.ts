import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import {
  AdminOverviewResponse,
  Order,
  Product,
  ProductStatus,
  User,
  UserPlan,
  UserRole,
  UserStatus,
} from '../models/solview.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);

  getOverview(): Observable<AdminOverviewResponse> {
    return this.http.get<AdminOverviewResponse>(`${API_BASE_URL}/admin/overview`);
  }

  getUsers(filters: { role?: string; status?: string; search?: string } = {}): Observable<{
    users: User[];
  }> {
    let params = new HttpParams();
    if (filters.role && filters.role !== 'all') params = params.set('role', filters.role);
    if (filters.status && filters.status !== 'all') params = params.set('status', filters.status);
    if (filters.search?.trim()) params = params.set('search', filters.search.trim());
    return this.http.get<{ users: User[] }>(`${API_BASE_URL}/admin/users`, { params });
  }

  updateUser(
    id: string,
    payload: Partial<{ role: UserRole; status: UserStatus; verified: boolean; plan: UserPlan }>
  ): Observable<{ user: User }> {
    return this.http.patch<{ user: User }>(`${API_BASE_URL}/admin/users/${id}`, payload);
  }

  deleteUser(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API_BASE_URL}/admin/users/${id}`);
  }

  getProducts(filters: { status?: string; search?: string } = {}): Observable<{
    products: Product[];
  }> {
    let params = new HttpParams();
    if (filters.status && filters.status !== 'all') params = params.set('status', filters.status);
    if (filters.search?.trim()) params = params.set('search', filters.search.trim());
    return this.http.get<{ products: Product[] }>(`${API_BASE_URL}/admin/products`, { params });
  }

  moderateProduct(
    id: string,
    payload: Partial<{ status: ProductStatus; featured: boolean }>
  ): Observable<{ product: Product }> {
    return this.http.patch<{ product: Product }>(`${API_BASE_URL}/admin/products/${id}`, payload);
  }

  deleteProduct(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API_BASE_URL}/admin/products/${id}`);
  }

  getOrders(status?: string): Observable<{ orders: Order[] }> {
    let params = new HttpParams();
    if (status && status !== 'all') params = params.set('status', status);
    return this.http.get<{ orders: Order[] }>(`${API_BASE_URL}/admin/orders`, { params });
  }

  refundOrder(id: string): Observable<{ order: Order }> {
    return this.http.patch<{ order: Order }>(`${API_BASE_URL}/admin/orders/${id}/refund`, {});
  }
}
