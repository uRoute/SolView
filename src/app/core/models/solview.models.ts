export type UserRole = 'user' | 'admin';
export type UserPlan = 'Free' | 'Pro' | 'Agency';
export type UserStatus = 'active' | 'suspended';
export type ProductType = 'Service' | 'Course' | 'Community';
export type ProductStatus = 'active' | 'draft' | 'archived';

export interface User {
  _id: string;
  name: string;
  username: string;
  handle: string;
  email: string;
  role: UserRole;
  plan: UserPlan;
  avatar: string;
  avatarColor: string;
  bio: string;
  verified: boolean;
  status: UserStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatorSummary {
  _id: string;
  name: string;
  username: string;
  handle?: string;
  avatar: string;
  avatarColor: string;
  verified: boolean;
  plan?: UserPlan;
  role?: UserRole;
  bio?: string;
  email?: string;
}

export interface Product {
  _id: string;
  title: string;
  description: string;
  creator: CreatorSummary;
  type: ProductType;
  category: string;
  tag: string;
  tagColor: string;
  price: number;
  period: '/mo' | '/clip' | '/once';
  deliverables: string[];
  turnaround: string;
  status: ProductStatus;
  featured: boolean;
  salesCount: number;
  rating: number;
  reviewsCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Review {
  _id: string;
  product: string;
  user: CreatorSummary;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Order {
  _id: string;
  buyer: CreatorSummary;
  seller: CreatorSummary;
  product: {
    _id: string;
    title: string;
    type: ProductType;
    category: string;
    price?: number;
    period?: string;
  } | null;
  productTitleSnapshot: string;
  amount: number;
  platformFeeRate: number;
  platformFee: number;
  netAmount: number;
  status: 'completed' | 'pending' | 'refunded';
  notes: string;
  createdAt: string;
}

export interface CommunityPost {
  _id: string;
  author: CreatorSummary;
  title: string;
  content: string;
  category: 'Announcement' | 'Tip' | 'Showcase' | 'Discussion';
  likes: string[];
  pinned: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface DashboardStatsResponse {
  stats: {
    totalEarnings: number;
    grossSales: number;
    totalFees: number;
    activeCustomers: number;
    totalOrdersSold: number;
    totalPurchases: number;
    productsListed: number;
    activeProducts: number;
    avgRating: number;
    communityMembers: number;
    communityMRR: number;
  };
  earningsByMonth: { month: string; value: number }[];
  recentSales: {
    _id: string;
    buyer: string;
    avatar: string;
    color: string;
    product: string;
    amount: number;
    netAmount: number;
    createdAt: string;
  }[];
}

export interface AdminOverviewResponse {
  metrics: {
    totalUsers: number;
    activeUsers: number;
    suspendedUsers: number;
    adminCount: number;
    regularUserCount: number;
    totalProducts: number;
    activeProducts: number;
    totalOrders: number;
    completedOrders: number;
    refundedOrders: number;
    totalGMV: number;
    platformRevenue: number;
    postsCount: number;
  };
  monthlyVolume: { month: string; gmv: number; fees: number; orders: number }[];
  recentOrders: Order[];
}
