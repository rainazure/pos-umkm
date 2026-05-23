export interface Tenant {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  logo_url: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  is_active: boolean;
  created_at: string;
}

export type UserRole =
  | 'super_admin'
  | 'owner'
  | 'manager'
  | 'cashier'
  | 'inventory_staff'
  | 'accountant';

export interface User {
  id: string;
  tenant_id: string | null;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Outlet {
  id: string;
  tenant_id: string;
  name: string;
  address: string | null;
  phone: string | null;
  is_active: boolean;
}

export interface Category {
  id: string;
  tenant_id: string;
  name: string;
  description: string | null;
  parent_id: string | null;
}

export interface Unit {
  id: string;
  tenant_id: string;
  name: string;
  symbol: string;
}

export interface Product {
  id: string;
  tenant_id: string;
  category_id: string | null;
  unit_id: string | null;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  cost_price: number;
  sell_price: number;
  stock: number;
  min_stock: number;
  max_stock: number | null;
  image_url: string | null;
  is_active: boolean;
  track_stock: boolean;
}

export interface ProductVariant {
  id: string;
  tenant_id: string;
  product_id: string;
  name: string;
  sku: string;
  cost_price: number;
  sell_price: number;
  stock: number;
  is_active: boolean;
}

export interface Customer {
  id: string;
  tenant_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  loyalty_points: number;
}

export interface Supplier {
  id: string;
  tenant_id: string;
  name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
}

export type PaymentMethod =
  | 'cash'
  | 'qris'
  | 'bank_transfer'
  | 'e_wallet'
  | 'credit_card'
  | 'debit_card';

export type TransactionStatus =
  | 'pending'
  | 'completed'
  | 'voided'
  | 'refunded';

export interface Transaction {
  id: string;
  tenant_id: string;
  outlet_id: string;
  customer_id: string | null;
  transaction_number: string;
  status: TransactionStatus;
  payment_method: PaymentMethod;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  paid_amount: number;
  change_amount: number;
  notes: string | null;
  created_at: string;
  items: TransactionItem[];
}

export interface TransactionItem {
  id: string;
  transaction_id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  discount_amount: number;
  subtotal: number;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price_monthly: number;
  price_yearly: number;
  max_outlets: number;
  max_users: number;
  max_products: number;
  is_active: boolean;
}

export interface TenantSubscription {
  id: string;
  tenant_id: string;
  plan_id: string;
  status: string;
  started_at: string;
  expires_at: string | null;
  plan: SubscriptionPlan;
}
