import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { TranslationService } from '../../core/i18n/translation.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Product } from '../../core/models/solview.models';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TranslatePipe],
  templateUrl: './explore.component.html',
  styleUrl: './explore.component.scss',
})
export class ExploreComponent implements OnInit {
  private productService = inject(ProductService);
  i18n = inject(TranslationService);

  searchQuery = '';
  activeCategory = signal('All');
  activeType = signal('All');
  sortBy = signal('popular');

  products = signal<Product[]>([]);
  loading = signal(true);
  errorMsg = signal('');

  categories = ['All', 'Gaming Clips', 'IRL', 'Sports', 'Podcasts', 'Courses', 'Communities', 'Highlights'];
  types = ['All', 'Service', 'Course', 'Community'];

  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.fetchProducts();
  }

  fetchProducts(): void {
    this.loading.set(true);
    this.errorMsg.set('');
    this.productService
      .getProducts({
        category: this.activeCategory(),
        type: this.activeType(),
        search: this.searchQuery,
        sort: this.sortBy(),
        limit: 50,
      })
      .subscribe({
        next: (res) => {
          this.products.set(res.products);
          this.loading.set(false);
        },
        error: () => {
          this.errorMsg.set(
            this.i18n.lang() === 'ar'
              ? 'تعذّر الاتصال بخادم SolView. تأكد من تشغيل الخادم الخلفي.'
              : 'Unable to connect to the SolView API. Make sure the backend server is running.'
          );
          this.loading.set(false);
        },
      });
  }

  onSearchChange(): void {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.fetchProducts(), 250);
  }

  setCategory(cat: string): void {
    this.activeCategory.set(cat);
    this.fetchProducts();
  }

  setType(type: string): void {
    this.activeType.set(type);
    this.fetchProducts();
  }

  setSort(sort: string): void {
    this.sortBy.set(sort);
    this.fetchProducts();
  }
}
