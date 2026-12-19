import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProductPayload, ProductService } from '../../core/services/product.service';
import { OrderService } from '../../core/services/order.service';
import { CommunityService } from '../../core/services/community.service';
import { ToastService } from '../../core/services/toast.service';
import { TranslationService } from '../../core/i18n/translation.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import {
  CommunityPost,
  DashboardStatsResponse,
  Order,
  Product,
  ProductStatus,
  ProductType,
  UserPlan,
} from '../../core/models/solview.models';

type DashTab = 'overview' | 'products' | 'orders' | 'analytics' | 'community' | 'settings';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TranslatePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  auth = inject(AuthService);
  i18n = inject(TranslationService);
  private productService = inject(ProductService);
  private orderService = inject(OrderService);
  private communityService = inject(CommunityService);
  private toast = inject(ToastService);

  activeTab = signal<DashTab>('overview');
  ordersSubTab = signal<'sales' | 'purchases'>('sales');
  loading = signal(true);

  dashData = signal<DashboardStatsResponse | null>(null);
  myProducts = signal<Product[]>([]);
  mySales = signal<Order[]>([]);
  myPurchases = signal<Order[]>([]);
  posts = signal<CommunityPost[]>([]);

  // Product modal state
  showProductModal = signal(false);
  editingProductId = signal<string | null>(null);
  savingProduct = signal(false);
  productForm: {
    title: string;
    description: string;
    type: ProductType;
    category: string;
    tag: string;
    tagColor: string;
    price: number;
    period: '/mo' | '/clip' | '/once';
    turnaround: string;
    deliverablesText: string;
    status: ProductStatus;
  } = this.emptyProductForm();

  // Community post form
  postTitle = '';
  postContent = '';
  postCategory: CommunityPost['category'] = 'Discussion';
  posting = signal(false);

  // Settings form
  profileName = '';
  profileUsername = '';
  profileBio = '';
  profileColor = '#7C3AED';
  profilePlan: UserPlan = 'Free';
  savingProfile = signal(false);

  categories = ['Gaming Clips', 'IRL', 'Sports', 'Podcasts', 'Courses', 'Communities', 'Highlights'];
  tagColors = ['purple', 'cyan', 'green', 'orange', 'red', 'teal', 'pink'];
  avatarColors = ['#7C3AED', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6', '#14B8A6'];
  plans: UserPlan[] = ['Free', 'Pro', 'Agency'];

  maxEarning = computed(() => {
    const months = this.dashData()?.earningsByMonth ?? [];
    const max = Math.max(...months.map((m) => m.value), 1);
    return max;
  });

  ngOnInit(): void {
    this.syncProfileForm();
    this.loadAll();
  }

  private emptyProductForm() {
    return {
      title: '',
      description: '',
      type: 'Service' as ProductType,
      category: 'Gaming Clips',
      tag: 'Gaming Clips',
      tagColor: 'purple',
      price: 29,
      period: '/mo' as '/mo' | '/clip' | '/once',
      turnaround: '24–48 hours',
      deliverablesText: '',
      status: 'active' as ProductStatus,
    };
  }

  private syncProfileForm(): void {
    const user = this.auth.currentUser();
    if (!user) return;
    this.profileName = user.name;
    this.profileUsername = user.username;
    this.profileBio = user.bio || '';
    this.profileColor = user.avatarColor || '#7C3AED';
    this.profilePlan = user.plan;
  }

  loadAll(): void {
    this.loading.set(true);
    this.orderService.getDashboardStats().subscribe({
      next: (res) => {
        this.dashData.set(res);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    this.productService.getMyProducts().subscribe({
      next: (res) => this.myProducts.set(res.products),
    });

    this.orderService.getMySales().subscribe({
      next: (res) => this.mySales.set(res.orders),
    });

    this.orderService.getMyPurchases().subscribe({
      next: (res) => this.myPurchases.set(res.orders),
    });

    this.communityService.getPosts().subscribe({
      next: (res) => this.posts.set(res.posts),
    });
  }

  setTab(tab: DashTab): void {
    this.activeTab.set(tab);
    if (tab === 'settings') {
      this.syncProfileForm();
    }
  }

  getBarHeight(val: number): number {
    if (val <= 0) return 4;
    return Math.max(8, Math.round((val / this.maxEarning()) * 100));
  }

  openCreateModal(): void {
    this.editingProductId.set(null);
    this.productForm = this.emptyProductForm();
    this.showProductModal.set(true);
  }

  openEditModal(p: Product): void {
    this.editingProductId.set(p._id);
    this.productForm = {
      title: p.title,
      description: p.description,
      type: p.type,
      category: p.category,
      tag: p.tag,
      tagColor: p.tagColor,
      price: p.price,
      period: p.period,
      turnaround: p.turnaround || '24–48 hours',
      deliverablesText: (p.deliverables || []).join('\n'),
      status: p.status === 'archived' ? 'draft' : p.status,
    };
    this.showProductModal.set(true);
  }

  closeModal(): void {
    this.showProductModal.set(false);
  }

  saveProduct(): void {
    if (!this.productForm.title.trim() || !this.productForm.description.trim()) {
      this.toast.error('Please fill in the product title and description.');
      return;
    }

    const payload: ProductPayload = {
      title: this.productForm.title.trim(),
      description: this.productForm.description.trim(),
      type: this.productForm.type,
      category: this.productForm.category,
      tag: this.productForm.tag.trim() || this.productForm.category,
      tagColor: this.productForm.tagColor,
      price: Number(this.productForm.price),
      period: this.productForm.period,
      turnaround: this.productForm.turnaround.trim(),
      deliverables: this.productForm.deliverablesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      status: this.productForm.status,
    };

    this.savingProduct.set(true);
    const editId = this.editingProductId();
    const request$ = editId
      ? this.productService.updateProduct(editId, payload)
      : this.productService.createProduct(payload);

    request$.subscribe({
      next: () => {
        this.savingProduct.set(false);
        this.showProductModal.set(false);
        this.toast.success(editId ? 'Product updated!' : 'New product published!');
        this.loadAll();
      },
      error: (err) => {
        this.savingProduct.set(false);
        this.toast.error(err?.error?.message || 'Could not save product.');
      },
    });
  }

  toggleProductStatus(p: Product): void {
    const nextStatus: ProductStatus = p.status === 'active' ? 'draft' : 'active';
    this.productService.updateProduct(p._id, { status: nextStatus }).subscribe({
      next: (res) => {
        this.myProducts.update((list) => list.map((item) => (item._id === p._id ? res.product : item)));
        this.toast.success(`"${p.title}" is now ${nextStatus}.`);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to update status.'),
    });
  }

  deleteProduct(p: Product): void {
    if (!confirm(`Delete "${p.title}" permanently?`)) return;
    this.productService.deleteProduct(p._id).subscribe({
      next: () => {
        this.myProducts.update((list) => list.filter((item) => item._id !== p._id));
        this.toast.info(`Deleted "${p.title}".`);
        this.loadAll();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to delete product.'),
    });
  }

  createPost(): void {
    if (!this.postTitle.trim() || !this.postContent.trim()) {
      this.toast.error('Please add a title and message for your post.');
      return;
    }

    this.posting.set(true);
    this.communityService
      .createPost({
        title: this.postTitle.trim(),
        content: this.postContent.trim(),
        category: this.postCategory,
      })
      .subscribe({
        next: (res) => {
          this.posting.set(false);
          this.postTitle = '';
          this.postContent = '';
          this.posts.update((list) => [res.post, ...list]);
          this.toast.success('Posted to the SolView community!');
        },
        error: (err) => {
          this.posting.set(false);
          this.toast.error(err?.error?.message || 'Could not publish post.');
        },
      });
  }

  toggleLike(post: CommunityPost): void {
    this.communityService.toggleLike(post._id).subscribe({
      next: (res) => {
        this.posts.update((list) => list.map((p) => (p._id === post._id ? res.post : p)));
      },
    });
  }

  hasLiked(post: CommunityPost): boolean {
    const uid = this.auth.currentUser()?._id;
    return Boolean(uid && post.likes.includes(uid));
  }

  canDeletePost(post: CommunityPost): boolean {
    const user = this.auth.currentUser();
    return Boolean(user && (user.role === 'admin' || post.author._id === user._id));
  }

  togglePinPost(post: CommunityPost): void {
    this.communityService.togglePin(post._id).subscribe({
      next: (res) => {
        this.posts.update((list) =>
          list
            .map((p) => (p._id === post._id ? res.post : p))
            .sort((a, b) => Number(b.pinned) - Number(a.pinned))
        );
        this.toast.info(res.post.pinned ? 'Post pinned.' : 'Post unpinned.');
      },
    });
  }

  deletePost(post: CommunityPost): void {
    this.communityService.deletePost(post._id).subscribe({
      next: () => {
        this.posts.update((list) => list.filter((p) => p._id !== post._id));
        this.toast.info('Post deleted.');
      },
      error: (err) => this.toast.error(err?.error?.message || 'Could not delete post.'),
    });
  }

  saveProfile(): void {
    this.savingProfile.set(true);
    this.auth
      .updateProfile({
        name: this.profileName.trim(),
        username: this.profileUsername.trim(),
        bio: this.profileBio.trim(),
        avatarColor: this.profileColor,
        plan: this.profilePlan,
      })
      .subscribe({
        next: () => {
          this.savingProfile.set(false);
          this.toast.success('Profile settings saved!');
        },
        error: (err) => {
          this.savingProfile.set(false);
          this.toast.error(err?.error?.message || 'Could not update profile.');
        },
      });
  }
}
