import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { TranslationService } from '../../core/i18n/translation.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { UserPlan } from '../../core/models/solview.models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TranslatePipe],
  template: `
    <div class="auth-page hero-mesh">
      <div class="auth-card glass-card animate-fade-in-up">
        <div class="auth-header">
          <div class="auth-logo">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M5 3L19 12L5 21V3Z" fill="url(#regLogoGrad)" />
              <defs>
                <linearGradient id="regLogoGrad" x1="5" y1="3" x2="19" y2="21" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#A855F7" />
                  <stop offset="1" stop-color="#06B6D4" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h1 class="font-jakarta">{{ 'auth.createAccountTitle' | translate }}</h1>
          <p>{{ 'auth.registerSubtitle' | translate }}</p>
        </div>

        @if (errorMsg()) {
          <div class="auth-error">{{ errorMsg() }}</div>
        }

        <form (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-row">
            <div class="form-group">
              <label for="reg-name">{{ 'auth.displayName' | translate }}</label>
              <input
                id="reg-name"
                type="text"
                name="name"
                [(ngModel)]="name"
                required
                placeholder="PixelClips"
              />
            </div>

            <div class="form-group">
              <label for="reg-username">{{ 'auth.handle' | translate }}</label>
              <input
                id="reg-username"
                type="text"
                name="username"
                [(ngModel)]="username"
                placeholder="pixelclips"
              />
            </div>
          </div>

          <div class="form-group">
            <label for="reg-email">{{ 'auth.email' | translate }}</label>
            <input
              id="reg-email"
              type="email"
              name="email"
              [(ngModel)]="email"
              required
              placeholder="you@example.com"
              autocomplete="email"
            />
          </div>

          <div class="form-group">
            <label for="reg-password">{{ 'auth.password' | translate }}</label>
            <div class="password-wrap">
              <input
                id="reg-password"
                [type]="showPassword() ? 'text' : 'password'"
                name="password"
                [(ngModel)]="password"
                required
                minlength="6"
                [placeholder]="'auth.minPassword' | translate"
                autocomplete="new-password"
              />
              <button type="button" class="toggle-pw" (click)="showPassword.set(!showPassword())">
                {{ (showPassword() ? 'auth.hide' : 'auth.show') | translate }}
              </button>
            </div>
          </div>

          <div class="form-group">
            <label>{{ 'auth.startingPlan' | translate }}</label>
            <div class="plan-picker">
              @for (p of plans; track p) {
                <button
                  type="button"
                  class="plan-chip"
                  [class.selected]="plan === p"
                  (click)="plan = p"
                >
                  {{ i18n.translatePlan(p) }}
                </button>
              }
            </div>
          </div>

          <button type="submit" class="btn-primary submit-btn" [disabled]="loading()">
            {{ (loading() ? 'auth.creatingAccount' : 'auth.createFreeBtn') | translate }}
          </button>
        </form>

        <p class="auth-switch">
          {{ 'auth.haveAccount' | translate }}
          <a routerLink="/login">{{ 'nav.signIn' | translate }}</a>
        </p>
      </div>
    </div>
  `,
  styleUrl: './auth.styles.scss',
})
export class RegisterComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  i18n = inject(TranslationService);

  name = '';
  username = '';
  email = '';
  password = '';
  plan: UserPlan = 'Free';
  plans: UserPlan[] = ['Free', 'Pro', 'Agency'];

  loading = signal(false);
  errorMsg = signal('');
  showPassword = signal(false);

  ngOnInit(): void {
    const qp = this.route.snapshot.queryParamMap.get('plan');
    if (qp === 'Free' || qp === 'Pro' || qp === 'Agency') {
      this.plan = qp;
    }
  }

  onSubmit(): void {
    if (!this.name.trim() || !this.email.trim() || this.password.length < 6) {
      this.errorMsg.set(
        this.i18n.lang() === 'ar'
          ? 'يرجى إكمال جميع الحقول المطلوبة (كلمة المرور 6 أحرف على الأقل).'
          : 'Please complete all required fields (password must be at least 6 characters).'
      );
      return;
    }

    this.loading.set(true);
    this.errorMsg.set('');

    this.auth
      .register({
        name: this.name.trim(),
        username: this.username.trim() || undefined,
        email: this.email.trim(),
        password: this.password,
        plan: this.plan,
      })
      .subscribe({
        next: ({ user }) => {
          this.loading.set(false);
          this.toast.success(
            this.i18n.lang() === 'ar' ? `أهلاً بك في SolView، ${user.name}!` : `Welcome to SolView, ${user.name}!`
          );
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.loading.set(false);
          this.errorMsg.set(err?.error?.message || 'Registration failed. Please try again.');
        },
      });
  }
}
