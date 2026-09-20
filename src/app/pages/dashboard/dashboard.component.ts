import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  activeTab = signal<'overview' | 'products' | 'analytics' | 'community'>('overview');

  stats = [
    { label: 'Total Earnings', value: '$8,240', change: '+32%', up: true, icon: '💰', color: 'green' },
    { label: 'Active Customers', value: '284', change: '+18%', up: true, icon: '👥', color: 'blue' },
    { label: 'Products Listed', value: '7', change: '+2', up: true, icon: '📦', color: 'purple' },
    { label: 'Avg. Rating', value: '4.9★', change: '+0.2', up: true, icon: '⭐', color: 'yellow' },
  ];

  recentSales = [
    { buyer: 'Alex M.', product: 'Valorant Clip Package', amount: '$49', time: '2m ago', avatar: 'A', color: '#7C3AED' },
    { buyer: 'Jamie K.', product: 'Monthly Subscription', amount: '$29', time: '18m ago', avatar: 'J', color: '#06B6D4' },
    { buyer: 'Priya S.', product: 'Pro Editing Course', amount: '$99', time: '1h ago', avatar: 'P', color: '#10B981' },
    { buyer: 'Deon W.', product: 'Clip Package x5', amount: '$199', time: '3h ago', avatar: 'D', color: '#F59E0B' },
    { buyer: 'Yuki L.', product: 'Community Access', amount: '$15', time: '5h ago', avatar: 'Y', color: '#EF4444' },
  ];

  products = [
    { name: 'FPS Clip Package', type: 'Service', price: '$49/mo', sales: 89, status: 'active', rating: 4.9 },
    { name: 'Clipping Masterclass', type: 'Course', price: '$99', sales: 43, status: 'active', rating: 4.8 },
    { name: 'Clipper Community', type: 'Community', price: '$15/mo', sales: 156, status: 'active', rating: 4.7 },
    { name: 'IRL Highlight Reel', type: 'Service', price: '$19/clip', sales: 34, status: 'draft', rating: 0 },
  ];

  earningsData = [
    { month: 'Apr', value: 2100 },
    { month: 'May', value: 3400 },
    { month: 'Jun', value: 2800 },
    { month: 'Jul', value: 4100 },
    { month: 'Aug', value: 5600 },
    { month: 'Sep', value: 8240 },
  ];

  maxEarning = Math.max(...this.earningsData.map(e => e.value));
  getBarHeight(val: number) { return Math.round((val / this.maxEarning) * 100); }

  setTab(t: 'overview' | 'products' | 'analytics' | 'community') { this.activeTab.set(t); }
}
