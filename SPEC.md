# SPEC.md — KasirUMKM POS

## 1. Concept & Vision

**KasirUMKM** — aplikasi kasir all-in-one untuk pelaku UMKM Indonesia. Satu platform untukcatat transaksi, Terima QRIS, bikin promo, kirim invoice via WhatsApp, generate nota, hitung pajak, dan punya mini landing page toko online — tanpa perlu IT team.

Target: warung kopi, toko kelontong, toko online kecil, jasa service, fashion homemade — semua yang belum punya sistem kasir digital tapi butuh profesionalisme bisnis.

Motto: "Bisnis kecil, tampil besar."

**Dulu gratis, grow jadi berbayar.** Model SaaS freemium: free tier untuk coba-coba, berbayar untuk fitur advanced + plugin.

---

## 2. Design Language

**Aesthetic:** Friendly Professional — clean, trustworthy, Indonesia-flavored. Bukan corporate cold, tapi juga bukan playful anak-anak. Seperti Mekaar / Grab untuk UMKM.

**Color Palette:**
```
Primary:     #2563EB (Blue KB/BRI — trust, finance)
Accent:      #10B981 (Hijau sehat — growth, success)
Warning:     #F59E0B (Kuning — attention, promo highlight)
Danger:      #EF4444 (Merah — errors, delete)
Background:  #F8FAFC (Abu sangat terang)
Surface:     #FFFFFF (Card, modal)
Text Primary:#1E293B (Slate gelap)
Text Muted:  #64748B (Slate abu)
```

**Typography:**
- Headings: Inter (700) — modern, readable
- Body: Inter (400, 500)
- Mono/numbers: JetBrains Mono (untuk angka transaksi, receipt)

**Spacing System:** 4px base (4, 8, 12, 16, 24, 32, 48, 64)

**Icons:** Lucide React (consistent, tree-shakeable)

**Motion:** Minimal — 150ms ease transitions, no fancy animations. Fungsional.

---

## 3. Technical Architecture

### 3.1 Tech Stack Decision

| Layer | Pilihan | Alasan |
|-------|---------|--------|
| **Backend** | **Node.js + Fastify + TypeScript** | Dev speed tinggi, ecosystem mature, zero-config. Runtime overhead manageable untuk MVP. TS untuk type safety. |
| **Database** | **SQLite** (dev) → **PostgreSQL** (prod) | SQLite: zero-config, cocok untuk single-instance. Migrasi ke PG jika multi-tenant scale. ORM: Drizzle or Prisma. |
| **Frontend** | **React + Vite + TypeScript** | Dev speed tinggi, ecosystem besar, bisa share code ke React Native (Android nanti). Component-based. |
| **Auth** | JWT + RBAC | Simple, stateless, cocok untuk API-first. |
| **File Storage** | Local disk (dev) → S3/R2 (prod) | Foto produk, receipt, logo toko. |
| **Payments** | QRIS via Midtrans / Xendit API | Standard payment gateway Indonesia. Free QRIS reader pakai Gojek / DANA merchant. |
| **WhatsApp** | Integration kirim.ruangide.org | Kirim invoice, receipt, tagihan langsung dari app. |
| **Deployment** | Single VPS (1GB RAM cukup untuk MVP) | Docker container, atau binary langsung. |

**Go vs JS/Node.js verdict:** Go menang untuk backend karena:
- Single binary = easy deployment
- Low memory footprint (128MB vs 512MB+ untuk Node)
- Faster execution
- Static typing = less runtime bugs

Tapi **React/TypeScript frontend** tidak pakai Go — itu tetap JS ecosystem.

### 3.2 Project Structure

```
pos-umkm/
├── SPEC.md                    # This file
├── README.md
│
├── backend/                   # Node.js API server
│   ├── src/
│   │   ├── config/            # Env, config
│   │   ├── db/                # Drizzle + migrations
│   │   ├── models/            # Domain types
│   │   ├── routes/            # Route handlers
│   │   ├── middleware/        # Auth, RBAC, logging
│   │   ├── services/          # Business logic
│   │   ├── plugins/           # Plugin system
│   │   ├── workers/           # Background jobs (cron)
│   │   └── lib/
│   │       ├── qris.ts        # QRIS payment integration
│   │       ├── whatsapp.ts    # kirim.ruangide.org client
│   │       ├── receipt.ts      # Receipt generator
│   │       └── invoice.ts     # Invoice generator
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                  # React + Vite + TS
│   ├── src/
│   │   ├── components/        # Shared UI components
│   │   ├── pages/             # Route pages
│   │   ├── hooks/             # Custom React hooks
│   │   ├── services/          # API client
│   │   ├── stores/            # State management (Zustand)
│   │   ├── types/             # TypeScript types
│   │   └── utils/             # Helpers
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── mobile/                    # React Native (future Phase 2)
│   └── (placeholder)
│
└── docs/
    ├── api.md                 # API documentation
    ├── db-schema.md           # Database schema
    └── plugin-dev.md          # Plugin development guide
```

### 3.3 Multi-Tenancy Model

**Approach:** Shared database, tenant_id column di semua tabel.

Setiap UMKM punya:
- `tenant_id` (UUID)
- `slug` (nama toko untuk URL, misal: tokosaya.kasirku.id)
- `plan`: free | starter | pro | enterprise
- `settings`: JSON blob untuk konfigurasi toko

Super admin bisa akses semua tenant.

### 3.4 Role-Based Access Control (RBAC)

| Role | Akses |
|------|-------|
| `super_admin` | Semua tenant, semua fitur, analytics global, billing |
| `owner` | Dashboard UMKM sendiri, full fitur sesuai plan |
| `cashier` | Kasir: bisa transaksi, lihat history, tidak bisa setting |
| `customer` | Landing page + checkout, tidak bisa login dashboard |

---

## 4. Database Schema (Key Tables)

```sql
-- Tenants (UMKM businesses)
tenants (
  id UUID PK
  slug VARCHAR(63) UNIQUE
  name VARCHAR(255)
  owner_name, owner_email, owner_phone
  plan ENUM('free','starter','pro','enterprise')
  logo_url
  address, phone, whatsapp
  qris_midtrans_key, qris_xendit_key
  tax_rate DECIMAL(5,2) DEFAULT 11.00
  created_at, updated_at, deleted_at
)

-- Users
users (
  id UUID PK
  tenant_id UUID FK
  role ENUM('owner','cashier')
  name, email, password_hash
  created_at, updated_at
)

-- Products
products (
  id UUID PK
  tenant_id UUID FK
  sku VARCHAR(50)
  name VARCHAR(255)
  description TEXT
  category_id UUID FK
  price DECIMAL(12,2)
  cost DECIMAL(12,2)  -- harga modal
  stock INT
  unit VARCHAR(50)    -- pcs, kg, liter, dll
  image_url
  is_active BOOLEAN
  created_at, updated_at
)

-- Categories
categories (
  id UUID PK
  tenant_id UUID FK
  name VARCHAR(100)
  parent_id UUID FK (self-ref)
)

-- Transactions
transactions (
  id UUID PK
  tenant_id UUID FK
  receipt_number VARCHAR(50) UNIQUE
  cashier_id UUID FK
  customer_name VARCHAR(255)
  customer_phone VARCHAR(20)
  subtotal DECIMAL(12,2)
  tax_amount DECIMAL(12,2)
  discount_amount DECIMAL(12,2)
  total DECIMAL(12,2)
  payment_method ENUM('cash','qris','mixed')
  qris_ref VARCHAR(100)
  paid_amount DECIMAL(12,2)
  change_amount DECIMAL(12,2)
  status ENUM('completed','refunded','void')
  notes TEXT
  created_at
)

-- Transaction Items
transaction_items (
  id UUID PK
  transaction_id UUID FK
  product_id UUID FK
  product_name VARCHAR(255)  -- snapshot saat beli
  price DECIMAL(12,2)
  quantity DECIMAL(10,2)
  unit VARCHAR(50)
  discount DECIMAL(12,2)
  subtotal DECIMAL(12,2)
)

-- Promos
promos (
  id UUID PK
  tenant_id UUID FK
  code VARCHAR(50) UNIQUE
  name VARCHAR(255)
  type ENUM('percent','fixed','bogo')
  value DECIMAL(12,2)
  min_transaction DECIMAL(12,2)
  max_discount DECIMAL(12,2)
  start_date, end_date
  usage_limit, used_count
  is_active BOOLEAN
)

-- Invoices
invoices (
  id UUID PK
  tenant_id UUID FK
  invoice_number VARCHAR(50) UNIQUE
  customer_name, customer_phone, customer_email
  items JSONB
  subtotal, tax, discount, total
  due_date
  status ENUM('draft','sent','paid','expired')
  whatsapp_msg_id VARCHAR(100)
  created_at
)

-- Plugin registry
plugins (
  id UUID PK
  name VARCHAR(100)
  version VARCHAR(20)
  manifest JSONB
  is_active BOOLEAN
  installed_at
)

-- Plugin configs per tenant
tenant_plugins (
  tenant_id UUID FK
  plugin_id UUID FK
  config JSONB
  is_enabled BOOLEAN
)
```

---

## 5. Feature Breakdown

### Phase 1 — MVP (Free Tier)

| Fitur | Status | Catatan |
|-------|--------|---------|
| Daftar tenant (UMKM register) | ✅ | Email, password, nama toko |
| Login/logout JWT | ✅ | |
| Dashboard kasir (transaksi baru) | ✅ | |
| Pencatatan transaksi | ✅ | Cash atau QRIS |
| QRIS payment (Midtrans) | ✅ | Generate payment link |
| Produk management (CRUD + foto) | ✅ | Upload gambar |
| Kategori produk | ✅ | |
| Struk / receipt generator | ✅ | PDF, bisa share WhatsApp |
| Promo sederhana (% atau fixed) | ✅ | |
| Hitung pajak otomatis | ✅ | Konfigurasi rate |
| Kirim receipt via WhatsApp | ✅ | Via kirim.ruangide.org |
| Multi kasir (owner + cashier) | ✅ | RBAC |
| Profile toko | ✅ | Logo, alamat, WhatsApp |
| Landing page mini toko | ✅ | shareable link |

**Batasan Free Tier:**
- Maks 100 produk
- Maks 500 transaksi/bulan
- Tidak ada plugin
- Watermark di receipt

### Phase 2 — Starter (Rp 29.900/bulan)

| Fitur | Status |
|-------|--------|
| Unlimited produk |
| Unlimited transaksi |
| QRIS langsung (bukan link) |
| Invoice creation + kirim |
| Export laporan (CSV) |
| Multi outlet (1 outlet) |

### Phase 3 — Pro (Rp 79.900/bulan)

| Fitur | Status |
|-------|--------|
| Plugin system |
| Multi outlet |
| Laporan lengkap + grafik |
| API access |
| Custom domain landing page |
| Priority support |

### Phase 4 — Enterprise (Rp 199.900/bulan)

| Fitur | Status |
|-------|--------|
| White-label app |
| Custom plugin development |
| Unlimited outlet |
| Bulk import/export |
| Priority onboarding |
| SLA guarantee |

---

## 6. Dashboard Design

### 6.1 Super Admin Dashboard (`/admin`)

Akses: super_admin only

**Pages:**
- `/admin` — Overview: total tenant, revenue, new signups
- `/admin/tenants` — List semua UMKM, status plan, actions (suspend, upgrade)
- `/admin/tenants/:id` — Detail tenant
- `/admin/billing` — Revenue, overdue payments
- `/admin/plugins` — Manage global plugins
- `/admin/settings` — App config, maintenance mode

### 6.2 UMKM Owner Dashboard (`/dashboard`)

Akses: owner, cashier

**Pages:**
- `/dashboard` — Overview: penjualan hari ini, minggu ini, produk terlaris
- `/dashboard/transactions` — List transaksi, filter, detail
- `/dashboard/new-sale` — Halaman kasir (POS interface)
- `/dashboard/products` — CRUD produk + foto
- `/dashboard/categories` — CRUD kategori
- `/dashboard/promos` — CRUD promo
- `/dashboard/invoices` — Create & track invoices
- `/dashboard/reports` — Laporan penjualan, pajak, profit
- `/dashboard/receipts` — History receipt
- `/dashboard/settings` — Profile toko, pajak, WhatsApp, QRIS keys
- `/dashboard/plugins` — Install/manage plugins
- `/dashboard/landing-page` — Preview & configure mini landing page

### 6.3 Landing Page (Customer-facing)

Akses: public (no login)

**URL pattern:** `/{slug}` atau subdomain `{slug}.kasirku.id`

**Pages:**
- `/[slug]` — Hero toko, produk featured, CTA "Pesan Sekarang"
- `/[slug]/products` — Katalog lengkap
- `/[slug]/checkout` — Input pesanan + kirim via WhatsApp

---

## 7. API Design

### 7.1 Authentication

```
POST /api/v1/auth/register     # UMKM register
POST /api/v1/auth/login        # Login → JWT
POST /api/v1/auth/refresh      # Refresh token
GET  /api/v1/auth/me           # Current user
```

### 7.2 Products

```
GET    /api/v1/products         # List (paginated, filterable)
POST   /api/v1/products         # Create
GET    /api/v1/products/:id
PUT    /api/v1/products/:id
DELETE /api/v1/products/:id
POST   /api/v1/products/:id/image  # Upload image
```

### 7.3 Transactions

```
GET    /api/v1/transactions     # List
POST   /api/v1/transactions     # Create new transaction
GET    /api/v1/transactions/:id
POST   /api/v1/transactions/:id/receipt  # Generate receipt PDF
POST   /api/v1/transactions/:id/refund  # Refund
```

### 7.4 QRIS Payment

```
POST   /api/v1/payments/qris/create        # Create QRIS payment (Midtrans)
GET    /api/v1/payments/qris/status/:id     # Check status
POST   /api/v1/payments/qris/webhook        # Midtrans callback
```

### 7.5 Promos

```
GET    /api/v1/promos
POST   /api/v1/promos
PUT    /api/v1/promos/:id
DELETE /api/v1/promos/:id
POST   /api/v1/promos/validate    # Validate promo code
```

### 7.6 Invoices

```
GET    /api/v1/invoices
POST   /api/v1/invoices
GET    /api/v1/invoices/:id
POST   /api/v1/invoices/:id/send-whatsapp
```

### 7.7 Admin

```
GET    /api/v1/admin/tenants
GET    /api/v1/admin/tenants/:id
PUT    /api/v1/admin/tenants/:id/plan
GET    /api/v1/admin/stats
```

### 7.8 Public (Landing Page)

```
GET    /api/v1/public/:slug               # Tenant info
GET    /api/v1/public/:slug/products      # Product catalog
POST   /api/v1/public/:slug/checkout       # WhatsApp checkout
```

---

## 8. QRIS Integration

**Flow:**
1. Kasir input item → total
2. Pilih "Bayar QRIS"
3. Backend create Midtrans SNAP transaction
4. Return payment URL / QR string
5. Customer scan di aplikasi
6. Midtrans webhook → backend update transaction status
7. Transaction marked "completed"
8. Receipt generated + sent via WhatsApp

**Midtrans Setup:**
- Sanbox untuk dev
- Production untuk prod
- API key per tenant (tenant_id → store individual)

---

## 9. WhatsApp Integration (kirim.ruangide.org)

**Flow:**
1. Transaction complete / Invoice created
2. Backend call kirim.ruangide.org API
3. Send receipt PDF + order summary to customer WhatsApp
4. Store message_id for tracking

**Message Templates:**
- Receipt: "Terima kasih [name]! Pembayaran [total] telah diterima. Struk: [link]"
- Invoice: "Invoice [number] sejumlah Rp [total]. Batas: [date]. Bayar: [link]"

---

## 10. Plugin System

**Architecture:**
- Plugins are Go packages (`.so` files) or HTTP services
- Each plugin implements a defined interface:
  ```go
  type Plugin interface {
    Name() string
    Version() string
    Init(cfg json.RawMessage) error
    Hooks() map[string]func(Event) error
  }
  ```
- Plugins can hook into events: `transaction.created`, `payment.completed`, `invoice.sent`, etc.
- Plugin config per tenant stored in `tenant_plugins.config`

**Example Plugins:**
- `pos-plugin-ongkir` — Hitung ongkir per kurir
- `pos-plugin-membership` — Loyalty point system
- `pos-plugin-accounting` — Export to accounting software
- `pos-plugin-sms` — SMS notification (backup WhatsApp)

---

## 11. Receipt Generation

- Format: 80mm thermal printer (standar kasir)
- Output: PDF (A4/letter for email) + image (for WhatsApp)
- Library: Go `gofpdf` or `tdewolff/minify`
- Template: simple branded layout, QR code optional

**Receipt Fields:**
- Logo + nama toko
- Alamat + WhatsApp
- Receipt number
- Tanggal + jam
- Items: nama, qty, harga, subtotal
- Subtotal, pajak, diskon, TOTAL
- Payment method + ref
- Footer message

---

## 12. Tax Calculation

- Configurable tax rate per tenant (default 11% PPN)
- Applied automatically to subtotal
- Tax breakdown visible di receipt
- Reporting: tax summary per period

---

## 13. Deployment

**MVP Target:** Single VPS (1 vCPU, 1GB RAM)

**Docker Compose:**
- `app` (Go binary) — port 8080
- `frontend` (nginx serving React build) — port 80/443
- `db` (PostgreSQL) — port 5432
- `redis` (cache, sessions) — port 6379

**Environment:**
- `DATABASE_URL`
- `JWT_SECRET`
- `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`
- `KIRIM_API_URL`, `KIRIM_API_KEY`
- `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`

---

## 14. Tech Feasibility Checklist

| Aspek | Status | Notes |
|-------|--------|-------|
| Node.js backend | ✅ | Fastify + TypeScript |
| React frontend | ✅ | Vite, TS, Zustand |
| QRIS Midtrans | ✅ | SNAP API, webhook ready |
| WhatsApp kirim | ✅ | REST API kirim.ruangide.org ready |
| Multi-tenant | ✅ | tenant_id column + slug routing |
| Plugin system | ⚠️ | HTTP webhook-based (simpler than native) |
| Android app | 🔜 Phase 2 | React Native dari codebase TS |
| Landing page | ✅ | React, subdomain routing |
| Receipt PDF | ✅ | pdfkit / @react-pdf/renderer |
| Docker deploy | ✅ | Single compose file |

---

## 15. Implementation Roadmap

### Week 1: Backend Core
- [ ] Project setup (Go + Gin + GORM)
- [ ] Auth (register, login, JWT, RBAC middleware)
- [ ] Tenant CRUD
- [ ] Product CRUD + image upload
- [ ] Category CRUD
- [ ] Basic transaction (cash only)

### Week 2: Payments & Receipts
- [ ] QRIS via Midtrans (create, webhook, status)
- [ ] Receipt generator (PDF + image)
- [ ] WhatsApp integration (kirim.ruangide.org)
- [ ] Promo system

### Week 3: Frontend MVP
- [ ] React project setup
- [ ] Login/register UI
- [ ] POS page (kasir interface)
- [ ] Product management UI
- [ ] Transaction list
- [ ] Dashboard overview

### Week 4: Landing Page + Polish
- [ ] Public landing page
- [ ] Super admin dashboard
- [ ] Owner settings page
- [ ] Deployment to VPS

---

## 16. Open Questions / Decisions Needed

1. **Custom domain untuk landing page?** — vs subdomain kasirku.id
2. **Midtrans vs Xendit?** — Midtrans lebih mainstream, tapi Xendit lebih murah. Pilih salah satu dulu.
3. **Plugin: Go plugin (.so) atau HTTP webhook-based?** — HTTP lebih simpel, Go plugin lebih integrated tapi kompleks.
4. **Image storage: S3 atau R2?** — R2 free tier lebih murah (Cloudflare).
5. **SMS backup?** — Kalau WhatsApp gagal, perlu SMS?

---

*Blueprint v1.0 — Created: 2026-05-17*
*Author: KasirUMKM Team (Hermes Agent)*
