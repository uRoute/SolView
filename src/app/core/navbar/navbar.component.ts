import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../services/theme.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { TranslationService } from '../i18n/translation.service';
import { TranslatePipe } from '../i18n/translate.pipe';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule, TranslatePipe],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  theme = inject(ThemeService);
  auth = inject(AuthService);
  i18n = inject(TranslationService);
  private toast = inject(ToastService);
  private router = inject(Router);

  menuOpen = false;

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  toggleLanguage(): void {
    this.i18n.toggle();
    this.toast.info(this.i18n.lang() === 'ar' ? 'تم التبديل إلى اللغة العربية' : 'Switched language to English');
  }

  logout(): void {
    this.closeMenu();
    this.auth.logout(false);
    this.toast.info(this.i18n.lang() === 'ar' ? 'تم تسجيل خروجك بنجاح.' : 'You have been signed out.');
    this.router.navigate(['/']);
  }
}
