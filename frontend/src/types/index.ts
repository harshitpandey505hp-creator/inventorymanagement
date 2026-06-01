// Auth Types
export type UserRole = 'admin' | 'staff';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// Product Types
export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  description?: string;
  price: number;
  stock_quantity: number;
  reorder_level: number;
  image_url?: string;
  is_low_stock: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductCreate {
  name: string;
  sku: string;
  category: string;
  description?: string;
  price: number;
  stock_quantity: number;
  reorder_level: number;
  image_url?: string;
}

export interface ProductUpdate {
  name?: string;
  category?: string;
  description?: string;
  price?: number;
  stock_quantity?: number;
  reorder_level?: number;
  image_url?: string;
}

// Customer Types
export interface Customer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  total_orders: number;
  total_spent: number;
  created_at: string;
}

export interface CustomerCreate {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
}

// Order Types
export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  price_at_purchase: number;
  product_name?: string;
  product_sku?: string;
}

export interface Order {
  id: number;
  customer_id: number;
  total_amount: number;
  order_status: OrderStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
  customer?: {
    id: number;
    name: string;
    email: string;
  };
  items: OrderItem[];
}

export interface OrderItemCreate {
  product_id: number;
  quantity: number;
}

export interface OrderCreate {
  customer_id: number;
  items: OrderItemCreate[];
  notes?: string;
}

// Analytics Types
export interface DashboardStats {
  total_products: number;
  total_orders: number;
  total_customers: number;
  total_revenue: number;
  low_stock_count: number;
  pending_orders: number;
  revenue_this_month: number;
  orders_this_month: number;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  orders: number;
}

export interface CategoryStock {
  category: string;
  total_stock: number;
  product_count: number;
}

export interface TopProduct {
  id: number;
  name: string;
  sku: string;
  total_sold: number;
  revenue: number;
}

export interface LowStockProduct {
  id: number;
  name: string;
  sku: string;
  category: string;
  stock_quantity: number;
  reorder_level: number;
}

export interface DashboardAnalytics {
  stats: DashboardStats;
  monthly_revenue: MonthlyRevenue[];
  category_distribution: CategoryStock[];
  top_products: TopProduct[];
  low_stock_products: LowStockProduct[];
  recent_orders_count: number;
}

// Pagination
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// Query Params
export interface ProductQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  category?: string;
  low_stock_only?: boolean;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface CustomerQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface OrderQueryParams {
  page?: number;
  page_size?: number;
  customer_id?: number;
  status?: OrderStatus;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}
