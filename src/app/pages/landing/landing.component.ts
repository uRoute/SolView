import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { TranslationService } from '../../core/i18n/translation.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Product, UserPlan } from '../../core/models/solview.models';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, CommonModule, TranslatePipe],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent implements OnInit {
  private productService = inject(ProductService);
  private router = inject(Router);
  private toast = inject(ToastService);
  auth = inject(AuthService);
  i18n = inject(TranslationService);

  stats = [
    { value: '$2.4M+', labelKey: 'landing.stat1' },
    { value: '12K+', labelKey: 'landing.stat2' },
    { value: '48K+', labelKey: 'landing.stat3' },
    { value: '4.9★', labelKey: 'landing.stat4' },
    { value: '130+', labelKey: 'landing.stat5' },
    { value: '98%', labelKey: 'landing.stat6' },
  ];

  features = [
    { icon: '🎬', titleKey: 'landing.feat1Title', descKey: 'landing.feat1Desc', color: 'purple' },
    { icon: '🏘️', titleKey: 'landing.feat2Title', descKey: 'landing.feat2Desc', color: 'cyan' },
    { icon: '🎓', titleKey: 'landing.feat3Title', descKey: 'landing.feat3Desc', color: 'green' },
    { icon: '📊', titleKey: 'landing.feat4Title', descKey: 'landing.feat4Desc', color: 'orange' },
    { icon: '🔁', titleKey: 'landing.feat5Title', descKey: 'landing.feat5Desc', color: 'pink' },
    { icon: '⚡', titleKey: 'landing.feat6Title', descKey: 'landing.feat6Desc', color: 'yellow' },
  ];

  products = signal<Product[]>([]);
  loadingProducts = signal(true);
  categories = ['All', 'Gaming Clips', 'IRL', 'Sports', 'Podcasts', 'Courses', 'Communities'];
  activeCategory = signal('All');

  filteredProducts = computed(() => {
    const cat = this.activeCategory();
    const list = this.products();
    const filtered = cat === 'All' ? list : list.filter((p) => p.category === cat);
    return filtered.slice(0, 4);
  });

  testimonials = [
    {
      quoteEn: 'I went from 0 to $3,200/month in just 90 days selling clip packages on SolView. The platform makes it insanely easy.',
      quoteAr: 'انتقلت من الصفر إلى 3,200 دولار شهرياً خلال 90 يوماً فقط عبر بيع باقات المقاطع على SolView. المنصة سهلة بشكل رائع.',
      name: 'Marcus T.',
      roleEn: 'Clipping Service Owner',
      roleAr: 'مؤسس خدمة قص مقاطع',
      avatar: 'M',
      color: '#7C3AED',
      rating: 5,
    },
    {
      quoteEn: 'Finally a platform that gets content creators. My community subscription brings in $1,800 monthly on autopilot.',
      quoteAr: 'أخيراً منصة تفهم صنّاع المحتوى. اشتراك مجتمعي يحقق 1,800 دولار شهرياً بشكل مستمر.',
      name: 'Priya S.',
      roleEn: 'Gaming Content Creator',
      roleAr: 'صانعة محتوى ألعاب',
      avatar: 'P',
      color: '#06B6D4',
      rating: 5,
    },
    {
      quoteEn: 'The analytics are incredible. I know exactly which clips perform best and can price my packages accordingly.',
      quoteAr: 'التحليلات مذهلة! أعرف بدقة أي المقاطع تحقق أعلى مبيعات وأسعّر باقاتي بثقة.',
      name: 'Jordan K.',
      roleEn: 'Twitch Clipper',
      roleAr: 'صانع مقاطع Twitch',
      avatar: 'J',
      color: '#10B981',
      rating: 5,
    },
    {
      quoteEn: 'Sold my first course here and made $4k in the first week. The checkout flow is buttery smooth for buyers.',
      quoteAr: 'بعت أول دورة لي هنا وحققت 4,000 دولار في الأسبوع الأول. تجربة الشراء سلسة للغاية للمشترين.',
      name: 'Aiko R.',
      roleEn: 'Content Strategy Coach',
      roleAr: 'مدربة استراتيجيات محتوى',
      avatar: 'A',
      color: '#F59E0B',
      rating: 5,
    },
    {
      quoteEn: 'SolView handles payments, delivery, and support. I just focus on making fire clips. 10/10 would recommend.',
      quoteAr: 'تتولى SolView المدفوعات والطلبات والدعم، وأنا أركز فقط على صناعة مقاطع مذهلة. أنصح بها 10/10.',
      name: 'Darius W.',
      roleEn: 'Full-time Clipper',
      roleAr: 'صانع مقاطع متفرغ',
      avatar: 'D',
      color: '#EF4444',
      rating: 5,
    },
    {
      quoteEn: 'My editing course has 200+ students paying monthly. SolView built-in tools make community management easy.',
      quoteAr: 'دورتي في المونتاج تضم أكثر من 200 طالب مشترك شهرياً. أدوات SolView تجعل إدارة المجتمع غاية في السهولة.',
      name: 'Yuki L.',
      roleEn: 'Video Editing Instructor',
      roleAr: 'مدرب مونتاج فيديو',
      avatar: 'Y',
      color: '#8B5CF6',
      rating: 5,
    },
  ];

  plans: {
    name: UserPlan;
    price: string;
    periodKey: string;
    descKey: string;
    featuresEn: string[];
    featuresAr: string[];
    ctaKey: string;
    highlight: boolean;
  }[] = [
    {
      name: 'Free',
      price: '$0',
      periodKey: 'landing.forever',
      descKey: 'landing.planFreeDesc',
      featuresEn: [
        'Up to 3 active product listings',
        'Basic analytics',
        'Community access',
        'SolView branding',
        '10% platform fee',
      ],
      featuresAr: [
        'حتى 3 عروض نشطة',
        'تحليلات أساسية',
        'دخول للمجتمع',
        'علامة SolView التجارية',
        'عمولة منصة 10%',
      ],
      ctaKey: 'landing.planFreeCta',
      highlight: false,
    },
    {
      name: 'Pro',
      price: '$29',
      periodKey: 'landing.perMonth',
      descKey: 'landing.planProDesc',
      featuresEn: [
        'Unlimited product listings',
        'Advanced analytics & insights',
        'Custom domain support',
        'No SolView branding',
        '3% platform fee',
        'Priority support',
        'AI clip tools (beta)',
      ],
      featuresAr: [
        'عدد غير محدود من العروض',
        'تحليلات متقدمة ومفصّلة',
        'دعم النطاق المخصص',
        'بدون علامة SolView',
        'عمولة منصة 3% فقط',
        'دعم فني بأولوية',
        'أدوات ذكاء اصطناعي للمقاطع',
      ],
      ctaKey: 'landing.planProCta',
      highlight: true,
    },
    {
      name: 'Agency',
      price: '$99',
      periodKey: 'landing.perMonth',
      descKey: 'landing.planAgencyDesc',
      featuresEn: [
        'Everything in Pro',
        'Up to 10 creator accounts',
        'Team collaboration tools',
        'Custom branding & white-label',
        '1% platform fee',
        'Dedicated account manager',
        'API access',
      ],
      featuresAr: [
        'كل مميزات الباقة الاحترافية',
        'حتى 10 حسابات مبدعين',
        'أدوات عمل جماعي للفريق',
        'هوية تجارية كاملة مخصصة',
        'عمولة منصة 1% فقط',
        'مدير حساب مخصص',
        'وصول كامل لواجهة API',
      ],
      ctaKey: 'landing.planAgencyCta',
      highlight: false,
    },
  ];

  ngOnInit(): void {
    this.productService.getProducts({ limit: 12, sort: 'popular' }).subscribe({
      next: (res) => {
        this.products.set(res.products);
        this.loadingProducts.set(false);
      },
      error: () => {
        this.loadingProducts.set(false);
      },
    });
  }

  setCategory(cat: string): void {
    this.activeCategory.set(cat);
  }

  selectPlan(planName: UserPlan): void {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/register'], { queryParams: { plan: planName } });
      return;
    }

    this.auth.updateProfile({ plan: planName }).subscribe({
      next: () => {
        this.toast.success(
          this.i18n.lang() === 'ar'
            ? `تم تحديث حسابك إلى باقة ${this.i18n.translatePlan(planName)}!`
            : `Your account is now on the ${planName} plan!`
        );
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.toast.error(err?.error?.message || 'Could not update plan.');
      },
    });
  }

  getStars(n: number): number[] {
    return Array(n).fill(0);
  }
}
