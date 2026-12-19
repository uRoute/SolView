import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { CommunityPost } from '../models/solview.models';

@Injectable({ providedIn: 'root' })
export class CommunityService {
  private http = inject(HttpClient);

  getPosts(): Observable<{ posts: CommunityPost[] }> {
    return this.http.get<{ posts: CommunityPost[] }>(`${API_BASE_URL}/community`);
  }

  createPost(payload: {
    title: string;
    content: string;
    category: CommunityPost['category'];
    pinned?: boolean;
  }): Observable<{ post: CommunityPost }> {
    return this.http.post<{ post: CommunityPost }>(`${API_BASE_URL}/community`, payload);
  }

  toggleLike(postId: string): Observable<{ post: CommunityPost }> {
    return this.http.post<{ post: CommunityPost }>(`${API_BASE_URL}/community/${postId}/like`, {});
  }

  togglePin(postId: string): Observable<{ post: CommunityPost }> {
    return this.http.patch<{ post: CommunityPost }>(`${API_BASE_URL}/community/${postId}/pin`, {});
  }

  deletePost(postId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API_BASE_URL}/community/${postId}`);
  }
}
