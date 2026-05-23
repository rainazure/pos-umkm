# Opsi Database untuk RuangKasir

Panduan lengkap perbandingan database yang bisa digunakan dengan RuangKasir, termasuk kelebihan, kekurangan, dan instruksi setup.

---

## Ringkasan Kompatibilitas

| Database | Kompatibilitas | Effort Migrasi | Rekomendasi |
|----------|---------------|----------------|-------------|
| PostgreSQL (lokal) | 100% | Tidak perlu | Development & VPS |
| Supabase | 100% | Tidak perlu | Produksi (gratis) |
| Neon | 100% | Tidak perlu | Serverless |
| Railway PostgreSQL | 100% | Tidak perlu | Quick deploy |
| CockroachDB | ~95% | Minimal | Distributed |
| MySQL 8+ | ~70% | Sedang | Jika sudah punya MySQL |
| MariaDB 10.5+ | ~70% | Sedang | Alternatif MySQL |
| PocketBase | 0% | Total rewrite | TIDAK DIDUKUNG |
| MongoDB | 0% | Total rewrite | TIDAK DIDUKUNG |
| SQLite | ~60% | Besar | TIDAK DIREKOMENDASIKAN |

---

## 1. PostgreSQL (Lokal / Self-Hosted)

### Status: DIDUKUNG PENUH (Default)

PostgreSQL adalah database utama RuangKasir. Schema Prisma dirancang khusus untuk PostgreSQL.

### Kelebihan
- Performa terbaik untuk workload transaksional
- Fitur lengkap: UUID, Enum, JSON, Full-text search
- Gratis dan open source
- Mature & battle-tested
- Ekosistem tools terluas

### Kekurangan
- Perlu manage sendiri (jika self-hosted)
- Backup & monitoring manual
- Butuh RAM 256MB+ (overhead)

### Setup

#### Ubuntu/Debian
```bash
# Install
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Buat database
sudo -u postgres psql
CREATE DATABASE ruangkasir;
CREATE USER ruangkasir WITH PASSWORD 'password-kuat-anda';
GRANT ALL PRIVILEGES ON DATABASE ruangkasir TO ruangkasir;
ALTER USER ruangkasir CREATEDB;
\q
```

#### macOS (Homebrew)
```bash
brew install postgresql@16
brew services start postgresql@16
createdb ruangkasir
```

#### Docker
```bash
docker run -d \
  --name ruangkasir-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ruangkasir \
  -p 5432:5432 \
  -v pgdata:/var/lib/postgresql/data \
  postgres:16-alpine
```

#### Connection String
```env
DATABASE_URL=postgresql://ruangkasir:password-kuat-anda@localhost:5432/ruangkasir?schema=public
```

---

## 2. Supabase (Managed PostgreSQL Cloud)

### Status: DIDUKUNG PENUH (Rekomendasi untuk Produksi Gratis)

Supabase menyediakan PostgreSQL hosted dengan dashboard web, auto-backup, dan connection pooling.

### Kelebihan
- PostgreSQL 15 penuh (100% kompatibel)
- Tier gratis: 500MB storage, 2 project
- Auto backup harian
- Dashboard visual untuk kelola database
- Connection pooling via PgBouncer bawaan
- Realtime subscriptions (bonus)
- Auth bawaan (bisa digunakan di masa depan)

### Kekurangan
- Gratis terbatas 500MB dan 2 project
- Project di-pause setelah 1 minggu tidak aktif (tier gratis)
- Latency lebih tinggi dari lokal (~50-100ms dari Indonesia ke Singapore)

### Setup

1. Daftar di [supabase.com](https://supabase.com)
2. Buat **New Project**:
   - Organization: Personal (atau buat baru)
   - Name: `ruangkasir`
   - Database Password: **(CATAT INI!)**
   - Region: **Southeast Asia (Singapore)** - paling dekat ke Indonesia
3. Tunggu ~2 menit sampai project ready
4. Buka **Settings** > **Database**
5. Scroll ke **Connection string**:
   - Pilih tab **URI**
   - Ganti `[YOUR-PASSWORD]` dengan password yang dibuat tadi

#### Connection String (2 opsi)

**Direct connection** (untuk migrasi/seed):
```env
DATABASE_URL=postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
```

**Pooler/Transaction mode** (untuk aplikasi production):
```env
DATABASE_URL=postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

> **Tips**: Gunakan port `6543` (pooler) untuk production. Gunakan port `5432` (direct) untuk `prisma migrate`.

#### Prisma dengan Supabase

Untuk dual connection (migrasi vs runtime), edit `backend/prisma/schema.prisma`:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")  // Untuk migrasi
}
```

Di `.env`:
```env
DATABASE_URL=postgresql://postgres.xxx:pass@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres.xxx:pass@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
```

---

## 3. Neon (Serverless PostgreSQL)

### Status: DIDUKUNG PENUH

Neon adalah PostgreSQL serverless dengan fitur branching dan auto-suspend.

### Kelebihan
- PostgreSQL 16 penuh (100% kompatibel)
- Auto-suspend saat idle (hemat resource)
- Database branching (mirip git branch untuk database)
- Tier gratis: 512MB, 1 project
- Cold start sangat cepat (~500ms)
- Connection pooling bawaan

### Kekurangan
- Gratis terbatas 512MB
- Auto-suspend bisa menyebabkan cold start
- Latency agak tinggi dari Indonesia (server di US/EU, belum ada Singapore)

### Setup

1. Daftar di [neon.tech](https://neon.tech)
2. **Create Project**:
   - Name: `ruangkasir`
   - Region: pilih yang paling dekat (US East atau EU)
3. Salin connection string dari dashboard

#### Connection String
```env
DATABASE_URL=postgresql://[USER]:[PASSWORD]@[ENDPOINT].neon.tech/neondb?sslmode=require
```

#### Tips untuk Neon
- Tambahkan `?sslmode=require` di akhir URL
- Gunakan `connect_timeout=15` untuk handle cold start:
  ```env
  DATABASE_URL=postgresql://user:pass@host.neon.tech/neondb?sslmode=require&connect_timeout=15
  ```

---

## 4. Railway PostgreSQL

### Status: DIDUKUNG PENUH

Railway menyediakan PostgreSQL sebagai addon service yang bisa ditambahkan ke project.

### Kelebihan
- Setup sangat mudah (1 klik)
- Otomatis terhubung jika backend juga di Railway
- Monitoring bawaan
- Auto-backup
- Tidak ada cold start

### Kekurangan
- Tier gratis berbagi credit dengan compute ($5/bulan total)
- Jika credit habis, service stop
- Storage terhitung dari total credit

### Setup

1. Buka [railway.app](https://railway.app)
2. Buat project atau buka project yang sudah ada
3. Klik **+ Add Service** > **Database** > **PostgreSQL**
4. Klik service PostgreSQL > tab **Variables**
5. Salin `DATABASE_URL`

#### Connection String
```env
DATABASE_URL=postgresql://postgres:[AUTO-GENERATED]@[HOST].railway.internal:5432/railway
```

> Jika backend juga di Railway, gunakan internal URL (`.railway.internal`). Jika backend di tempat lain, gunakan public URL yang disediakan Railway.

---

## 5. MySQL / MariaDB

### Status: PERLU MIGRASI (Eksperimental)

MySQL/MariaDB **BISA** digunakan tapi memerlukan modifikasi pada Prisma schema.

### Yang Perlu Diubah

#### 1. Ubah provider di schema.prisma

```prisma
datasource db {
  provider = "mysql"  // Ganti dari "postgresql"
  url      = env("DATABASE_URL")
}
```

#### 2. Ubah tipe data yang PostgreSQL-specific

```prisma
// SEBELUM (PostgreSQL)
model Product {
  cost_price Decimal @db.Decimal(15, 2)
  description String? @db.Text
}

// SESUDAH (MySQL)
model Product {
  cost_price Decimal @db.Decimal(15, 2)  // Sama
  description String? @db.LongText       // Ganti @db.Text -> @db.LongText
}
```

#### 3. Handle UUID

MySQL tidak punya tipe UUID native. Prisma akan menggunakan VARCHAR(36) otomatis, tapi ini lebih lambat dari UUID native PostgreSQL.

#### 4. Handle Enum

MySQL mendukung ENUM, tapi implementasinya berbeda. Prisma akan otomatis meng-handle ini, tapi ada edge case.

#### 5. Jalankan Ulang Migrasi

```bash
cd backend

# Hapus folder migrations lama
rm -rf prisma/migrations

# Generate migrasi baru untuk MySQL
npx prisma migrate dev --name init-mysql
```

### Connection String MySQL

```env
DATABASE_URL=mysql://root:password@localhost:3306/ruangkasir
```

### Connection String MariaDB

```env
DATABASE_URL=mysql://root:password@localhost:3306/ruangkasir
```

> Prisma memperlakukan MariaDB sama dengan MySQL.

### Keterbatasan MySQL vs PostgreSQL

| Fitur | PostgreSQL | MySQL |
|-------|-----------|-------|
| UUID native | Ya | Tidak (pakai VARCHAR) |
| Enum alterability | Mudah | Sulit (ALTER TABLE) |
| Partial indexes | Ya | Tidak |
| JSON operators | Powerful | Basic |
| Full-text search | Bahasa-aware | Basic |
| UPSERT | Native | ON DUPLICATE KEY |
| Array columns | Ya | Tidak |

### Platform MySQL Gratis

- **PlanetScale** (MySQL-compatible, serverless) - DEPRECATED free tier
- **TiDB Serverless** (MySQL-compatible) - 5GB gratis
- **Aiven** - Free trial

---

## 6. PocketBase

### Status: TIDAK DIDUKUNG

PocketBase **TIDAK BISA** digunakan dengan RuangKasir karena perbedaan arsitektur fundamental.

### Mengapa Tidak Kompatibel?

| Aspek | RuangKasir | PocketBase |
|-------|-----------|------------|
| Database engine | PostgreSQL | SQLite (embedded) |
| ORM | Prisma | Tidak ada (API sendiri) |
| Backend framework | NestJS | Built-in (Go) |
| Query language | SQL via Prisma | PocketBase filter syntax |
| Schema | 30+ tabel dengan relasi kompleks | Collections (flat) |
| Multi-tenancy | tenant_id di setiap tabel | Tidak ada native |
| Custom logic | Full NestJS controllers | JavaScript hooks (terbatas) |
| Queue system | Bull + Redis | Tidak ada |

### Untuk Menggunakan PocketBase, Perlu:
1. **Rewrite total backend** (bukan migrasi)
2. Desain ulang schema untuk PocketBase collections
3. Implementasi multi-tenancy manual
4. Hilangkan fitur yang bergantung pada PostgreSQL
5. Hilangkan Bull queue (WhatsApp, payment webhook)
6. Estimasi: **3-6 bulan kerja** untuk 1 developer

### Alternatif Jika Ingin Kesederhanaan PocketBase
- Gunakan **Supabase** - punya API otomatis mirip PocketBase tapi dengan PostgreSQL
- Gunakan **Neon** + Prisma - serverless PostgreSQL, mudah setup

---

## 7. CockroachDB

### Status: HAMPIR PENUH DIDUKUNG (~95%)

CockroachDB adalah distributed SQL yang kompatibel dengan PostgreSQL wire protocol.

### Kelebihan
- Distributed & auto-sharding
- High availability tanpa konfigurasi
- Kompatibel dengan PostgreSQL (sebagian besar)
- Tier gratis: 10GB, 50M request units

### Kekurangan
- Tidak 100% kompatibel PostgreSQL (beberapa fitur hilang)
- Latency lebih tinggi untuk single-row queries
- Prisma support masih "Preview"

### Setup

```prisma
datasource db {
  provider = "cockroachdb"
  url      = env("DATABASE_URL")
}
```

```env
DATABASE_URL=postgresql://user:pass@free-tier.cockroachlabs.cloud:26257/ruangkasir?sslmode=verify-full
```

---

## Rekomendasi Berdasarkan Skenario

### Saya baru mulai, mau coba-coba (Development)
**PostgreSQL via Docker**
```bash
docker compose up postgres -d
```

### Saya mau deploy gratis untuk bisnis kecil
**Supabase Free Tier**
- 500MB cukup untuk ~10.000 transaksi
- Auto backup
- Dashboard visual

### Saya punya VPS sendiri
**PostgreSQL lokal di VPS**
- Performa terbaik
- Full control
- Backup manual (cron + pg_dump)

### Saya butuh database yang auto-scale
**Neon Serverless**
- Auto suspend saat idle
- Scale up saat traffic tinggi
- Bayar per penggunaan

### Saya sudah punya MySQL dan tidak mau pindah
**MySQL 8+ dengan migrasi schema**
- Perlu effort 2-3 hari
- Beberapa fitur mungkin tidak optimal
- Lihat bagian MySQL di atas

---

## Migrasi Antar Database

### Dari PostgreSQL lokal ke Supabase

```bash
# Export dari lokal
pg_dump -h localhost -U postgres ruangkasir > backup.sql

# Import ke Supabase (gunakan connection string Supabase)
psql "postgresql://postgres.xxx:pass@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres" < backup.sql
```

### Dari Supabase ke PostgreSQL lokal

```bash
# Export dari Supabase
pg_dump "postgresql://postgres.xxx:pass@host:5432/postgres" > backup.sql

# Import ke lokal
psql -h localhost -U postgres ruangkasir < backup.sql
```

### Backup Berkala (Cron Job)

```bash
# Tambahkan ke crontab -e
# Backup setiap hari jam 2 pagi
0 2 * * * pg_dump "postgresql://user:pass@host:5432/ruangkasir" | gzip > /backup/ruangkasir-$(date +\%Y\%m\%d).sql.gz
```

---

## FAQ Database

### Q: Berapa besar database untuk 1000 transaksi/hari?
**A**: Estimasi ~50MB/bulan. Tier gratis Supabase (500MB) cukup untuk ~10 bulan.

### Q: Apakah perlu connection pooling?
**A**: Ya, terutama jika deploy di serverless (Cloudflare Workers, Cloudflare Pages). Supabase sudah include PgBouncer. Untuk PostgreSQL lokal, install PgBouncer terpisah jika concurrent connections > 20.

### Q: Bagaimana handle migrasi schema di production?
**A**: Gunakan `npx prisma migrate deploy` (bukan `migrate dev`). Ini hanya menjalankan migrasi yang belum dijalankan tanpa dialog interaktif.

### Q: Apakah bisa ganti database nanti?
**A**: Ya, selama tetap di PostgreSQL (antar provider). Migrasi dari PostgreSQL ke MySQL memerlukan effort signifikan.
