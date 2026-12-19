import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './core/navbar/navbar.component';
import { FooterComponent } from './core/footer/footer.component';
import { ToastComponent } from './core/toast/toast.component';
import { AuthService } from './core/services/auth.service';
import { TranslationService } from './core/i18n/translation.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, ToastComponent],
  template: `
    <app-navbar />
    <main>
      <router-outlet />
    </main>
    <app-footer />
    <app-toast />
  `,
  styles: [`
    main { min-height: 100vh; }
  `],
})
export class App implements OnInit {
  private auth = inject(AuthService);
  private i18n = inject(TranslationService);

  ngOnInit(): void {
    if (this.auth.token()) {
      this.auth.refreshProfile().subscribe({
        error: () => {
          // Handled by interceptor if 401; ignore offline backend on initial load
        },
      });
    }
  }
}
