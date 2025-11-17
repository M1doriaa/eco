import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/models/Order";
import type { UserRole } from "@/models/User";

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string>;
  pagination?: {
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface ProductListQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "best_seller" | "rating";
  tags?: string[];
  inStockOnly?: boolean;
  flashSaleOnly?: boolean;
}

export interface CartItem {
  productId: string;
  variantId?: string;
  name: string;
  sku: string;
  price: number;
  salePrice?: number;
  quantity: number;
  image?: string;
  options?: Record<string, string>;
  stock: number;
}

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
}

export interface ShippingInfo {
  recipientName: string;
  phone: string;
  street: string;
  ward: string;
  district: string;
  province: string;
  note?: string;
}

export interface CheckoutPayload {
  customer: CustomerInfo;
  shipping: ShippingInfo;
  items: CartItem[];
  couponCode?: string;
  paymentMethod: PaymentMethod;
}

export interface DashboardSummary {
  revenueToday: number;
  revenueThisWeek: number;
  revenueThisMonth: number;
  orderCount: number;
  customerCount: number;
  bestSellingProducts: Array<{
    productId: string;
    name: string;
    quantity: number;
    amount: number;
  }>;
  lowStockProducts: Array<{
    productId: string;
    name: string;
    stock: number;
  }>;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  timestamp: string;
  note?: string;
  actorName?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface SeoMetadata {
  title?: string;
  description?: string;
  image?: string;
  canonicalUrl?: string;
}

export interface ProductSummary {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  salePrice?: number;
  stock: number;
  featured?: boolean;
  isFlashSale?: boolean;
  images?: Array<{ url: string; alt?: string; isPrimary?: boolean }>;
  flashSaleEndsAt?: string;
  rating?: number;
  ratingCount?: number;
}

export interface FlashSaleProduct {
  product: ProductSummary;
  flashPrice: number;
  stock?: number;
}

export interface CouponDto {
  _id: string;
  code: string;
  discountType: string;
  discountValue: number;
  minimumOrderValue?: number;
  startAt?: string;
  endAt?: string;
  isActive: boolean;
}

export interface OrderItemDto {
  product: string;
  variantId?: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  options?: Record<string, string>;
}

export interface OrderDto {
  _id: string;
  code: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  total: number;
  items: OrderItemDto[];
  shippingAddress: ShippingInfo;
}



