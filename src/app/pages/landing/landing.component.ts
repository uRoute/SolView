import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent {

  stats = [
    { value: '$2.4M+', label: 'Paid to Creators' },
    { value: '12K+', label: 'Active Clippers' },
    { value: '48K+', label: 'Clips Delivered' },
    { value: '4.9★', label: 'Average Rating' },
    { value: '130+', label: 'Countries' },
    { value: '98%', label: 'Satisfaction Rate' },
  ];

  features = [
    {
      icon: '🎬',
      title: 'Sell Clip Packages',
      desc: 'List your clipping services with custom pricing, turnaround times, and delivery formats. Start earning in minutes.',
      color: 'purple',
    },
    {
      icon: '🏘️',
      title: 'Build Communities',
      desc: 'Create a private Discord-style community for your fans, clients, and students. Charge monthly subscriptions.',
      color: 'cyan',
    },
    {
      icon: '🎓',
      title: 'Sell Courses',
      desc: 'Package your knowledge into video courses. Teach clipping, editing, or content strategy to aspiring creators.',
      color: 'green',
    },
    {
      icon: '📊',
      title: 'Analytics Dashboard',
      desc: 'Track your earnings, top products, conversion rates, and audience insights in real time.',
      color: 'orange',
    },
    {
      icon: '🔁',
      title: 'Subscription Tiers',
      desc: 'Set up monthly or yearly subscriptions. Build predictable recurring revenue from your loyal community.',
      color: 'pink',
    },
    {
      icon: '⚡',
      title: 'AI Clip Tools',
      desc: 'AI-powered tools to find the best moments, auto-caption clips, and optimize for each platform.',
      color: 'yellow',
    },
  ];

  creators = [
    {
      name: 'KaiClips',
      handle: '@kaiclips',
      avatar: 'K',
      avatarColor: '#7C3AED',
      tag: 'FPS Gaming',
      tagColor: 'purple',
      rating: 4.9,
      reviews: 312,
      price: '$49',
      period: '/mo',
      desc: 'Pro-level Valorant & CS2 clips. Viral-ready edits with custom music sync.',
      sales: '1.2K sales',
      verified: true,
    },
    {
      name: 'StreamSnips',
      handle: '@streamsnips',
      avatar: 'S',
      avatarColor: '#06B6D4',
      tag: 'Variety Streams',
      tagColor: 'cyan',
      rating: 5.0,
      reviews: 189,
      price: '$29',
      period: '/mo',
      desc: '24hr turnaround. Twitch/YouTube optimized clips with captions & hooks.',
      sales: '890 sales',
      verified: true,
    },
    {
      name: 'NovaEdits',
      handle: '@novaedits',
      avatar: 'N',
      avatarColor: '#10B981',
      tag: 'IRL & Podcast',
      tagColor: 'green',
      rating: 4.8,
      reviews: 97,
      price: '$19',
      period: '/clip',
      desc: 'Podcast highlight reels, IRL funny moments, and reaction clips for TikTok.',
      sales: '540 sales',
      verified: false,
    },
    {
      name: 'VortexClip',
      handle: '@vortexclip',
      avatar: 'V',
      avatarColor: '#F59E0B',
      tag: 'Sports Clips',
      tagColor: 'orange',
      rating: 4.7,
      reviews: 64,
      price: '$35',
      period: '/mo',
      desc: 'Sports stream highlights, hype montages, and sponsor-ready content.',
      sales: '290 sales',
      verified: true,
    },
  ];

  testimonials = [
    {
      quote: 'I went from 0 to $3,200/month in just 90 days selling clip packages on SolView. The platform makes it insanely easy.',
      name: 'Marcus T.',
      role: 'Clipping Service Owner',
      avatar: 'M',
      color: '#7C3AED',
      rating: 5,
    },
    {
      quote: 'Finally a platform that gets content creators. My community subscription brings in $1,800 monthly on autopilot.',
      name: 'Priya S.',
      role: 'Gaming Content Creator',
      avatar: 'P',
      color: '#06B6D4',
      rating: 5,
    },
    {
      quote: 'The analytics are incredible. I know exactly which clips perform best and can price my packages accordingly.',
      name: 'Jordan K.',
      role: 'Twitch Clipper',
      avatar: 'J',
      color: '#10B981',
      rating: 5,
    },
    {
      quote: 'Sold my first course here and made $4k in the first week. The checkout flow is buttery smooth for buyers.',
      name: 'Aiko R.',
      role: 'Content Strategy Coach',
      avatar: 'A',
      color: '#F59E0B',
      rating: 5,
    },
    {
      quote: 'SolView handles payments, delivery, and support. I just focus on making fire clips. 10/10 would recommend.',
      name: 'Darius W.',
      role: 'Full-time Clipper',
      avatar: 'D',
      color: '#EF4444',
      rating: 5,
    },
    {
      quote: 'My editing course has 200+ students paying monthly. SolView built-in tools make community management easy.',
      name: 'Yuki L.',
      role: 'Video Editing Instructor',
      avatar: 'Y',
      color: '#8B5CF6',
      rating: 5,
    },
  ];

  plans = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      desc: 'Perfect for clippers just getting started.',
      features: [
        '1 active product listing',
        'Basic analytics',
        'Community access',
        'SolView branding',
        '10% platform fee',
      ],
      cta: 'Start Free',
      highlight: false,
    },
    {
      name: 'Pro',
      price: '$29',
      period: '/month',
      desc: 'For serious clippers building a business.',
      features: [
        'Unlimited product listings',
        'Advanced analytics & insights',
        'Custom domain support',
        'No SolView branding',
        '3% platform fee',
        'Priority support',
        'AI clip tools (beta)',
      ],
      cta: 'Start Pro Trial',
      highlight: true,
    },
    {
      name: 'Agency',
      price: '$99',
      period: '/month',
      desc: 'For teams and studios managing multiple creators.',
      features: [
        'Everything in Pro',
        'Up to 10 creator accounts',
        'Team collaboration tools',
        'Custom branding & white-label',
        '1% platform fee',
        'Dedicated account manager',
        'API access',
      ],
      cta: 'Contact Sales',
      highlight: false,
    },
  ];

  categories = ['All', 'Gaming Clips', 'IRL', 'Sports', 'Podcasts', 'Courses', 'Communities'];
  activeCategory = 'All';

  setCategory(cat: string) { this.activeCategory = cat; }

  getStars(n: number) { return Array(n).fill(0); }
}
