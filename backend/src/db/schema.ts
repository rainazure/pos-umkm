import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

// Tenants (UMKM businesses)
export const tenants = sqliteTable('tenants', {
  id: text('id').primaryKey(), // UUID
  slug: text('slug').unique().notNull(),
  name: text('name').notNull(),
  ownerName: text('owner_name').notNull(),
  ownerEmail: text('owner_email').notNull().unique(),
  ownerPhone: text('owner_phone'),
  plan: text('plan', { enum: ['free', 'starter', 'pro', 'enterprise'] }).default('free').notNull(),
  logoUrl: text('logo_url'),
  address: text('address'),
  phone: text('phone'),
  whatsapp: text('whatsapp'),
  qrisMidtransKey: text('qris_midtrans_key'),
  qrisXenditKey: text('qris_xendit_key'),
  taxRate: real('tax_rate').default(11.0).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  deletedAt: integer('deleted_at', { mode: 'timestamp' }),
});

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  tenantId: text('tenant_id').references(() => tenants.id).notNull(),
  role: text('role', { enum: ['owner', 'cashier', 'super_admin'] }).notNull(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  tenantId: text('tenant_id').references(() => tenants.id).notNull(),
  name: text('name').notNull(),
  parentId: text('parent_id'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});

export const products = sqliteTable('products', {
  id: text('id').primaryKey(),
  tenantId: text('tenant_id').references(() => tenants.id).notNull(),
  categoryId: text('category_id').references(() => categories.id),
  sku: text('sku'),
  name: text('name').notNull(),
  description: text('description'),
  price: real('price').notNull(),
  cost: real('cost').default(0),
  stock: integer('stock').default(0),
  unit: text('unit').default('pcs'),
  imageUrl: text('image_url'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

export const transactions = sqliteTable('transactions', {
  id: text('id').primaryKey(),
  tenantId: text('tenant_id').references(() => tenants.id).notNull(),
  receiptNumber: text('receipt_number').unique().notNull(),
  cashierId: text('cashier_id').references(() => users.id),
  customerName: text('customer_name'),
  customerPhone: text('customer_phone'),
  subtotal: real('subtotal').notNull(),
  taxAmount: real('tax_amount').notNull(),
  discountAmount: real('discount_amount').default(0),
  total: real('total').notNull(),
  paymentMethod: text('payment_method', { enum: ['cash', 'qris', 'mixed'] }).notNull(),
  qrisRef: text('qris_ref'),
  paidAmount: real('paid_amount'),
  changeAmount: real('change_amount'),
  status: text('status', { enum: ['pending', 'completed', 'refunded', 'void'] }).default('completed').notNull(),
  notes: text('notes'),
  promoCode: text('promo_code'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});

export const transactionItems = sqliteTable('transaction_items', {
  id: text('id').primaryKey(),
  transactionId: text('transaction_id').references(() => transactions.id).notNull(),
  productId: text('product_id').references(() => products.id),
  productName: text('product_name').notNull(), // snapshot
  price: real('price').notNull(),
  quantity: real('quantity').notNull(),
  unit: text('unit').default('pcs'),
  discount: real('discount').default(0),
  subtotal: real('subtotal').notNull(),
});

export const promos = sqliteTable('promos', {
  id: text('id').primaryKey(),
  tenantId: text('tenant_id').references(() => tenants.id).notNull(),
  code: text('code').notNull(),
  name: text('name').notNull(),
  type: text('type', { enum: ['percent', 'fixed', 'bogo'] }).notNull(),
  value: real('value').notNull(),
  minTransaction: real('min_transaction').default(0),
  maxDiscount: real('max_discount'),
  startDate: integer('start_date', { mode: 'timestamp' }).notNull(),
  endDate: integer('end_date', { mode: 'timestamp' }).notNull(),
  usageLimit: integer('usage_limit'),
  usedCount: integer('used_count').default(0),
  isActive: integer('is_active', { mode: 'boolean' }).default(true).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});

export const invoices = sqliteTable('invoices', {
  id: text('id').primaryKey(),
  tenantId: text('tenant_id').references(() => tenants.id).notNull(),
  invoiceNumber: text('invoice_number').unique().notNull(),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone'),
  customerEmail: text('customer_email'),
  items: text('items', { mode: 'json' }).notNull(), // JSON array
  subtotal: real('subtotal').notNull(),
  taxAmount: real('tax_amount').notNull(),
  discountAmount: real('discount_amount').default(0),
  total: real('total').notNull(),
  dueDate: integer('due_date', { mode: 'timestamp' }).notNull(),
  status: text('status', { enum: ['draft', 'sent', 'paid', 'expired'] }).default('draft').notNull(),
  whatsappMsgId: text('whatsapp_msg_id'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});

// Relations
export const tenantsRelations = relations(tenants, ({ many }) => ({
  users: many(users),
  products: many(products),
  categories: many(categories),
  transactions: many(transactions),
  promos: many(promos),
  invoices: many(invoices),
}));

export const usersRelations = relations(users, ({ one }) => ({
  tenant: one(tenants, { fields: [users.tenantId], references: [tenants.id] }),
}));

export const productsRelations = relations(products, ({ one }) => ({
  tenant: one(tenants, { fields: [products.tenantId], references: [tenants.id] }),
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
}));

export const transactionsRelations = relations(transactions, ({ one, many }) => ({
  tenant: one(tenants, { fields: [transactions.tenantId], references: [tenants.id] }),
  cashier: one(users, { fields: [transactions.cashierId], references: [users.id] }),
  items: many(transactionItems),
}));

export const transactionItemsRelations = relations(transactionItems, ({ one }) => ({
  transaction: one(transactions, { fields: [transactionItems.transactionId], references: [transactions.id] }),
  product: one(products, { fields: [transactionItems.productId], references: [products.id] }),
}));
