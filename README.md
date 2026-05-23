```
 ____                          _  __          _
|  _ \ _   _  __ _ _ __   __ _| |/ /__ _ ___ (_)_ __
| |_) | | | |/ _` | '_ \ / _` | ' // _` / __|| | '__|
|  _ <| |_| | (_| | | | | (_| | . \ (_| \__ \| | |
|_| \_\\__,_|\__,_|_| |_|\__, |_|\_\__,_|___/|_|_|
                          |___/
```

# RuangKasir - Sistem POS Multi-Tenant untuk UMKM Indonesia

[![License](https://img.shields.io/badge/License-Proprietary-red.svg)]()
[![Node.js](https://img.shields.io/badge/Node.js-22+-green.svg)](https://nodejs.org)
[![NestJS](https://img.shields.io/badge/NestJS-10-red.svg)](https://nestjs.com)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue.svg)](https://postgresql.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://typescriptlang.org)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)]()

**RuangKasir** adalah aplikasi Point of Sale (POS) berbasis SaaS multi-tenant yang dirancang khusus untuk pelaku Usaha Mikro, Kecil, dan Menengah (UMKM) di Indonesia. Dibangun dengan teknologi modern, mendukung PWA untuk penggunaan offline, dan terintegrasi dengan payment gateway lokal (QRIS/Midtrans/Xendit/Duitku) serta notifikasi WhatsApp.

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Arsitektur & Tech Stack](#arsitektur--tech-stack)
- [Persyaratan Sistem](#persyaratan-sistem)
- [Mulai Cepat (Docker)](#mulai-cepat-docker)
- [Instalasi Manual](#instalasi-manual)
- [Wizard Instalasi Otomatis](#wizard-instalasi-otomatis)
- [Opsi Database](#opsi-database)
- [Deploy ke Platform Gratis](#deploy-ke-platform-gratis)
- [Deploy di VPS & Panel Hosting](#deploy-di-vps--panel-hosting)
- [Variabel Environment](#variabel-environment)
- [Panduan Deploy Produksi](#panduan-deploy-produksi)
- [Struktur Proyek](#struktur-proyek)
- [API Documentation](#api-documentation)
- [Troubleshooting](#troubleshooting)
- [Kontribusi](#kontribusi)
- [Lisensi](#lisensi)

---

## Fitur Utama

### Kasir (POS)
- Tampilan kasir responsif (desktop, tablet, mobile)
- Grid produk dengan pencarian dan filter kategori
- Scan barcode / input manual SKU
- Keranjang belanja dengan diskon per-item
- Multi metode pembayaran: Tunai, QRIS, Transfer Bank, E-Wallet, Split Payment
- Tahan & panggil pesanan (hold bill)
- Cetak struk / kirim via WhatsApp / download PDF
- Mode offline (PWA)

### Manajemen Produk & Inventori
- CRUD produk dengan varian, gambar, barcode
- Kategori hierarki (parent-child)
- Manajemen stok real-time (masuk, keluar, penyesuaian)
- Peringatan stok minimum
- Transfer stok antar outlet
- Purchase Order & penerimaan barang

### Multi-Tenancy & Multi-Outlet
- Isolasi data per tenant (bisnis)
- Multi outlet per tenant
- Pengguna bisa ditugaskan ke outlet tertentu
- Data terisolasi aman, tidak bisa bocor antar tenant

### RBAC (Role-Based Access Control)
- 6 role bawaan: Super Admin, Pemilik, Manager, Kasir, Staff Inventori, Akuntan
- Hak akses granular per fitur
- Feature flag per paket langganan

### Pembayaran & QRIS
- QRIS dinamis via Midtrans/Xendit/Duitku
- Upload QR statis milik merchant sendiri
- Webhook untuk konfirmasi pembayaran otomatis
- Riwayat pembayaran lengkap

### Laporan & Analitik
- Laporan penjualan (harian, mingguan, bulanan)
- Laporan per produk, kategori, kasir, metode pembayaran
- Laporan shift & kas
- Valuasi inventori
- Export data

### Integrasi
- WhatsApp Gateway (kirim.ruangide.org) untuk pengiriman struk dan notifikasi
- Payment Gateway: Midtrans, Xendit, Duitku
- PWA - bisa diinstall sebagai aplikasi di HP/tablet

### SaaS & Langganan
- 5 paket: Gratis, Basic, Pro, Bisnis, Enterprise
- Feature flag otomatis per paket
- Batasan outlet, pengguna, dan produk per paket
- Addon yang bisa dibeli terpisah

---

## Subdomain & Multi-Tenant Routing

RuangKasir menggunakan subdomain untuk identifikasi tenant. Setiap tenant mendapat subdomain unik saat registrasi, contoh: `avisa.ruangkasir.id`.

### Cara Kerja

1. **Registrasi**: User mendaftar, memilih subdomain (atau di-generate otomatis dari nama bisnis)
2. **DNS Wildcard**: `*.ruangkasir.id` diarahkan ke IP server
3. **Middleware Next.js**: Mendeteksi subdomain dari hostname, set header `x-tenant-slug` dan cookie
4. **Backend**: Endpoint publik `/api/v1/tenants/subdomain/:slug` mengembalikan info tenant untuk branding

### Konfigurasi DNS Wildcard (Cloudflare)

```
Type: A
Name: *
Content: [IP_SERVER]
Proxy: ON (orange cloud)
```

### Nginx Wildcard SSL (Let's Encrypt via Cloudflare DNS)

```bash
# Install certbot dengan plugin cloudflare
sudo apt install certbot python3-certbot-dns-cloudflare

# Buat file kredensial Cloudflare
cat > /etc/letsencrypt/cloudflare.ini << EOF
dns_cloudflare_api_token = YOUR_CLOUDFLARE_API_TOKEN
EOF
chmod 600 /etc/letsencrypt/cloudflare.ini

# Generate wildcard certificate
sudo certbot certonly \
  --dns-cloudflare \
  --dns-cloudflare-credentials /etc/letsencrypt/cloudflare.ini \
  -d "ruangkasir.id" \
  -d "*.ruangkasir.id"
```

### Konfigurasi Nginx untuk Wildcard Subdomain

```nginx
server {
    listen 443 ssl http2;
    server_name *.ruangkasir.id ruangkasir.id;

    ssl_certificate /etc/letsencrypt/live/ruangkasir.id/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ruangkasir.id/privkey.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Frontend
    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Rate limiting untuk endpoint publik
        limit_req zone=api burst=20 nodelay;
    }

    client_max_body_size 10M;
}
```

### Development Mode

Di lokal, subdomain bisa diakses dengan:
- `slug.localhost:3001` (perlu edit /etc/hosts atau gunakan dnsmasq)
- Fallback: `localhost:3001?tenant=slug` (query param)

### Environment Variables

| Variabel | Deskripsi | Default |
|----------|-----------|---------|
| `APP_DOMAIN` | Domain utama aplikasi (backend) | `ruangkasir.id` |
| `NEXT_PUBLIC_APP_DOMAIN` | Domain utama (frontend) | `ruangkasir.id` |

### Keamanan Subdomain

- Slug harus 3-48 karakter, hanya huruf kecil, angka, dan tanda hubung
- Slug reserved (www, api, admin, dll) tidak bisa digunakan
- Duplikat slug otomatis ditambahkan suffix 4 digit random
- Input slug divalidasi di frontend dan backend (defense in depth)
- Endpoint publik tidak mengembalikan data sensitif (hanya id, name, slug, domain, logo_url)

---



```
                    +-------------------+
                    |   Cloudflare CDN  |
                    +-------------------+
                             |
              +--------------+--------------+
              |                             |
     +--------v--------+          +--------v--------+
     |   Frontend       |          |   Backend        |
     |   Next.js 14     |          |   NestJS 10      |
     |   React 18       |          |   TypeScript     |
     |   Tailwind CSS   |          |   Prisma ORM     |
     |   shadcn/ui      |          |   Passport JWT   |
     |   Zustand        |          |   Bull Queue     |
     |   React Query    |          |   Swagger Docs   |
     |   Port: 3001     |          |   Port: 3000     |
     +--------+---------+          +--------+---------+
              |                             |
              |                    +--------v--------+
              |                    |   PostgreSQL 16  |
              |                    |   (Database)     |
              |                    +-----------------+
              |                             |
              |                    +--------v--------+
              |                    |   Redis 7        |
              |                    |   (Cache/Queue)  |
              |                    +-----------------+
              |
     +--------v--------+
     |   WhatsApp       |
     |   Gateway        |
     |   kirim.ruangide |
     +-----------------+
```

| Komponen | Teknologi |
|----------|-----------|
| Backend API | NestJS 10, TypeScript 5.3 |
| Frontend | Next.js 14, React 18, Tailwind CSS |
| UI Library | shadcn/ui (Radix UI) |
| Database | PostgreSQL 16 |
| ORM | Prisma 5.9 |
| Cache & Queue | Redis 7 + Bull |
| Auth | Passport.js + JWT |
| State Management | Zustand + React Query |
| Payment | Midtrans, Xendit, Duitku |
| Notifikasi | WhatsApp via kirim.ruangide.org |
| Container | Docker + Docker Compose |
| Monorepo | npm workspaces |

---

## Persyaratan Sistem

### Minimum (Development)
- **Node.js** >= 22.0.0
- **npm** >= 10.0.0
- **PostgreSQL** 14+ (atau gunakan Docker)
- **Redis** 6+ (atau gunakan Docker)
- **Git** 2.0+

### Minimum (Production)
- **RAM** 1GB (minimum), 2GB (rekomendasi)
- **Storage** 10GB+
- **OS** Linux (Ubuntu 22.04+, Debian 12+), macOS, Windows (WSL2)

### Opsional
- **Docker** 24+ dan **Docker Compose** v2 (untuk metode Docker)
- **Nginx** atau **Caddy** (reverse proxy produksi)

---

## Mulai Cepat (Docker)

Cara paling mudah untuk menjalankan RuangKasir - cukup Docker dan Docker Compose.

### 1. Clone Repository

```bash
git clone https://github.com/rainazure/pos-umkm.git
cd pos-umkm
git checkout feat/ruangkasir-rebuild
```

### 2. Salin File Environment

```bash
cp .env.example .env
```

Edit `.env` sesuai kebutuhan (minimal ganti `JWT_SECRET`).

### 3. Jalankan dengan Docker Compose

```bash
docker compose up -d
```

Ini akan menjalankan:
- PostgreSQL di port `5432`
- Redis di port `6379`
- Backend API di port `3000`
- Frontend Web di port `3001`

### 4. Migrasi Database & Seed Data

```bash
# Masuk ke container backend
docker compose exec backend npx prisma migrate deploy

# Isi data awal (demo tenant, user, produk)
docker compose exec backend npx ts-node prisma/seed.ts
```

### 5. Akses Aplikasi

| Layanan | URL |
|---------|-----|
| Frontend (Web POS) | http://localhost:3001 |
| Backend API | http://localhost:3000/api/v1 |
| Swagger Docs | http://localhost:3000/api/docs |

### Akun Demo

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@ruangkasir.id | admin123 |
| Pemilik | owner@demo.ruangkasir.id | owner123 |
| Manager | manager@demo.ruangkasir.id | manager123 |
| Kasir | kasir@demo.ruangkasir.id | kasir123 |

### Perintah Docker Berguna

```bash
# Lihat log
docker compose logs -f backend
docker compose logs -f frontend

# Restart semua
docker compose restart

# Stop semua
docker compose down

# Stop & hapus data (reset database)
docker compose down -v

# Rebuild setelah perubahan kode
docker compose up -d --build
```

---

## Instalasi Manual

Untuk pengembangan lokal tanpa Docker.

### 1. Clone & Masuk Direktori

```bash
git clone https://github.com/rainazure/pos-umkm.git
cd pos-umkm
git checkout feat/ruangkasir-rebuild
```

### 2. Install Dependencies

```bash
# Dari root (install semua workspace sekaligus)
npm install
```

### 3. Setup PostgreSQL

Pastikan PostgreSQL sudah berjalan. Buat database:

```bash
# Login sebagai postgres
sudo -u postgres psql

# Buat database
CREATE DATABASE ruangkasir;
CREATE USER ruangkasir WITH PASSWORD 'ruangkasir123';
GRANT ALL PRIVILEGES ON DATABASE ruangkasir TO ruangkasir;
\q
```

### 4. Setup Redis

```bash
# Ubuntu/Debian
sudo apt install redis-server
sudo systemctl start redis

# macOS (Homebrew)
brew install redis
brew services start redis

# Verifikasi
redis-cli ping
# Harus menjawab: PONG
```

### 5. Konfigurasi Environment

```bash
# Backend
cp .env.example backend/.env
```

Edit `backend/.env`:
```env
DATABASE_URL=postgresql://ruangkasir:ruangkasir123@localhost:5432/ruangkasir?schema=public
JWT_SECRET=ganti-dengan-secret-yang-kuat-minimal-32-karakter
JWT_EXPIRES_IN=7d
REDIS_URL=redis://localhost:6379
APP_PORT=3000
APP_ENV=development
```

### 6. Migrasi Database

```bash
cd backend

# Generate Prisma Client
npx prisma generate

# Jalankan migrasi (buat tabel)
npx prisma migrate dev --name init

# Isi data awal
npx ts-node prisma/seed.ts

cd ..
```

### 7. Jalankan Aplikasi

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

### 8. Akses

- Frontend: http://localhost:3001
- Backend API: http://localhost:3000/api/v1
- Swagger: http://localhost:3000/api/docs

---

## Wizard Instalasi Otomatis

Kami menyediakan wizard instalasi interaktif yang akan memandu Anda langkah demi langkah:

```bash
# Beri izin eksekusi
chmod +x scripts/install.sh

# Jalankan wizard
./scripts/install.sh
```

Wizard ini akan:
1. Mendeteksi sistem operasi dan tools yang tersedia
2. Menanyakan pilihan database (PostgreSQL lokal, Supabase, dll)
3. Menanyakan target deployment (Docker, VPS, Cloudflare Pages, lokal)
4. Otomatis generate file `.env`
5. Menjalankan instalasi dan setup yang diperlukan
6. Memberikan instruksi selanjutnya

---

## Opsi Database

RuangKasir menggunakan **Prisma ORM** dengan schema yang dirancang untuk **PostgreSQL**. Berikut perbandingan opsi database:

| Database | Status | Keterangan |
|----------|--------|------------|
| **PostgreSQL** (lokal/VPS) | Didukung Penuh | Pilihan utama, fitur lengkap |
| **Supabase** (managed PostgreSQL) | Didukung Penuh | PostgreSQL cloud gratis, cocok untuk produksi |
| **Neon** (serverless PostgreSQL) | Didukung Penuh | PostgreSQL serverless, ada tier gratis |
| **Railway PostgreSQL** | Didukung Penuh | Managed PostgreSQL, mudah setup |
| **MySQL / MariaDB** | Perlu Migrasi | Bisa tapi perlu ubah schema Prisma |
| **PocketBase** | Tidak Didukung | Arsitektur berbeda, tidak kompatibel |

> Dokumentasi lengkap: [docs/opsi-database.md](docs/opsi-database.md)

### Menggunakan Supabase (Rekomendasi untuk Deploy Gratis)

1. Daftar di [supabase.com](https://supabase.com)
2. Buat project baru
3. Ambil Connection String dari Settings > Database
4. Masukkan ke `DATABASE_URL`:

```env
DATABASE_URL=postgresql://postgres.[PROJECT-ID]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true
```

---

## Deploy ke Platform Gratis

RuangKasir bisa di-deploy secara **100% GRATIS** menggunakan kombinasi platform berikut:

| Komponen | Platform Gratis | Batasan Tier Gratis |
|----------|----------------|---------------------|
| Frontend | Cloudflare Pages | Unlimited bandwidth |
| Backend | Railway / Render / Fly.io | 500 jam/bulan (Railway) |
| Database | Supabase / Neon | 500MB (Supabase) |
| Redis | Upstash | 10.000 perintah/hari |
| Storage | Cloudflare R2 | 10GB + 1M request/bulan |

### Panduan Deploy Gratis Lengkap

- [Deploy Gratis (Semua Platform)](docs/deploy-gratis.md) - panduan deploy 100% gratis
- [Deploy ke Cloudflare](docs/deploy-cloudflare.md) - khusus deploy ke Cloudflare ecosystem

### Quick Deploy - Cloudflare Pages + Railway + Supabase

Kombinasi paling mudah untuk deploy gratis:

```bash
# 1. Frontend ke Cloudflare Pages
# Buka dash.cloudflare.com > Pages > Create Project > Connect to Git
# Build command: cd frontend && npm install && npm run build
# Build output: frontend/out

# 2. Backend ke Railway
# Buat project di railway.app, hubungkan repo, pilih folder backend/

# 3. Database di Supabase
# Buat project di supabase.com, ambil connection string
```

---

## Deploy di VPS & Panel Hosting

RuangKasir juga bisa di-deploy di VPS dengan berbagai panel hosting:

| Platform | Tingkat Kesulitan | Cocok untuk |
|----------|-------------------|-------------|
| CloudPanel | Mudah | VPS dengan GUI modern |
| aaPanel | Mudah | VPS dengan GUI lengkap |
| Unmanaged VPS | Menengah | Developer, full control |
| cPanel (Shared) | Sulit/Terbatas | Tidak ideal, lihat alternatif |

Panduan lengkap: [docs/deploy-vps-panel.md](docs/deploy-vps-panel.md)

### Provider VPS Murah Rekomendasi

| Provider | Lokasi | Harga Mulai |
|----------|--------|-------------|
| IDCloudHost | Jakarta | Rp 50.000/bulan |
| Hetzner | Singapore | Rp 55.000/bulan |
| Vultr | Singapore | Rp 54.000/bulan |
| DigitalOcean | Singapore | Rp 62.000/bulan |
| Contabo | Singapore | Rp 84.000/bulan (4GB RAM) |

---

## Variabel Environment

### Backend (backend/.env)

| Variabel | Deskripsi | Contoh | Wajib |
|----------|-----------|--------|-------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` | Ya |
| `JWT_SECRET` | Secret untuk JWT token (min 32 karakter) | `super-rahasia-ganti-ini-123456` | Ya |
| `JWT_EXPIRES_IN` | Masa berlaku JWT | `7d` | Ya |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` | Ya |
| `APP_PORT` | Port backend API | `3000` | Ya |
| `APP_ENV` | Environment (development/production) | `production` | Ya |
| `APP_DOMAIN` | Domain utama untuk subdomain routing | `ruangkasir.id` | Tidak |
| `KIRIM_API_KEY` | API key WhatsApp Gateway | `wag-xxxx` | Tidak |
| `KIRIM_API_URL` | URL WhatsApp Gateway | `https://kirim.ruangide.org` | Tidak |
| `MIDTRANS_SERVER_KEY` | Midtrans server key | `SB-Mid-server-xxx` | Tidak |
| `MIDTRANS_CLIENT_KEY` | Midtrans client key | `SB-Mid-client-xxx` | Tidak |
| `MIDTRANS_IS_PRODUCTION` | Mode Midtrans | `false` | Tidak |
| `DUITKU_MERCHANT_CODE` | Duitku merchant code | `Dxxxx` | Tidak |
| `DUITKU_MERCHANT_KEY` | Duitku merchant key | `xxxxxxxx` | Tidak |
| `DUITKU_ENV` | Mode Duitku (sandbox/production) | `sandbox` | Tidak |
| `XENDIT_SECRET_KEY` | Xendit secret key | `xnd_development_xxx` | Tidak |
| `XENDIT_WEBHOOK_TOKEN` | Xendit webhook verification | `xxx` | Tidak |
| `UPLOAD_DIR` | Direktori upload file | `./uploads` | Tidak |
| `MAX_FILE_SIZE` | Ukuran file maksimum (bytes) | `5242880` | Tidak |

### Frontend (frontend/.env.local)

| Variabel | Deskripsi | Contoh | Wajib |
|----------|-----------|--------|-------|
| `NEXT_PUBLIC_API_URL` | URL backend API | `http://localhost:3000/api` | Ya |
| `NEXT_PUBLIC_APP_NAME` | Nama aplikasi | `RuangKasir` | Tidak |
| `NEXT_PUBLIC_APP_URL` | URL frontend | `http://localhost:3001` | Tidak |
| `NEXT_PUBLIC_APP_DOMAIN` | Domain utama untuk subdomain routing | `ruangkasir.id` | Tidak |

---

## Panduan Deploy Produksi

### Opsi 1: VPS dengan Docker (Rekomendasi)

Cocok untuk: VPS di DigitalOcean, Linode, Vultr, IDCloudHost, dll.

#### 1. Persiapan Server

```bash
# Update sistem
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# Install Docker Compose plugin
sudo apt install docker-compose-plugin

# Install Nginx (reverse proxy)
sudo apt install nginx certbot python3-certbot-nginx
```

#### 2. Clone & Konfigurasi

```bash
cd /opt
sudo git clone https://github.com/rainazure/pos-umkm.git ruangkasir
cd ruangkasir
git checkout feat/ruangkasir-rebuild

# Buat .env produksi
cp .env.example .env
nano .env
```

Edit `.env` untuk produksi:
```env
DATABASE_URL=postgresql://postgres:password-yang-kuat@postgres:5432/ruangkasir?schema=public
JWT_SECRET=generate-random-string-64-karakter-di-sini
JWT_EXPIRES_IN=7d
REDIS_URL=redis://redis:6379
APP_PORT=3000
APP_ENV=production
```

#### 3. Jalankan

```bash
docker compose up -d

# Migrasi database
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npx ts-node prisma/seed.ts
```

#### 4. Setup Nginx Reverse Proxy

```nginx
# /etc/nginx/sites-available/ruangkasir
server {
    server_name kasir.domainanda.com;

    # Frontend
    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $host;
    }

    # Upload file (tingkatkan limit)
    client_max_body_size 10M;
}
```

```bash
sudo ln -s /etc/nginx/sites-available/ruangkasir /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# SSL (HTTPS) gratis via Let's Encrypt
sudo certbot --nginx -d kasir.domainanda.com
```

### Opsi 2: VPS Manual (Tanpa Docker)

Lihat bagian [Instalasi Manual](#instalasi-manual), lalu tambahkan:

```bash
# Install PM2 untuk process management
npm install -g pm2

# Jalankan backend
cd /opt/ruangkasir/backend
npm run build
pm2 start dist/main.js --name ruangkasir-api

# Jalankan frontend
cd /opt/ruangkasir/frontend
npm run build
pm2 start npm --name ruangkasir-web -- start

# Auto-start saat reboot
pm2 save
pm2 startup
```

### Opsi 3: Platform Cloud Gratis

Lihat panduan lengkap di:
- [docs/deploy-gratis.md](docs/deploy-gratis.md) - Deploy 100% gratis
- [docs/deploy-cloudflare.md](docs/deploy-cloudflare.md) - Deploy ke Cloudflare
- [docs/deploy-vps-panel.md](docs/deploy-vps-panel.md) - Deploy di CloudPanel, aaPanel, cPanel

---

## Struktur Proyek

```
pos-umkm/
├── backend/                    # NestJS Backend API
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema (30+ tabel)
│   │   └── seed.ts             # Data awal
│   ├── src/
│   │   ├── common/             # Guards, decorators, middleware, pipes
│   │   ├── config/             # Konfigurasi aplikasi
│   │   ├── modules/
│   │   │   ├── admin/          # Super Admin endpoints
│   │   │   ├── auth/           # Autentikasi (login/register/JWT)
│   │   │   ├── inventori/      # Manajemen stok
│   │   │   ├── kategori/       # Kategori produk
│   │   │   ├── laporan/        # Laporan & analitik
│   │   │   ├── outlet/         # Multi-outlet
│   │   │   ├── payments/       # Payment gateway (QRIS)
│   │   │   ├── pelanggan/      # Pelanggan
│   │   │   ├── produk/         # Produk
│   │   │   ├── receipts/       # Struk
│   │   │   ├── shifts/         # Shift kasir
│   │   │   ├── subscriptions/  # Langganan & paket
│   │   │   ├── supplier/       # Supplier
│   │   │   ├── transaksi/      # Transaksi penjualan
│   │   │   └── whatsapp/       # WhatsApp gateway
│   │   ├── prisma/             # Prisma service
│   │   ├── app.module.ts       # Root module
│   │   └── main.ts             # Entry point
│   ├── Dockerfile
│   └── package.json
├── frontend/                   # Next.js Frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/         # Halaman login & register
│   │   │   ├── (dashboard)/    # Dashboard & manajemen
│   │   │   ├── (pos)/          # Layar kasir (POS)
│   │   │   └── (admin)/        # Panel super admin
│   │   ├── components/         # Komponen UI (shadcn + custom)
│   │   ├── hooks/              # React hooks
│   │   ├── lib/                # Utilities (api, auth, format)
│   │   ├── stores/             # Zustand stores
│   │   └── types/              # TypeScript types
│   ├── public/                 # Asset statis + PWA manifest
│   ├── Dockerfile
│   └── package.json
├── scripts/
│   └── install.sh              # Wizard instalasi interaktif
├── docs/
│   ├── deploy-gratis.md        # Panduan deploy gratis
│   ├── deploy-cloudflare.md    # Panduan deploy Cloudflare
│   └── opsi-database.md        # Perbandingan database
├── docker-compose.yml          # Docker Compose (dev & prod)
├── .env.example                # Template environment variables
├── package.json                # Root monorepo config
└── SPEC.md                     # Spesifikasi lengkap proyek
```

---

## API Documentation

Dokumentasi API interaktif tersedia via Swagger UI:

```
http://localhost:3000/api/docs
```

### Endpoint Utama

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/register` | Registrasi tenant baru |
| GET | `/api/v1/produk` | Daftar produk |
| POST | `/api/v1/produk` | Tambah produk |
| GET | `/api/v1/kategori` | Daftar kategori |
| POST | `/api/v1/transaksi` | Buat transaksi baru |
| GET | `/api/v1/transaksi` | Riwayat transaksi |
| POST | `/api/v1/inventori/stok-masuk` | Stok masuk |
| POST | `/api/v1/inventori/stok-keluar` | Stok keluar |
| GET | `/api/v1/laporan/ringkasan-penjualan` | Laporan penjualan |
| POST | `/api/v1/shift/buka` | Buka shift |
| POST | `/api/v1/shift/tutup` | Tutup shift |
| POST | `/api/v1/pembayaran/qris/buat` | Buat QRIS dinamis |
| GET | `/api/v1/pelanggan` | Daftar pelanggan |
| GET | `/api/v1/supplier` | Daftar supplier |

Semua endpoint (kecuali auth) memerlukan header:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## Troubleshooting

### Masalah Umum

#### 1. "Cannot connect to PostgreSQL"

```bash
# Pastikan PostgreSQL berjalan
sudo systemctl status postgresql

# Atau jika pakai Docker
docker compose ps
docker compose logs postgres
```

#### 2. "ECONNREFUSED Redis"

```bash
# Pastikan Redis berjalan
redis-cli ping

# Atau jika pakai Docker
docker compose logs redis
```

#### 3. "Prisma migrate error"

```bash
# Reset database (HATI-HATI: hapus semua data!)
cd backend
npx prisma migrate reset

# Atau coba generate ulang
npx prisma generate
npx prisma migrate dev
```

#### 4. "Port already in use"

```bash
# Cari proses yang menggunakan port
lsof -i :3000
lsof -i :3001

# Kill proses
kill -9 <PID>
```

#### 5. "npm install gagal"

```bash
# Pastikan Node.js versi 22+
node -v

# Hapus cache dan coba lagi
rm -rf node_modules
rm -rf backend/node_modules
rm -rf frontend/node_modules
npm cache clean --force
npm install
```

#### 6. "Next.js build error: Module not found"

```bash
# Install ulang dari root
cd /path/to/pos-umkm
rm -rf node_modules backend/node_modules frontend/node_modules
npm install

# Generate Prisma client
cd backend
npx prisma generate
cd ..
```

#### 7. "JWT Secret tidak valid"

Pastikan `JWT_SECRET` di `.env` minimal 32 karakter dan sama antara backend dengan environment yang digunakan.

#### 8. "CORS error di browser"

Backend sudah mengkonfigurasi CORS. Pastikan `NEXT_PUBLIC_API_URL` menunjuk ke URL backend yang benar.

### Tips Performance

- Gunakan `pm2` untuk production (auto-restart, clustering)
- Aktifkan PostgreSQL connection pooling (PgBouncer) untuk traffic tinggi
- Gunakan CDN (Cloudflare) untuk asset statis frontend
- Redis untuk caching query yang sering diakses

### Mendapatkan Bantuan

- Buka [Issues](https://github.com/rainazure/pos-umkm/issues) di GitHub
- Baca [SPEC.md](./SPEC.md) untuk spesifikasi lengkap

---

## Kontribusi

Kami menerima kontribusi! Silakan:

1. Fork repository ini
2. Buat branch baru: `git checkout -b fitur/nama-fitur`
3. Commit perubahan: `git commit -m "feat: tambah fitur baru"`
4. Push: `git push origin fitur/nama-fitur`
5. Buat Pull Request

### Konvensi Commit

- `feat:` - fitur baru
- `fix:` - perbaikan bug
- `docs:` - perubahan dokumentasi
- `chore:` - maintenance/konfigurasi
- `refactor:` - refactoring kode

---

## Lisensi

Proprietary - All rights reserved.

---

<p align="center">
  Dibuat dengan banyak kopi oleh Tim RuangKasir untuk UMKM Indonesia
</p>
