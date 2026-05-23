# Deploy RuangKasir 100% Gratis

Panduan lengkap untuk men-deploy RuangKasir tanpa biaya menggunakan platform cloud dengan tier gratis.

---

## Arsitektur Deploy Gratis

```
+-------------------+     +--------------------+     +------------------+
|  Cloudflare Pages |     |  Railway / Render  |     |  Supabase        |
|  (Frontend)       |---->|  (Backend API)     |---->|  (PostgreSQL)    |
|  Next.js Static   |     |  NestJS            |     |  Free Tier       |
|  Unlimited BW     |     |  Free: 500 jam/bln |     |  Free: 500MB     |
+-------------------+     +--------------------+     +------------------+
                                    |
                          +--------------------+
                          |  Upstash           |
                          |  (Redis)           |
                          |  Free: 10K cmd/hari|
                          +--------------------+
```

---

## Daftar Platform & Batasan Tier Gratis

| Komponen | Platform | Tier Gratis | Batasan |
|----------|----------|-------------|---------|
| Frontend | Cloudflare Pages | Gratis selamanya | Unlimited bandwidth, 500 build/bulan |
| Backend | Railway | Starter | $5 credit/bulan (~500 jam) |
| Backend (alt) | Render | Free | 750 jam/bulan, sleep setelah 15 menit idle |
| Backend (alt) | Fly.io | Free | 3 shared VMs, 256MB RAM |
| Database | Supabase | Free | 500MB storage, 2 project |
| Database (alt) | Neon | Free | 512MB storage, auto-suspend |
| Redis | Upstash | Free | 10.000 command/hari, 256MB |
| Storage | Cloudflare R2 | Free | 10GB, 1M request Class A/bulan |

---

## Opsi 1: Cloudflare Pages + Railway + Supabase (REKOMENDASI)

Kombinasi terbaik untuk performa dan kemudahan setup.

### Langkah 1: Setup Database di Supabase

1. Buka [supabase.com](https://supabase.com) dan daftar/login
2. Klik **New Project**
3. Isi:
   - Organization: pilih atau buat baru
   - Project name: `ruangkasir`
   - Database password: (catat password ini!)
   - Region: Southeast Asia (Singapore)
4. Tunggu project selesai dibuat (~2 menit)
5. Buka **Settings** > **Database**
6. Scroll ke **Connection string** > pilih **URI**
7. Salin connection string, ganti `[YOUR-PASSWORD]` dengan password tadi

Contoh:
```
postgresql://postgres.abcdefgh:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

> **Penting**: Gunakan port `6543` (pooler/pgbouncer) untuk koneksi dari serverless environment.

### Langkah 2: Setup Redis di Upstash

1. Buka [upstash.com](https://upstash.com) dan daftar/login
2. Klik **Create Database**
3. Isi:
   - Name: `ruangkasir-redis`
   - Region: Singapore (ap-southeast-1)
   - Type: Regional
4. Salin **UPSTASH_REDIS_REST_URL** dan **UPSTASH_REDIS_REST_TOKEN**
5. Atau salin Redis URL format: `rediss://default:[TOKEN]@[HOST]:6379`

### Langkah 3: Deploy Backend ke Railway

1. Push kode ke GitHub (jika belum)
2. Buka [railway.app](https://railway.app) dan login dengan GitHub
3. Klik **New Project** > **Deploy from GitHub Repo**
4. Pilih repository `pos-umkm`
5. Railway akan mendeteksi Dockerfile. Konfigurasi:
   - **Root Directory**: `backend`
   - **Start Command**: `node dist/main.js`
6. Tambahkan **Environment Variables**:

```env
DATABASE_URL=postgresql://postgres.xxx:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
JWT_SECRET=[generate random 64 karakter]
JWT_EXPIRES_IN=7d
REDIS_URL=rediss://default:[TOKEN]@[HOST].upstash.io:6379
APP_PORT=3000
APP_ENV=production
KIRIM_API_KEY=[opsional]
KIRIM_API_URL=https://kirim.ruangide.org
MIDTRANS_SERVER_KEY=[opsional]
MIDTRANS_CLIENT_KEY=[opsional]
MIDTRANS_IS_PRODUCTION=false
```

7. Klik **Deploy**
8. Setelah deploy berhasil, catat URL yang diberikan Railway (misal: `https://ruangkasir-api-production.up.railway.app`)

#### Migrasi Database

Setelah backend terdeploy, jalankan migrasi:

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link project
railway link

# Jalankan migrasi
railway run npx prisma migrate deploy

# Seed data awal
railway run npx ts-node prisma/seed.ts
```

Atau via Railway dashboard > service > shell:
```bash
npx prisma migrate deploy
npx ts-node prisma/seed.ts
```

### Langkah 4: Deploy Frontend ke Cloudflare Pages

1. Push kode ke GitHub (jika belum)
2. Buka [dash.cloudflare.com](https://dash.cloudflare.com) > **Pages**
3. Klik **Create a project** > **Connect to Git**
4. Pilih repository `pos-umkm`
5. Konfigurasi build:
   - **Build command**: `cd frontend && npm install && npm run build`
   - **Build output directory**: `frontend/out`
   - **Root directory**: `/`
6. Tambahkan **Environment Variables**:

```env
NEXT_PUBLIC_API_URL=https://ruangkasir-api-production.up.railway.app/api
NEXT_PUBLIC_APP_NAME=RuangKasir
NODE_VERSION=22
```

7. Klik **Save and Deploy**
8. Setelah berhasil, akses domain yang diberikan Cloudflare Pages (misal: `ruangkasir.pages.dev`)

> **Catatan**: Cloudflare Pages mendukung Next.js static export dengan unlimited bandwidth. Untuk SSR penuh, gunakan `@cloudflare/next-on-pages`.

### Langkah 5: Konfigurasi Domain (Opsional)

Jika punya domain sendiri:

**Cloudflare Pages (Frontend)**:
1. Buka Pages project > Custom Domains
2. Tambahkan domain: `kasir.domainanda.com`
3. Cloudflare otomatis mengatur DNS dan SSL

**Railway (Backend)**:
1. Buka Service Settings > Networking > Custom Domain
2. Tambahkan domain: `api.domainanda.com`
3. Arahkan DNS sesuai instruksi Railway

---

## Opsi 2: Cloudflare Pages + Render + Neon

Alternatif dengan unlimited bandwidth untuk frontend.

### Frontend di Cloudflare Pages

1. Buka [dash.cloudflare.com](https://dash.cloudflare.com) > **Pages**
2. Klik **Create a project** > **Connect to Git**
3. Pilih repository
4. Konfigurasi build:
   - **Build command**: `cd frontend && npm install && npm run build`
   - **Build output directory**: `frontend/.next`
   - **Root directory (advanced)**: `/`
5. Environment Variables:
   ```
   NEXT_PUBLIC_API_URL=https://ruangkasir-api.onrender.com/api
   NODE_VERSION=22
   ```
6. Deploy

> **Catatan**: Cloudflare Pages mendukung Next.js static export. Untuk SSR penuh, gunakan `@cloudflare/next-on-pages`.

### Backend di Render

1. Buka [render.com](https://render.com) dan login
2. **New** > **Web Service**
3. Connect repository
4. Konfigurasi:
   - **Root Directory**: `backend`
   - **Runtime**: Docker (gunakan Dockerfile)
   - **Instance Type**: Free
5. Environment Variables: (sama seperti Railway di atas)
6. Deploy

> **Peringatan**: Tier gratis Render akan sleep setelah 15 menit idle. Request pertama setelah sleep butuh ~30 detik (cold start). Untuk mengatasi ini, gunakan [cron-job.org](https://cron-job.org) untuk ping setiap 14 menit.

### Database di Neon

1. Buka [neon.tech](https://neon.tech) dan daftar
2. Create Project:
   - Name: `ruangkasir`
   - Region: Singapore
3. Salin connection string
4. Format: `postgresql://[USER]:[PASSWORD]@[HOST].neon.tech/neondb?sslmode=require`

---

## Opsi 3: Fly.io (Backend + Frontend dalam satu platform)

Fly.io memberikan 3 shared VMs gratis.

### Setup Fly.io

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Deploy Backend
cd backend
fly launch --name ruangkasir-api
# Pilih region: Singapore (sin)
# Pilih: No untuk PostgreSQL (kita pakai Supabase)

# Set secrets
fly secrets set \
  DATABASE_URL="postgresql://..." \
  JWT_SECRET="..." \
  JWT_EXPIRES_IN="7d" \
  REDIS_URL="rediss://..." \
  APP_PORT="3000" \
  APP_ENV="production"

# Deploy
fly deploy

# Deploy Frontend
cd ../frontend
fly launch --name ruangkasir-web
fly deploy
```

### fly.toml untuk Backend

```toml
app = "ruangkasir-api"
primary_region = "sin"

[build]
  dockerfile = "Dockerfile"

[http_service]
  internal_port = 3000
  force_https = true
  auto_stop_machines = true
  auto_start_machines = true
  min_machines_running = 0

[env]
  APP_ENV = "production"
  APP_PORT = "3000"
```

---

## Tips Menghemat Penggunaan Tier Gratis

### Railway (500 jam/bulan = ~20 hari penuh)
- Aktifkan **sleep on idle** untuk hemat jam
- Gunakan hanya saat demo/testing
- Untuk produksi 24/7, perlu upgrade ($5/bulan)

### Render (Sleep setelah 15 menit idle)
- Gunakan health check ping setiap 14 menit
- Cocok untuk low-traffic (< 100 user/hari)

### Supabase (500MB storage)
- Cukup untuk ~10.000 transaksi + 500 produk
- Bersihkan audit_logs secara berkala
- Kompres gambar sebelum upload

### Upstash Redis (10.000 command/hari)
- Cukup untuk ~100-200 transaksi/hari
- Kurangi caching yang tidak perlu
- Gunakan Bull queue hanya untuk WhatsApp

---

## Perbandingan Biaya

### Skenario: UMKM Kecil (< 50 transaksi/hari)

| Platform | Biaya | Catatan |
|----------|-------|---------|
| Cloudflare Pages + Railway + Supabase | Rp 0 | Cukup untuk 6 bulan pertama |
| Cloudflare Pages + Render + Neon | Rp 0 | Cold start 30 detik |
| Fly.io + Supabase | Rp 0 | Auto sleep hemat resource |

### Skenario: UMKM Menengah (50-500 transaksi/hari)

| Platform | Biaya/bulan | Catatan |
|----------|-------------|---------|
| Railway Pro + Supabase Pro | ~$10 (~Rp 155.000) | No sleep, reliable |
| DigitalOcean Droplet | $6 (~Rp 93.000) | VPS + Docker, full control |
| Fly.io Paid | ~$5 (~Rp 77.000) | Auto-scaling |

---

## Checklist Sebelum Go-Live

- [ ] Ganti JWT_SECRET dengan random string yang kuat
- [ ] Set APP_ENV=production
- [ ] Konfigurasi custom domain + SSL
- [ ] Test semua endpoint API
- [ ] Jalankan database seed untuk data demo
- [ ] Setup monitoring (Upstash punya dashboard Redis)
- [ ] Backup database (Supabase punya auto-backup)
- [ ] Test pembayaran QRIS di sandbox Midtrans
- [ ] Test kirim WhatsApp dari kirim.ruangide.org

---

## FAQ

### Q: Apakah tier gratis cukup untuk bisnis sebenarnya?
**A**: Ya, untuk UMKM kecil (1-3 kasir, < 100 transaksi/hari). Untuk traffic lebih tinggi, pertimbangkan upgrade ke paid tier (~Rp 100-200rb/bulan).

### Q: Bagaimana jika Railway habis credit?
**A**: Backend akan sleep. Data tetap aman di Supabase. Tambah credit $5 atau pindah ke Render/Fly.io.

### Q: Apakah data aman di tier gratis?
**A**: Ya. Supabase memiliki backup otomatis. Tapi disarankan export data manual secara berkala untuk jaga-jaga.

### Q: Bisa pindah platform nanti?
**A**: Ya. Karena menggunakan Docker dan standard PostgreSQL, migrasi antar platform sangat mudah. Cukup pindahkan Docker image dan database dump.

### Q: Bagaimana jika ingin hosting di VPS dengan panel?
**A**: Lihat [docs/deploy-vps-panel.md](deploy-vps-panel.md) untuk panduan deploy di CloudPanel, aaPanel, unmanaged VPS, dan cPanel.
