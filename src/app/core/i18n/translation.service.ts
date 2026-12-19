import { Injectable, computed, effect, signal } from '@angular/core';
import { Lang, TRANSLATIONS } from './translations';

const STORAGE_KEY = 'solview-lang';

@Injectable({ providedIn: 'root' })
export class TranslationService {
  lang = signal<Lang>(this.loadLang());
  isRtl = computed(() => this.lang() === 'ar');

  constructor() {
    effect(() => {
      const current = this.lang();
      document.documentElement.lang = current;
      document.documentElement.dir = current === 'ar' ? 'rtl' : 'ltr';
      localStorage.setItem(STORAGE_KEY, current);
    });
  }

  private loadLang(): Lang {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'ar' ? 'ar' : 'en';
  }

  setLang(lang: Lang): void {
    this.lang.set(lang);
  }

  toggle(): void {
    this.lang.update((l) => (l === 'en' ? 'ar' : 'en'));
  }

  t(key: string, params?: Record<string, string | number>): string {
    const current = this.lang();
    let text = TRANSLATIONS[current][key] ?? TRANSLATIONS.en[key] ?? key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replace(new RegExp(`{{\\s*${k}\\s*}}`, 'g'), String(v));
      }
    }
    return text;
  }

  translateCategory(cat: string): string {
    return this.t(`cat.${cat}`) !== `cat.${cat}` ? this.t(`cat.${cat}`) : cat;
  }

  translateType(type: string): string {
    return this.t(`type.${type}`) !== `type.${type}` ? this.t(`type.${type}`) : type;
  }

  translateStatus(status: string): string {
    return this.t(`status.${status}`) !== `status.${status}` ? this.t(`status.${status}`) : status;
  }

  translatePlan(plan: string): string {
    return this.t(`plan.${plan}`) !== `plan.${plan}` ? this.t(`plan.${plan}`) : plan;
  }

  translatePeriod(period: string): string {
    return this.t(`period.${period}`) !== `period.${period}` ? this.t(`period.${period}`) : period;
  }
}
