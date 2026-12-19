import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { TranslationService } from '../../core/i18n/translation.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import {
  AdminOverviewResponse,
  Order,
  Product,
  ProductStatus,
  User,
  UserRole,
  UserStatus,
} from '../../core/models/solview.models';

type AdminTab = 'overview' | 'users' | 'products' | 'orders';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TranslatePipe],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
})
export class AdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private toast = inject(ToastService);
  auth = inject(AuthService);
  i18n = inject(TranslationService);

  activeTab = signal<AdminTab>('overview');
  loading = signal(true);

  overview = signal<AdminOverviewResponse | null>(null);
  users = signal<User[]>([]);
  products = signal<Product[]>([]);
  orders = signal<Order[]>([]);

  // Filters
  userSearch = '';
  userRoleFilter = 'all';
  userStatusFilter = 'all';

  productSearch = '';
  productStatusFilter = 'all';

  orderStatusFilter = 'all';

  maxMonthlyGMV = computed(() => {
    const months = this.overview()?.monthlyVolume ?? [];
    return Math.max(...months.map((m) => m.gmv), 1);
  });

  ngOnInit(): void {
    this.loadOverview();
    this.loadUsers();
    this.loadProducts();
    this.loadOrders();
  }

  setTab(tab: AdminTab): void {
    this.activeTab.set(tab);
  }

  getBarHeight(gmv: number): number {
    if (gmv <= 0) return 4;
    return Math.max(8, Math.round((gmv / this.maxMonthlyGMV()) * 100));
  }

  loadOverview(): void {
    this.loading.set(true);
    this.adminService.getOverview().subscribe({
      next: (res) => {
        this.overview.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.error(err?.error?.message || 'Failed to load admin overview.');
      },
    });
  }

  loadUsers(): void {
    this.adminService
      .getUsers({
        role: this.userRoleFilter,
        status: this.userStatusFilter,
        search: this.userSearch,
      })
      .subscribe({
        next: (res) => this.users.set(res.users),
      });
  }

  loadProducts(): void {
    this.adminService
      .getProducts({
        status: this.productStatusFilter,
        search: this.productSearch,
      })
      .subscribe({
        next: (res) => this.products.set(res.products),
      });
  }

  loadOrders(): void {
    this.adminService.getOrders(this.orderStatusFilter).subscribe({
      next: (res) => this.orders.set(res.orders),
    });
  }

  isSelf(user: User): boolean {
    return this.auth.currentUser()?._id === user._id;
  }

  toggleRole(user: User): void {
    const nextRole: UserRole = user.role === 'admin' ? 'user' : 'admin';
    this.adminService.updateUser(user._id, { role: nextRole }).subscribe({
      next: (res) => {
        this.users.update((list) => list.map((u) => (u._id === user._id ? res.user : u)));
        this.toast.success(`${user.name} is now a${nextRole === 'admin' ? 'n Admin' : ' Regular User'}.`);
        this.loadOverview();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Could not update role.'),
    });
  }

  toggleVerified(user: User): void {
    this.adminService.updateUser(user._id, { verified: !user.verified }).subscribe({
      next: (res) => {
        this.users.update((list) => list.map((u) => (u._id === user._id ? res.user : u)));
        this.toast.success(res.user.verified ? `Verified ${user.name}.` : `Removed verification for ${user.name}.`);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Could not update verification.'),
    });
  }

  toggleStatus(user: User): void {
    const nextStatus: UserStatus = user.status === 'active' ? 'suspended' : 'active';
    this.adminService.updateUser(user._id, { status: nextStatus }).subscribe({
      next: (res) => {
        this.users.update((list) => list.map((u) => (u._id === user._id ? res.user : u)));
        this.toast.info(`${user.name} account is now ${nextStatus}.`);
        this.loadOverview();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Could not update user status.'),
    });
  }

  deleteUser(user: User): void {
    if (!confirm(`Delete user "${user.name}" (${user.email})? Their listings will be archived.`)) return;
    this.adminService.deleteUser(user._id).subscribe({
      next: (res) => {
        this.users.update((list) => list.filter((u) => u._id !== user._id));
        this.toast.info(res.message);
        this.loadOverview();
        this.loadProducts();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Could not delete user.'),
    });
  }

  toggleFeatured(p: Product): void {
    this.adminService.moderateProduct(p._id, { featured: !p.featured }).subscribe({
      next: (res) => {
        this.products.update((list) => list.map((item) => (item._id === p._id ? res.product : item)));
        this.toast.success(res.product.featured ? `Featured "${p.title}".` : `Unfeatured "${p.title}".`);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Could not update featured state.'),
    });
  }

  setProductStatus(p: Product, status: ProductStatus): void {
    this.adminService.moderateProduct(p._id, { status }).subscribe({
      next: (res) => {
        this.products.update((list) => list.map((item) => (item._id === p._id ? res.product : item)));
        this.toast.success(`"${p.title}" status set to ${status}.`);
        this.loadOverview();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Could not moderate product.'),
    });
  }

  deleteProduct(p: Product): void {
    if (!confirm(`Permanently delete listing "${p.title}"?`)) return;
    this.adminService.deleteProduct(p._id).subscribe({
      next: () => {
        this.products.update((list) => list.filter((item) => item._id !== p._id));
        this.toast.info(`Removed "${p.title}".`);
        this.loadOverview();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Could not delete listing.'),
    });
  }

  refundOrder(o: Order): void {
    if (!confirm(`Refund order of $${o.amount} for "${o.productTitleSnapshot}"?`)) return;
    this.adminService.refundOrder(o._id).subscribe({
      next: (res) => {
        this.orders.update((list) => list.map((item) => (item._id === o._id ? res.order : item)));
        this.toast.success('Order refunded.');
        this.loadOverview();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Could not refund order.'),
    });
  }
}
