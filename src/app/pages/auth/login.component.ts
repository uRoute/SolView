import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { TranslationService } from '../../core/i18n/translation.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TranslatePipe],
  template: `
    <div class="auth-page hero-mesh">
      <div class="auth-card glass-card animate-fade-in-up">
        <div class="auth-header">
          <div class="auth-logo">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M5 3L19 12L5 21V3Z" fill="url(#loginLogoGrad)" />
              <defs>
                <linearGradient id="loginLogoGrad" x1="5" y1="3" x2="19" y2="21" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#A855F7" />
                  <stop offset="1" stop-color="#06B6D4" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h1 class="font-jakarta">{{ 'auth.welcomeBack' | translate }}</h1>
          <p>{{ 'auth.loginSubtitle' | translate }}</p>
        </div>

        @if (errorMsg()) {
          <div class="auth-error">{{ errorMsg() }}</div>
        }

        <form (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label for="login-email">{{ 'auth.email' | translate }}</label>
            <input
              id="login-email"
              type="email"
              name="email"
              [(ngModel)]="email"
              required
              placeholder="you@solview.io"
              autocomplete="email"
            />
          </div>

          <div class="form-group">
            <label for="login-password">{{ 'auth.password' | translate }}</label>
            <div class="password-wrap">
              <input
                id="login-password"
                [type]="showPassword() ? 'text' : 'password'"
                name="password"
                [(ngModel)]="password"
                required
                [placeholder]="'auth.enterPassword' | translate"
                autocomplete="current-password"
              />
              <button type="button" class="toggle-pw" (click)="showPassword.set(!showPassword())">
                {{ (showPassword() ? 'auth.hide' : 'auth.show') | translate }}
              </button>
            </div>
          </div>

          <button type="submit" class="btn-primary submit-btn" [disabled]="loading()">
            {{ (loading() ? 'auth.signingIn' : 'nav.signIn') | translate }}
          </button>
        </form>

        <!-- Quick Demo Role Fillers -->
        <div class="demo-box">
          <div class="demo-title">{{ 'auth.quickDemo' | translate }}</div>
          <div class="demo-btns">
            <button type="button" class="demo-btn" (click)="fillDemo('user')">
              <span class="badge badge-purple">{{ 'role.user' | translate }}</span>
              <span>kai&#64;solview.io</span>
            </button>
            <button type="button" class="demo-btn" (click)="fillDemo('admin')">
              <span class="badge badge-admin">{{ 'role.admin' | translate }}</span>
              <span>admin&#64;solview.io</span>
            </button>
          </div>
        </div>

        <p class="auth-switch">
          {{ 'auth.noAccount' | translate }}
          <a routerLink="/register">{{ 'auth.createOneFree' | translate }}</a>
        </p>
      </div>
    </div>
  `,
  styleUrl: './auth.styles.scss',
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  private i18n = inject(TranslationService);

  email = '';
  password = '';
  loading = signal(false);
  errorMsg = signal('');
  showPassword = signal(false);

  fillDemo(role: 'admin' | 'user'): void {
    if (role === 'admin') {
      this.email = 'admin@solview.io';
      this.password = 'Admin123!';
    } else {
      this.email = 'kai@solview.io';
      this.password = 'User123!';
    }
    this.errorMsg.set('');
  }

  onSubmit(): void {
    if (!this.email.trim() || !this.password) {
      this.errorMsg.set(
        this.i18n.lang() === 'ar'
          ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور.'
          : 'Please enter both your email and password.'
      );
      return;
    }

    this.loading.set(true);
    this.errorMsg.set('');

    this.auth.login(this.email.trim(), this.password).subscribe({
      next: ({ user }) => {
        this.loading.set(false);
        this.toast.success(
          this.i18n.lang() === 'ar' ? `مرحباً بعودتك، ${user.name}!` : `Welcome back, ${user.name}!`
        );
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        if (returnUrl) {
          this.router.navigateByUrl(returnUrl);
        } else {
          this.router.navigate([user.role === 'admin' ? '/admin' : '/dashboard']);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(
          err?.error?.message ||
            (this.i18n.lang() === 'ar'
              ? 'تعذر تسجيل الدخول. تأكد من تشغيل الخادم الخلفي.'
              : 'Unable to sign in. Make sure the backend server is running.')
        );
      },
    });
  }
}
