import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Creator {
  name: string; handle: string; avatar: string; avatarColor: string;
  tag: string; tagColor: string; rating: number; reviews: number;
  price: string; period: string; desc: string; sales: string; verified: boolean;
  category: string;
}

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './explore.component.html',
  styleUrl: './explore.component.scss',
})
export class ExploreComponent {
  searchQuery = '';
  activeCategory = signal('All');
  sortBy = signal('popular');

  categories = ['All', 'Gaming Clips', 'IRL', 'Sports', 'Podcasts', 'Courses', 'Communities', 'Highlights'];

  allCreators: Creator[] = [
    { name: 'KaiClips', handle: '@kaiclips', avatar: 'K', avatarColor: '#7C3AED', tag: 'Gaming Clips', tagColor: 'purple', rating: 4.9, reviews: 312, price: '$49', period: '/mo', desc: 'Pro-level Valorant & CS2 clips with custom music sync and viral hooks.', sales: '1.2K sales', verified: true, category: 'Gaming Clips' },
    { name: 'StreamSnips', handle: '@streamsnips', avatar: 'S', avatarColor: '#06B6D4', tag: 'Variety Streams', tagColor: 'cyan', rating: 5.0, reviews: 189, price: '$29', period: '/mo', desc: '24hr turnaround. Twitch/YouTube optimized clips with captions.', sales: '890 sales', verified: true, category: 'Gaming Clips' },
    { name: 'NovaEdits', handle: '@novaedits', avatar: 'N', avatarColor: '#10B981', tag: 'IRL & Podcast', tagColor: 'green', rating: 4.8, reviews: 97, price: '$19', period: '/clip', desc: 'Podcast highlight reels and IRL funny moments for TikTok.', sales: '540 sales', verified: false, category: 'IRL' },
    { name: 'VortexClip', handle: '@vortexclip', avatar: 'V', avatarColor: '#F59E0B', tag: 'Sports Clips', tagColor: 'orange', rating: 4.7, reviews: 64, price: '$35', period: '/mo', desc: 'Sports stream highlights, hype montages and sponsor-ready content.', sales: '290 sales', verified: true, category: 'Sports' },
    { name: 'PodSnap', handle: '@podsnap', avatar: 'P', avatarColor: '#EF4444', tag: 'Podcasts', tagColor: 'red', rating: 4.9, reviews: 145, price: '$39', period: '/mo', desc: 'Short-form podcast clips that grow your audience on every platform.', sales: '670 sales', verified: true, category: 'Podcasts' },
    { name: 'ProClipper', handle: '@proclipper', avatar: 'Pr', avatarColor: '#8B5CF6', tag: 'Course', tagColor: 'purple', rating: 4.8, reviews: 201, price: '$99', period: '/once', desc: 'Learn professional clipping from scratch. 6-hour video course.', sales: '430 students', verified: true, category: 'Courses' },
    { name: 'HypeHub', handle: '@hypehub', avatar: 'H', avatarColor: '#EC4899', tag: 'Community', tagColor: 'pink', rating: 4.6, reviews: 88, price: '$15', period: '/mo', desc: 'Private Discord community for aspiring clippers. Weekly critiques.', sales: '820 members', verified: false, category: 'Communities' },
    { name: 'SportReelz', handle: '@sportreel', avatar: 'Sr', avatarColor: '#14B8A6', tag: 'Highlights', tagColor: 'teal', rating: 4.9, reviews: 53, price: '$59', period: '/mo', desc: 'Premium sports highlight reels for athletes and teams.', sales: '180 sales', verified: true, category: 'Highlights' },
  ];

  get filteredCreators(): Creator[] {
    let list = this.allCreators;
    const cat = this.activeCategory();
    if (cat !== 'All') list = list.filter(c => c.category === cat);
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.tag.toLowerCase().includes(q)
      );
    }
    if (this.sortBy() === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    if (this.sortBy() === 'price-low') list = [...list].sort((a, b) => parseInt(a.price) - parseInt(b.price));
    if (this.sortBy() === 'price-high') list = [...list].sort((a, b) => parseInt(b.price) - parseInt(a.price));
    return list;
  }

  setCategory(cat: string) { this.activeCategory.set(cat); }
}
