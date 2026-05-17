export interface User {
  id: string;
  email: string;
  name: string;
  role: 'owner' | 'cashier' | 'super_admin';
}

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  plan: 'free' | 'starter' | 'pro' | 'enterprise';
  logoUrl?: string;
  address?: string;
  phone?: string;
  whatsapp?: string;
  taxRate: number;
}

export interface Product {
  id: string;
  tenantId: string;
  categoryId?: string;
  sku?: string;
  name: string;
  description?: string;
  price: number;
  cost?: number;
  stock: number;
  unit: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionItem {
  id: string;
  transactionId: string;
  productId?: string;
  productName: string;
  price: number;
  quantity: number;
  unit: string;
  discount: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  tenantId: string;
  receiptNumber: string;
  cashierId?: string;
  customerName?: string;
  customerPhone?: string;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
  paymentMethod: 'cash' | 'qris' | 'mixed';
  paidAmount?: number;
  changeAmount?: number;
  status: 'pending' | 'completed' | 'refunded' | 'void';
  promoCode?: string;
  notes?: string;
  items?: TransactionItem[];
  createdAt: string;
}

export interface Promo {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  type: 'percent' | 'fixed' | 'bogo';
  value: number;
  minTransaction: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
}

export interface CartItem {
  productId?: string;
  name: string;
  price: number;
  quantity: number;
  unit: string;
  discount: number;
  maxQty?: number;
}
