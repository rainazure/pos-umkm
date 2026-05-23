# Deploy RuangKasir ke Cloudflare

Panduan lengkap untuk men-deploy RuangKasir menggunakan ekosistem Cloudflare.

---

## Gambaran Umum

Cloudflare menawarkan beberapa layanan yang relevan untuk hosting aplikasi web:

| Layanan | Fungsi | Cocok untuk RuangKasir? |
|---------|--------|------------------------|
| Cloudflare Pages | Hosting static site + SSR (Next.js) | Frontend (dengan batasan) |
| Cloudflare Workers | Serverless functions (V8 isolates) | Backend (TERBATAS) |
| Cloudflare D1 | SQLite database serverless | TIDAK cocok (perlu PostgreSQL) |
| Cloudflare R2 | Object storage (S3-compatible) | Upload gambar produk |
| Cloudflare Hyperdrive | Connection pooling ke PostgreSQL | Koneksi ke Supabase/Neon |

---

## Keterbatasan Penting

### Cloudflare Workers TIDAK Bisa Menjalankan Backend NestJS

**Alasan:**
1. Workers menggunakan V8 isolates, bukan Node.js runtime penuh
2. NestJS membutuhkan fitur Node.js yang tidak tersedia di Workers:
   - `net` module (untuk koneksi TCP ke PostgreSQL)
   - `fs` module (untuk file upload)
   - `child_process` (untuk beberapa operasi)
3. Prisma ORM membutuhkan native binary yang tidak berjalan di Workers
4. Bull/Redis queue tidak kompatibel dengan Workers runtime

### Solusi Alternatif untuk Backend

| Opsi | Keterangan | Rekomendasi |
|------|------------|-------------|
| Fly.io | Container Docker, free tier | Terbaik untuk NestJS |
| Railway | Container Docker, $5 credit/bulan | Mudah setup |
| Render | Container Docker, free tier | Ada cold start |
| VPS murah | DigitalOcean $4/bulan | Full control |

---

## Arsitektur Rekomendasi: Cloudflare Pages (Frontend) + External Backend

```
+-------------------+     +--------------------+     +------------------+
|  Cloudflare Pages |     |  Fly.io / Railway  |     |  Supabase        |
|  (Frontend)       |---->|  (Backend NestJS)  |---->|  (PostgreSQL)    |
|  Next.js Static   |     |  Docker Container  |     |  via Hyperdrive  |
|  Unlimited BW     |     |  Full Node.js      |     |  Free Tier       |
+-------------------+     +--------------------+     +------------------+
         |
+-------------------+
|  Cloudflare R2    |
|  (File Storage)   |
|  10GB gratis      |
+-------------------+
```

---

## Bagian 1: Deploy Frontend ke Cloudflare Pages

### Metode A: Static Export (Paling Mudah)

Jika tidak memerlukan SSR (Server-Side Rendering), Next.js bisa di-export sebagai static site.

#### 1. Konfigurasi Next.js untuk Static Export

Edit `frontend/next.config.ts`:
```typescript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',  // Ganti dari 'standalone' ke 'export'
  images: {
    unoptimized: true,  // Wajib untuk static export
  },
  trailingSlash: true,
}

module.exports = nextConfig
```

> **Catatan**: Static export tidak mendukung:
> - API Routes (`/api/*`)
> - Server-Side Rendering (getServerSideProps)
> - Dynamic routes dengan `generateStaticParams` yang tidak lengkap
> - Middleware
>
> Ini cocok karena RuangKasir menggunakan API backend terpisah.

#### 2. Setup di Cloudflare Pages

1. Buka [dash.cloudflare.com](https://dash.cloudflare.com) > **Pages**
2. Klik **Create a project** > **Connect to Git**
3. Pilih repository GitHub
4. Konfigurasi build:

| Setting | Value |
|---------|-------|
| Build command | `cd frontend && npm install && npm run build` |
| Build output directory | `frontend/out` |
| Root directory | `/` |
| Node.js version | `22` |

5. Environment Variables:
```
NEXT_PUBLIC_API_URL=https://api.domainanda.com/api
NEXT_PUBLIC_APP_NAME=RuangKasir
NODE_VERSION=22
```

6. Klik **Save and Deploy**

### Metode B: Dengan SSR menggunakan @cloudflare/next-on-pages

Jika butuh SSR (lebih advanced):

#### 1. Install adapter

```bash
cd frontend
npm install @cloudflare/next-on-pages
```

#### 2. Buat `wrangler.toml` di folder frontend

```toml
name = "ruangkasir-web"
compatibility_date = "2024-01-01"
compatibility_flags = ["nodejs_compat"]
pages_build_output_dir = ".vercel/output/static"
```

#### 3. Update `next.config.ts`

```typescript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Jangan gunakan output: 'export' atau 'standalone'
  images: {
    unoptimized: true,
  },
}

module.exports = nextConfig
```

#### 4. Tambahkan script di `package.json`

```json
{
  "scripts": {
    "pages:build": "npx @cloudflare/next-on-pages",
    "pages:dev": "npx wrangler pages dev .vercel/output/static --compatibility-flag=nodejs_compat",
    "pages:deploy": "npx wrangler pages deploy .vercel/output/static"
  }
}
```

#### 5. Build dan Deploy

```bash
cd frontend
npm run pages:build
npm run pages:deploy
```

Atau konfigurasi di Cloudflare Pages dashboard:
- Build command: `cd frontend && npm install && npx @cloudflare/next-on-pages`
- Output directory: `frontend/.vercel/output/static`

---

## Bagian 2: Cloudflare R2 untuk File Storage

Gunakan R2 untuk menyimpan gambar produk, logo tenant, dan file upload lainnya.

### Setup R2

1. Buka Cloudflare Dashboard > **R2**
2. Klik **Create bucket**
   - Name: `ruangkasir-uploads`
   - Location: Auto
3. Buat **API Token**:
   - R2 > Manage R2 API Tokens
   - Create token dengan permission Object Read & Write
4. Catat:
   - Account ID
   - Access Key ID
   - Secret Access Key
   - Bucket name

### Konfigurasi Backend untuk R2

Tambahkan di `backend/.env`:
```env
# Cloudflare R2 Storage
R2_ACCOUNT_ID=your-account-id
R2_ACCESS_KEY_ID=your-access-key
R2_SECRET_ACCESS_KEY=your-secret-key
R2_BUCKET_NAME=ruangkasir-uploads
R2_PUBLIC_URL=https://pub-xxx.r2.dev
```

R2 kompatibel dengan AWS S3 SDK, jadi bisa menggunakan `@aws-sdk/client-s3`:

```typescript
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});
```

### Batasan R2 Free Tier

| Metric | Gratis |
|--------|--------|
| Storage | 10 GB |
| Class A operations (PUT, POST, LIST) | 1.000.000/bulan |
| Class B operations (GET) | 10.000.000/bulan |
| Data egress | Gratis (tanpa batas!) |

> Ini SANGAT cukup untuk UMKM. 10GB bisa menyimpan ~50.000 foto produk (200KB per foto).

---

## Bagian 3: Cloudflare Hyperdrive (Opsional)

Jika backend di-deploy di platform yang mendukung Cloudflare Hyperdrive, ini bisa mempercepat koneksi ke PostgreSQL.

### Apa itu Hyperdrive?

Hyperdrive adalah connection pooler dari Cloudflare yang:
- Mengurangi latency koneksi TCP ke database
- Cache query yang sering diakses
- Bekerja dengan PostgreSQL manapun (Supabase, Neon, dll)

### Kapan Perlu Hyperdrive?

- Jika backend di Cloudflare Workers (tapi NestJS tidak bisa di Workers)
- Jika menggunakan edge functions yang perlu akses database
- Untuk saat ini: **TIDAK DIPERLUKAN** karena backend berjalan di container biasa

---

## Bagian 4: Cloudflare sebagai CDN & Reverse Proxy

Meskipun backend tidak di Cloudflare, gunakan Cloudflare untuk:

### DNS & SSL Gratis

1. Pindahkan nameserver domain ke Cloudflare
2. Cloudflare otomatis memberikan SSL gratis
3. Tambahkan DNS records:
   - `kasir.domain.com` -> Cloudflare Pages (CNAME)
   - `api.domain.com` -> Backend host (CNAME/A record, orange cloud ON)

### Performance

- Auto-minify HTML/CSS/JS
- Brotli compression
- HTTP/3 support
- Edge caching untuk asset statis

### Security

- DDoS protection (gratis)
- WAF basic rules (gratis)
- Rate limiting (5 rules gratis)
- Bot management

### Konfigurasi Cache Rules

Untuk API backend, pastikan TIDAK di-cache:
```
# Page Rules (jika api.domain.com melalui Cloudflare)
api.domain.com/api/*
  - Cache Level: Bypass
  - Browser Cache TTL: Respect Existing Headers
```

---

## Bagian 5: Setup Lengkap (Step by Step)

### Skenario: Frontend di Cloudflare Pages, Backend di Fly.io, Database di Supabase

#### 1. Daftar Akun (Semua Gratis)

- [cloudflare.com](https://cloudflare.com) - Frontend + CDN + R2
- [fly.io](https://fly.io) - Backend
- [supabase.com](https://supabase.com) - Database
- [upstash.com](https://upstash.com) - Redis

#### 2. Setup Supabase

(Lihat panduan di [deploy-gratis.md](deploy-gratis.md#langkah-1-setup-database-di-supabase))

#### 3. Setup Upstash Redis

(Lihat panduan di [deploy-gratis.md](deploy-gratis.md#langkah-2-setup-redis-di-upstash))

#### 4. Deploy Backend ke Fly.io

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh
fly auth signup  # atau fly auth login

# Dari folder backend
cd backend

# Launch app
fly launch --name ruangkasir-api --region sin --no-deploy

# Set secrets
fly secrets set \
  DATABASE_URL="postgresql://postgres.xxx:password@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true" \
  JWT_SECRET="$(openssl rand -hex 32)" \
  JWT_EXPIRES_IN="7d" \
  REDIS_URL="rediss://default:token@host.upstash.io:6379" \
  APP_PORT="3000" \
  APP_ENV="production"

# Deploy
fly deploy

# Catat URL: https://ruangkasir-api.fly.dev
```

#### 5. Migrasi Database

```bash
# Dari folder backend, set DATABASE_URL lokal ke Supabase
export DATABASE_URL="postgresql://postgres.xxx:password@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"

npx prisma migrate deploy
npx ts-node prisma/seed.ts
```

#### 6. Deploy Frontend ke Cloudflare Pages

1. Push semua kode ke GitHub
2. Buka Cloudflare Dashboard > Pages > Create Project
3. Connect GitHub repository
4. Build settings:
   - Build command: `cd frontend && npm install && npm run build`
   - Build output directory: `frontend/out` (jika static export)
   - Root: `/`
5. Environment:
   ```
   NEXT_PUBLIC_API_URL=https://ruangkasir-api.fly.dev/api
   NEXT_PUBLIC_APP_NAME=RuangKasir
   NODE_VERSION=22
   ```
6. Deploy!

#### 7. Setup R2 untuk Upload

1. Buat bucket `ruangkasir-uploads`
2. Buat API token
3. Tambahkan secrets ke Fly.io:
   ```bash
   fly secrets set \
     R2_ACCOUNT_ID="xxx" \
     R2_ACCESS_KEY_ID="xxx" \
     R2_SECRET_ACCESS_KEY="xxx" \
     R2_BUCKET_NAME="ruangkasir-uploads"
   ```

#### 8. Custom Domain (Opsional)

```
kasir.tokosaya.com  -> CNAME -> xxx.pages.dev (Cloudflare Pages)
api.tokosaya.com    -> CNAME -> ruangkasir-api.fly.dev (Fly.io)
```

---

## Troubleshooting Cloudflare

### "Build failed" di Cloudflare Pages

```
# Pastikan Node.js version benar
NODE_VERSION=22

# Pastikan build command benar
cd frontend && npm install && npm run build
```

### CORS Error antara Pages dan Backend

Backend harus mengizinkan origin Cloudflare Pages:

```typescript
// backend/src/main.ts
app.enableCors({
  origin: [
    'https://ruangkasir.pages.dev',
    'https://kasir.domainanda.com',
    'http://localhost:3001',
  ],
  credentials: true,
});
```

### "429 Too Many Requests" dari R2

Tier gratis R2 sangat generous (1M PUT, 10M GET per bulan). Jika kena limit, kemungkinan ada bug di kode yang membuat request berlebihan.

### Next.js SSR tidak berfungsi di Cloudflare Pages

Gunakan `@cloudflare/next-on-pages` adapter (lihat Metode B di atas) atau gunakan static export sebagai alternatif paling stabil.

---

## Perbandingan: Cloudflare Pages vs Vercel

| Fitur | Cloudflare Pages | Vercel |
|-------|-----------------|--------|
| Bandwidth | Unlimited | 100GB/bulan |
| Build minutes | 500/bulan | 6000/bulan |
| SSR Support | Via adapter (beta) | Native |
| Edge Functions | Workers (V8) | Edge Runtime |
| Custom Domain | Gratis | Gratis |
| Analytics | Gratis (basic) | Gratis (basic) |
| Image Optimization | Tidak ada | Ada (gratis) |
| Preview Deployments | Ya | Ya |
| DDoS Protection | Ya (Cloudflare) | Ya (basic) |

**Rekomendasi**:
- Gunakan **Vercel** jika butuh SSR penuh dan kemudahan setup Next.js
- Gunakan **Cloudflare Pages** jika butuh unlimited bandwidth dan static export cukup

---

## Rangkuman Biaya

Semua komponen di atas **100% GRATIS**:

| Layanan | Biaya | Tier |
|---------|-------|------|
| Cloudflare Pages | $0 | Free (unlimited bandwidth) |
| Cloudflare R2 | $0 | Free (10GB) |
| Fly.io | $0 | Free (3 VMs, 256MB) |
| Supabase | $0 | Free (500MB, 2 projects) |
| Upstash | $0 | Free (10K cmd/hari) |
| **TOTAL** | **$0** | |

Cukup untuk menjalankan bisnis UMKM dengan < 100 transaksi per hari tanpa mengeluarkan biaya hosting sama sekali.
