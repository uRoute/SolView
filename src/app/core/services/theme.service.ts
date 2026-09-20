import { Injectable, signal, effect } from '@angular/core';

export type Theme = 'dark' | 'light';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly STORAGE_KEY = 'solview-theme';

  /** Reactive signal — components can read this directly */
  theme = signal<Theme>(this.loadTheme());

  constructor() {
    // Whenever theme signal changes: persist & apply to DOM
    effect(() => {
      const t = this.theme();
      document.documentElement.setAttribute('data-theme', t);
      localStorage.setItem(this.STORAGE_KEY, t);
    });
  }

  toggle(): void {
    this.theme.update(t => (t === 'dark' ? 'light' : 'dark'));
  }

  isDark(): boolean {
    return this.theme() === 'dark';
  }

  private loadTheme(): Theme {
    const saved = localStorage.getItem(this.STORAGE_KEY) || localStorage.getItem('cliphub-theme');
    return saved === 'light' ? 'light' : 'dark';
  }
}
