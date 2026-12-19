import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../i18n/translate.pipe';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  currentYear = new Date().getFullYear();

  links = {
    product: [
      { key: 'nav.explore', route: '/explore', fragment: undefined },
      { key: 'nav.pricing', route: '/', fragment: 'pricing' },
      { key: 'nav.dashboard', route: '/dashboard', fragment: undefined },
      { key: 'footer.features', route: '/', fragment: 'features' },
    ],
    creators: [
      { key: 'footer.startSelling', route: '/register', fragment: undefined },
      { key: 'nav.signIn', route: '/login', fragment: undefined },
      { key: 'footer.gamingClips', route: '/explore', fragment: undefined },
      { key: 'footer.coursesCommunities', route: '/explore', fragment: undefined },
    ],
    company: [
      { key: 'footer.adminPortal', route: '/admin', fragment: undefined },
      { key: 'footer.creatorDashboard', route: '/dashboard', fragment: undefined },
      { key: 'footer.marketplace', route: '/explore', fragment: undefined },
      { key: 'footer.home', route: '/', fragment: undefined },
    ],
  };
}
