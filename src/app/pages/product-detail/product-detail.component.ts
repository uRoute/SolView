import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { TranslationService } from '../../core/i18n/translation.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Product, Review } from '../../core/models/solview.models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TranslatePipe],
  template: `
    <div class="detail-page">
      <div class="container-xl">
        <a routerLink="/explore" class="back-link">
          {{ i18n.isRtl() ? '→' : '←' }} {{ 'detail.back' | translate }}
        </a>

        @if (loading()) {
          <div class="state-box surface-card">{{ 'detail.loading' | translate }}</div>
        } @else if (errorMsg()) {
          <div class="state-box surface-card">
            <h3>{{ 'detail.unavailable' | translate }}</h3>
            <p>{{ errorMsg() }}</p>
            <a routerLink="/explore" class="btn-secondary">{{ 'detail.returnExplore' | translate }}</a>
          </div>
        } @else if (product(); as p) {
          <div class="detail-grid">
            <div class="detail-main">
              <div class="detail-card surface-card">
                <div class="top-badges">
                  <span class="badge" [class]="'badge-' + p.tagColor">{{ i18n.translateCategory(p.tag) }}</span>
                  <span class="badge badge-cyan">{{ i18n.translateType(p.type) }}</span>
                  @if (p.featured) {
                    <span class="badge badge-green">{{ 'detail.featured' | translate }}</span>
                  }
                </div>

                <h1 class="detail-title font-jakarta">{{ p.title }}</h1>

                <div class="creator-strip">
                  <div class="c-avatar" [style.background]="p.creator.avatarColor">
                    {{ p.creator.avatar }}
                    @if (p.creator.verified) {
                      <span class="v-dot" [title]="'detail.verified' | translate">✓</span>
                    }
                  </div>
                  <div>
                    <div class="c-name">
                      {{ p.creator.name }}
                      @if (p.creator.verified) {
                        <span class="verified-text">{{ 'detail.verified' | translate }}</span>
                      }
                    </div>
                    <div class="c-handle">&#64;{{ p.creator.username }}</div>
                  </div>
                  <div class="c-stats">
                    <span>★ {{ p.rating || ('landing.new' | translate) }}</span>
                    <span>•</span>
                    <span>{{ p.reviewsCount }} {{ (p.reviewsCount === 1 ? 'explore.review' : 'explore.reviews') | translate }}</span>
                    <span>•</span>
                    <span>{{ p.salesCount }} {{ 'landing.sales' | translate }}</span>
                  </div>
                </div>

                <p class="detail-desc">{{ p.description }}</p>

                @if (p.deliverables.length > 0) {
                  <div class="deliverables-box">
                    <h3>{{ 'detail.whatsIncluded' | translate }}</h3>
                    <ul>
                      @for (item of p.deliverables; track item) {
                        <li>
                          <span class="check-icon">✓</span>
                          {{ item }}
                        </li>
                      }
                    </ul>
                  </div>
                }
              </div>

              <!-- Reviews -->
              <div class="detail-card surface-card reviews-card">
                <div class="reviews-header">
                  <h2>{{ 'detail.customerReviews' | translate }} ({{ reviews().length }})</h2>
                  @if (p.rating > 0) {
                    <span class="avg-pill">★ {{ p.rating }} / 5.0</span>
                  }
                </div>

                @if (auth.isAuthenticated() && !isOwner()) {
                  <form class="review-form" (ngSubmit)="submitReview()">
                    <div class="rf-top">
                      <label>{{ 'detail.leaveReview' | translate }}</label>
                      <div class="star-picker">
                        @for (star of [1, 2, 3, 4, 5]; track star) {
                          <button
                            type="button"
                            class="star-btn"
                            [class.active]="star <= reviewRating"
                            (click)="reviewRating = star"
                          >
                            ★
                          </button>
                        }
                      </div>
                    </div>
                    <textarea
                      name="reviewComment"
                      [(ngModel)]="reviewComment"
                      rows="3"
                      [placeholder]="'detail.reviewPlaceholder' | translate"
                      required
                    ></textarea>
                    <button type="submit" class="btn-secondary" [disabled]="submittingReview()">
                      {{ (submittingReview() ? 'detail.submitting' : 'detail.postReview') | translate }}
                    </button>
                  </form>
                }

                @if (reviews().length === 0) {
                  <p class="muted-empty">{{ 'detail.noReviews' | translate }}</p>
                } @else {
                  <div class="reviews-list">
                    @for (rev of reviews(); track rev._id) {
                      <div class="review-item">
                        <div class="rev-head">
                          <div class="rev-avatar" [style.background]="rev.user.avatarColor">
                            {{ rev.user.avatar }}
                          </div>
                          <div>
                            <div class="rev-name">{{ rev.user.name }}</div>
                            <div class="rev-date">{{ rev.createdAt | date: 'mediumDate' }}</div>
                          </div>
                          <div class="rev-stars">{{ getStars(rev.rating) }}</div>
                        </div>
                        <p class="rev-comment">{{ rev.comment }}</p>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>

            <!-- Right column: Checkout card -->
            <aside class="checkout-sidebar">
              <div class="checkout-card surface-card">
                <div class="price-row">
                  <span class="price-big">\${{ p.price }}</span>
                  <span class="price-period">{{ i18n.translatePeriod(p.period) }}</span>
                </div>

                <div class="meta-rows">
                  <div class="meta-row">
                    <span>{{ 'detail.category' | translate }}</span>
                    <strong>{{ i18n.translateCategory(p.category) }}</strong>
                  </div>
                  <div class="meta-row">
                    <span>{{ 'detail.deliveryAccess' | translate }}</span>
                    <strong>{{ p.turnaround || '24–48 hours' }}</strong>
                  </div>
                  <div class="meta-row">
                    <span>{{ 'detail.totalSales' | translate }}</span>
                    <strong>{{ p.salesCount }}</strong>
                  </div>
                </div>

                @if (isOwner()) {
                  <div class="owner-notice">
                    {{ 'detail.ownerNotice' | translate }}
                  </div>
                  <a routerLink="/dashboard" class="btn-secondary w-full">{{ 'landing.goToDashboard' | translate }}</a>
                } @else {
                  <div class="notes-group">
                    <label for="order-notes">{{ 'detail.projectBrief' | translate }}</label>
                    <textarea
                      id="order-notes"
                      [(ngModel)]="orderNotes"
                      rows="3"
                      [placeholder]="'detail.briefPlaceholder' | translate"
                    ></textarea>
                  </div>

                  <button
                    class="btn-primary w-full buy-btn"
                    [disabled]="purchasing()"
                    (click)="purchaseProduct()"
                  >
                    {{ purchasing() ? ('detail.processing' | translate) : (('detail.completePurchase' | translate) + ' — $' + p.price) }}
                  </button>

                  @if (!auth.isAuthenticated()) {
                    <p class="login-hint">
                      {{ 'detail.loginHint1' | translate }} <a routerLink="/login">{{ 'nav.signIn' | translate }}</a> {{ 'detail.loginHint2' | translate }}
                    </p>
                  }
                }
              </div>
            </aside>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .detail-page {
      padding: 96px 0 80px;
      min-height: 100vh;
      background: var(--bg-base);
    }
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--text-muted);
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 24px;
      transition: color 0.2s;
      &:hover { color: var(--text-primary); }
    }
    .state-box {
      padding: 48px 24px;
      text-align: center;
      color: var(--text-muted);
      h3 { color: var(--text-primary); margin: 0 0 8px; }
    }
    .detail-grid {
      display: grid;
      grid-template-columns: 1.65fr 1fr;
      gap: 24px;
      align-items: start;
    }
    .detail-main {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .detail-card {
      padding: 28px;
      &:hover { transform: none; }
    }
    .top-badges {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 14px;
    }
    .detail-title {
      font-size: clamp(26px, 3.5vw, 38px);
      font-weight: 900;
      letter-spacing: -1px;
      margin: 0 0 20px;
      color: var(--text-primary);
    }
    .creator-strip {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 16px;
      background: var(--bg-surface-2);
      border: 1px solid var(--border);
      border-radius: 12px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .c-avatar {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-weight: 700;
      font-size: 16px;
      position: relative;
      flex-shrink: 0;
    }
    .v-dot {
      position: absolute;
      bottom: -3px;
      right: -3px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--primary);
      color: #fff;
      font-size: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid var(--bg-surface-2);
    }
    .c-name {
      font-weight: 700;
      font-size: 15px;
      color: var(--text-primary);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .verified-text {
      font-size: 11px;
      padding: 2px 7px;
      border-radius: 100px;
      background: rgba(16, 185, 129, 0.14);
      color: var(--success);
      font-weight: 600;
    }
    .c-handle { font-size: 12px; color: var(--text-muted); }
    .c-stats {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--text-secondary);
      font-weight: 500;
    }
    .detail-desc {
      font-size: 15px;
      line-height: 1.75;
      color: var(--text-secondary);
      margin: 0 0 24px;
    }
    .deliverables-box {
      padding-top: 20px;
      border-top: 1px solid var(--border);
      h3 {
        font-size: 15px;
        font-weight: 700;
        color: var(--text-primary);
        margin: 0 0 12px;
      }
      ul {
        list-style: none;
        padding: 0;
        margin: 0;
        display: grid;
        gap: 10px;
      }
      li {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 14px;
        color: var(--text-secondary);
      }
    }
    .check-icon {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: rgba(16, 185, 129, 0.14);
      color: var(--success);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      flex-shrink: 0;
    }
    .reviews-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
      h2 { font-size: 18px; font-weight: 700; margin: 0; color: var(--text-primary); }
    }
    .avg-pill {
      padding: 4px 12px;
      border-radius: 100px;
      background: rgba(245, 158, 11, 0.14);
      color: #F59E0B;
      font-weight: 700;
      font-size: 13px;
    }
    .review-form {
      background: var(--bg-surface-2);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      textarea {
        width: 100%;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid var(--border);
        background: var(--bg-surface);
        color: var(--text-primary);
        font-family: inherit;
        font-size: 14px;
        resize: vertical;
      }
    }
    .rf-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      label { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
    }
    .star-picker { display: flex; gap: 4px; }
    .star-btn {
      background: none;
      border: none;
      font-size: 20px;
      color: var(--text-muted);
      cursor: pointer;
      &.active { color: #F59E0B; }
    }
    .reviews-list { display: flex; flex-direction: column; gap: 14px; }
    .review-item {
      padding: 14px;
      border-radius: 12px;
      background: var(--bg-surface-2);
      border: 1px solid var(--border);
    }
    .rev-head {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
    }
    .rev-avatar {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-weight: 700;
      font-size: 13px;
    }
    .rev-name { font-weight: 700; font-size: 13.5px; color: var(--text-primary); }
    .rev-date { font-size: 11px; color: var(--text-muted); }
    .rev-stars { margin-left: auto; color: #F59E0B; font-size: 13px; }
    .rev-comment { margin: 0; font-size: 13.5px; color: var(--text-secondary); line-height: 1.55; }
    .muted-empty { color: var(--text-muted); font-size: 14px; margin: 0; }
    .checkout-sidebar { position: sticky; top: 92px; }
    .checkout-card {
      padding: 26px;
      &:hover { transform: none; }
    }
    .price-row {
      display: flex;
      align-items: baseline;
      gap: 6px;
      margin-bottom: 20px;
    }
    .price-big {
      font-size: 40px;
      font-weight: 900;
      font-family: 'Plus Jakarta Sans', sans-serif;
      color: var(--text-primary);
      letter-spacing: -1.5px;
    }
    .price-period { font-size: 15px; color: var(--text-muted); }
    .meta-rows {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 16px 0;
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      margin-bottom: 18px;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      font-size: 13.5px;
      color: var(--text-muted);
      strong { color: var(--text-primary); }
    }
    .notes-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 16px;
      label { font-size: 12.5px; font-weight: 600; color: var(--text-secondary); }
      textarea {
        width: 100%;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid var(--border);
        background: var(--bg-surface);
        color: var(--text-primary);
        font-family: inherit;
        font-size: 13.5px;
        resize: vertical;
      }
    }
    .w-full { width: 100%; }
    .owner-notice {
      padding: 12px;
      border-radius: 10px;
      background: rgba(124, 58, 237, 0.12);
      border: 1px solid rgba(124, 58, 237, 0.25);
      color: var(--text-secondary);
      font-size: 13px;
      margin-bottom: 14px;
    }
    .login-hint {
      text-align: center;
      font-size: 12.5px;
      color: var(--text-muted);
      margin: 12px 0 0;
      a { color: var(--primary-light); font-weight: 600; }
    }
    .badge-orange { background: rgba(245, 158, 11, 0.12); color: #F59E0B; border: 1px solid rgba(245, 158, 11, 0.25); }
    .badge-red { background: rgba(239, 68, 68, 0.12); color: #EF4444; border: 1px solid rgba(239, 68, 68, 0.25); }
    .badge-teal { background: rgba(20, 184, 166, 0.12); color: #14B8A6; border: 1px solid rgba(20, 184, 166, 0.25); }
    .badge-pink { background: rgba(236, 72, 153, 0.12); color: #EC4899; border: 1px solid rgba(236, 72, 153, 0.25); }
    @media (max-width: 900px) {
      .detail-grid { grid-template-columns: 1fr; }
      .checkout-sidebar { position: static; }
    }
  `],
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private orderService = inject(OrderService);
  private toast = inject(ToastService);
  auth = inject(AuthService);
  i18n = inject(TranslationService);

  product = signal<Product | null>(null);
  reviews = signal<Review[]>([]);
  loading = signal(true);
  errorMsg = signal('');
  purchasing = signal(false);
  submittingReview = signal(false);

  orderNotes = '';
  reviewRating = 5;
  reviewComment = '';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMsg.set('Invalid product ID.');
      this.loading.set(false);
      return;
    }
    this.loadProduct(id);
  }

  loadProduct(id: string): void {
    this.loading.set(true);
    this.productService.getProductById(id).subscribe({
      next: (res) => {
        this.product.set(res.product);
        this.reviews.set(res.reviews);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Could not load this product.');
        this.loading.set(false);
      },
    });
  }

  isOwner(): boolean {
    const user = this.auth.currentUser();
    const p = this.product();
    return Boolean(user && p && p.creator._id === user._id);
  }

  purchaseProduct(): void {
    const p = this.product();
    if (!p) return;

    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: `/product/${p._id}` } });
      return;
    }

    this.purchasing.set(true);
    this.orderService.createOrder(p._id, this.orderNotes).subscribe({
      next: () => {
        this.purchasing.set(false);
        this.orderNotes = '';
        this.product.update((curr) => (curr ? { ...curr, salesCount: curr.salesCount + 1 } : curr));
        this.toast.success(`Order confirmed for "${p.title}"! View it in your Dashboard.`);
      },
      error: (err) => {
        this.purchasing.set(false);
        this.toast.error(err?.error?.message || 'Purchase failed.');
      },
    });
  }

  submitReview(): void {
    const p = this.product();
    if (!p || !this.reviewComment.trim()) return;

    this.submittingReview.set(true);
    this.productService
      .addReview(p._id, { rating: this.reviewRating, comment: this.reviewComment.trim() })
      .subscribe({
        next: (res) => {
          this.submittingReview.set(false);
          this.reviewComment = '';
          this.reviews.update((list) => {
            const withoutMine = list.filter((r) => r._id !== res.review._id);
            return [res.review, ...withoutMine];
          });
          this.product.update((curr) =>
            curr ? { ...curr, rating: res.productRating, reviewsCount: res.reviewsCount } : curr
          );
          this.toast.success('Thank you! Your review has been posted.');
        },
        error: (err) => {
          this.submittingReview.set(false);
          this.toast.error(err?.error?.message || 'Could not post review.');
        },
      });
  }

  getStars(n: number): string {
    return '★'.repeat(Math.round(n)) + '☆'.repeat(Math.max(0, 5 - Math.round(n)));
  }
}
