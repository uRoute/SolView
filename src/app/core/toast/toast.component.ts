import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast-item" [class]="'toast-' + toast.type" (click)="toastService.dismiss(toast.id)">
          <span class="toast-dot"></span>
          <span class="toast-msg">{{ toast.message }}</span>
          <button type="button" class="toast-close" aria-label="Dismiss">&times;</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 2000;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 380px;
      width: calc(100vw - 32px);
      pointer-events: none;
    }
    .toast-item {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 13px 16px;
      border-radius: 12px;
      background: var(--bg-surface-2);
      border: 1px solid var(--border);
      color: var(--text-primary);
      font-size: 13.5px;
      font-weight: 500;
      box-shadow: var(--shadow-md);
      cursor: pointer;
      animation: fadeInUp 0.25s ease forwards;
      backdrop-filter: blur(12px);
    }
    .toast-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .toast-success { border-color: rgba(16, 185, 129, 0.4); }
    .toast-success .toast-dot { background: #10B981; box-shadow: 0 0 8px rgba(16, 185, 129, 0.6); }
    .toast-error { border-color: rgba(239, 68, 68, 0.45); }
    .toast-error .toast-dot { background: #EF4444; box-shadow: 0 0 8px rgba(239, 68, 68, 0.6); }
    .toast-info { border-color: rgba(124, 58, 237, 0.4); }
    .toast-info .toast-dot { background: #A855F7; box-shadow: 0 0 8px rgba(168, 85, 247, 0.6); }
    .toast-msg { flex: 1; line-height: 1.4; }
    .toast-close {
      background: none;
      border: none;
      color: var(--text-muted);
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
      padding: 0 2px;
    }
  `],
})
export class ToastComponent {
  toastService = inject(ToastService);
}
