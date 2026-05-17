import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema.js';
import { config } from '../config/index.js';

const sqlite = new Database(config.database.url);

// Enable WAL mode for better concurrent read performance
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });

// Initialize tables
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS tenants (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    owner_email TEXT UNIQUE NOT NULL,
    owner_phone TEXT,
    plan TEXT DEFAULT 'free' NOT NULL,
    logo_url TEXT,
    address TEXT,
    phone TEXT,
    whatsapp TEXT,
    qris_midtrans_key TEXT,
    qris_xendit_key TEXT,
    tax_rate REAL DEFAULT 11.0 NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    deleted_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id),
    role TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id),
    name TEXT NOT NULL,
    parent_id TEXT,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id),
    category_id TEXT REFERENCES categories(id),
    sku TEXT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    cost REAL DEFAULT 0,
    stock INTEGER DEFAULT 0,
    unit TEXT DEFAULT 'pcs',
    image_url TEXT,
    is_active INTEGER DEFAULT 1 NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id),
    receipt_number TEXT UNIQUE NOT NULL,
    cashier_id TEXT REFERENCES users(id),
    customer_name TEXT,
    customer_phone TEXT,
    subtotal REAL NOT NULL,
    tax_amount REAL NOT NULL,
    discount_amount REAL DEFAULT 0,
    total REAL NOT NULL,
    payment_method TEXT NOT NULL,
    qris_ref TEXT,
    paid_amount REAL,
    change_amount REAL,
    status TEXT DEFAULT 'completed' NOT NULL,
    notes TEXT,
    promo_code TEXT,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS transaction_items (
    id TEXT PRIMARY KEY,
    transaction_id TEXT NOT NULL REFERENCES transactions(id),
    product_id TEXT REFERENCES products(id),
    product_name TEXT NOT NULL,
    price REAL NOT NULL,
    quantity REAL NOT NULL,
    unit TEXT DEFAULT 'pcs',
    discount REAL DEFAULT 0,
    subtotal REAL NOT NULL
  );

  CREATE TABLE IF NOT EXISTS promos (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id),
    code TEXT NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    value REAL NOT NULL,
    min_transaction REAL DEFAULT 0,
    max_discount REAL,
    start_date INTEGER NOT NULL,
    end_date INTEGER NOT NULL,
    usage_limit INTEGER,
    used_count INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1 NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id),
    invoice_number TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT,
    customer_email TEXT,
    items TEXT NOT NULL,
    subtotal REAL NOT NULL,
    tax_amount REAL NOT NULL,
    discount_amount REAL DEFAULT 0,
    total REAL NOT NULL,
    due_date INTEGER NOT NULL,
    status TEXT DEFAULT 'draft' NOT NULL,
    whatsapp_msg_id TEXT,
    created_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_products_tenant ON products(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_transactions_tenant ON transactions(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_transactions_created ON transactions(created_at);
  CREATE INDEX IF NOT EXISTS idx_users_tenant ON users(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_categories_tenant ON categories(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_promos_tenant ON promos(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_invoices_tenant ON invoices(tenant_id);
`);

export default db;
