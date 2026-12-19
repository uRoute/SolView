import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Product, ProductStatus, ProductType, Review } from '../models/solview.models';

export interface ProductQueryParams {
  category?: string;
  type?: string;
  search?: string;
  sort?: string;
  featured?: boolean;
  limit?: number;
  page?: number;
}

export interface ProductPayload {
  title: string;
  description: string;
  type: ProductType;
  category: string;
  tag?: string;
  tagColor?: string;
  price: number;
  period: '/mo' | '/clip' | '/once';
  deliverables?: string[] | string;
  turnaround?: string;
  status?: ProductStatus;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);

  getProducts(query: ProductQueryParams = {}): Observable<{
    products: Product[];
    total: number;
    page: number;
    pages: number;
  }> {
    let params = new HttpParams();
    if (query.category && query.category !== 'All') params = params.set('category', query.category);
    if (query.type && query.type !== 'All') params = params.set('type', query.type);
    if (query.search?.trim()) params = params.set('search', query.search.trim());
    if (query.sort) params = params.set('sort', query.sort);
    if (query.featured) params = params.set('featured', 'true');
    if (query.limit) params = params.set('limit', String(query.limit));
    if (query.page) params = params.set('page', String(query.page));

    return this.http.get<{ products: Product[]; total: number; page: number; pages: number }>(
      `${API_BASE_URL}/products`,
      { params }
    );
  }

  getMyProducts(): Observable<{ products: Product[] }> {
    return this.http.get<{ products: Product[] }>(`${API_BASE_URL}/products/mine`);
  }

  getProductById(id: string): Observable<{ product: Product; reviews: Review[] }> {
    return this.http.get<{ product: Product; reviews: Review[] }>(`${API_BASE_URL}/products/${id}`);
  }

  createProduct(payload: ProductPayload): Observable<{ product: Product }> {
    return this.http.post<{ product: Product }>(`${API_BASE_URL}/products`, payload);
  }

  updateProduct(id: string, payload: Partial<ProductPayload>): Observable<{ product: Product }> {
    return this.http.put<{ product: Product }>(`${API_BASE_URL}/products/${id}`, payload);
  }

  deleteProduct(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API_BASE_URL}/products/${id}`);
  }

  addReview(
    productId: string,
    payload: { rating: number; comment: string }
  ): Observable<{ review: Review; productRating: number; reviewsCount: number }> {
    return this.http.post<{ review: Review; productRating: number; reviewsCount: number }>(
      `${API_BASE_URL}/products/${productId}/reviews`,
      payload
    );
  }
}
