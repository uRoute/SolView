import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  currentYear = new Date().getFullYear();

  socials = [
    { name: 'Twitter/X', href: '#', icon: 'X' },
    { name: 'Discord', href: '#', icon: 'D' },
    { name: 'YouTube', href: '#', icon: 'YT' },
    { name: 'TikTok', href: '#', icon: 'TT' },
  ];

  links = {
    product: [
      { label: 'Explore', href: '/explore' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Analytics', href: '#' },
    ],
    creators: [
      { label: 'Start Selling', href: '#' },
      { label: 'Creator Guide', href: '#' },
      { label: 'Community', href: '#' },
      { label: 'Affiliate Program', href: '#' },
    ],
    company: [
      { label: 'About', href: '#' },
      { label: 'Blog', href: '#' },
      { label: 'Careers', href: '#' },
      { label: 'Contact', href: '#' },
    ],
  };
}
