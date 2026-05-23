#!/usr/bin/env bash
#
# RuangKasir - Wizard Instalasi Interaktif
# Panduan otomatis untuk setup dan deploy RuangKasir
#

set -e

# ============================================================
# WARNA & UTILITAS
# ============================================================

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color
BOLD='\033[1m'

cetak_banner() {
    echo -e "${BLUE}"
    echo '  ____                          _  __          _      '
    echo ' |  _ \ _   _  __ _ _ __   __ _| |/ /__ _ ___ (_)_ __ '
    echo ' | |_) | | | |/ _` | `_ \ / _` | `  // _` / __|| | `__|'
    echo ' |  _ <| |_| | (_| | | | | (_| | . \ (_| \__ \| | |   '
    echo ' |_| \_\\__,_|\__,_|_| |_|\__, |_|\_\__,_|___/|_|_|   '
    echo '                          |___/                        '
    echo -e "${NC}"
    echo -e "${WHITE}${BOLD}  Wizard Instalasi - Sistem POS untuk UMKM Indonesia${NC}"
    echo -e "${CYAN}  =================================================${NC}"
    echo ""
}

info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

sukses() {
    echo -e "${GREEN}[OK]${NC} $1"
}

peringatan() {
    echo -e "${YELLOW}[PERINGATAN]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

tanya() {
    echo -e "${PURPLE}[?]${NC} $1"
}

garis() {
    echo -e "${CYAN}---------------------------------------------------${NC}"
}

# ============================================================
# DETEKSI SISTEM
# ============================================================

deteksi_sistem() {
    info "Mendeteksi sistem operasi..."

    OS="unknown"
    DISTRO=""

    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        OS="linux"
        if [ -f /etc/os-release ]; then
            . /etc/os-release
            DISTRO=$ID
        fi
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        OS="macos"
    elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
        OS="windows"
    fi

    sukses "Sistem operasi: ${OS} ${DISTRO}"

    # Deteksi tools
    HAS_DOCKER=false
    HAS_NODE=false
    HAS_NPM=false
    HAS_GIT=false
    HAS_PSQL=false
    HAS_REDIS=false

    command -v docker &>/dev/null && HAS_DOCKER=true
    command -v node &>/dev/null && HAS_NODE=true
    command -v npm &>/dev/null && HAS_NPM=true
    command -v git &>/dev/null && HAS_GIT=true
    command -v psql &>/dev/null && HAS_PSQL=true
    command -v redis-cli &>/dev/null && HAS_REDIS=true

    echo ""
    info "Tools yang terdeteksi:"
    [[ "$HAS_DOCKER" == true ]] && sukses "  Docker: $(docker --version 2>/dev/null | head -1)" || peringatan "  Docker: tidak ditemukan"
    [[ "$HAS_NODE" == true ]] && sukses "  Node.js: $(node --version)" || peringatan "  Node.js: tidak ditemukan"
    [[ "$HAS_NPM" == true ]] && sukses "  npm: $(npm --version)" || peringatan "  npm: tidak ditemukan"
    [[ "$HAS_GIT" == true ]] && sukses "  Git: $(git --version)" || peringatan "  Git: tidak ditemukan"
    [[ "$HAS_PSQL" == true ]] && sukses "  PostgreSQL client: tersedia" || peringatan "  PostgreSQL client: tidak ditemukan"
    [[ "$HAS_REDIS" == true ]] && sukses "  Redis: tersedia" || peringatan "  Redis: tidak ditemukan"
    echo ""
}

# ============================================================
# PILIH DATABASE
# ============================================================

pilih_database() {
    garis
    echo -e "${WHITE}${BOLD}LANGKAH 1: Pilih Database${NC}"
    garis
    echo ""
    echo -e "  ${GREEN}1)${NC} PostgreSQL Lokal (install di mesin ini)"
    echo -e "  ${GREEN}2)${NC} Supabase (PostgreSQL cloud gratis - REKOMENDASI)"
    echo -e "  ${GREEN}3)${NC} Neon (PostgreSQL serverless gratis)"
    echo -e "  ${GREEN}4)${NC} Railway PostgreSQL (managed, ada tier gratis)"
    echo -e "  ${YELLOW}5)${NC} MySQL / MariaDB (perlu migrasi schema - EKSPERIMENTAL)"
    echo -e "  ${RED}6)${NC} PocketBase (TIDAK DIDUKUNG - hanya informasi)"
    echo ""

    while true; do
        tanya "Pilih database [1-6]: "
        read -r DB_PILIHAN
        case $DB_PILIHAN in
            1) DB_TIPE="postgresql_lokal"; break;;
            2) DB_TIPE="supabase"; break;;
            3) DB_TIPE="neon"; break;;
            4) DB_TIPE="railway"; break;;
            5) DB_TIPE="mysql"; break;;
            6) DB_TIPE="pocketbase"; break;;
            *) error "Pilihan tidak valid. Masukkan angka 1-6.";;
        esac
    done

    echo ""

    case $DB_TIPE in
        "postgresql_lokal")
            sukses "Dipilih: PostgreSQL Lokal"
            info "PostgreSQL akan diinstall/digunakan di mesin ini."
            echo ""
            tanya "Masukkan nama database [ruangkasir]: "
            read -r DB_NAMA
            DB_NAMA=${DB_NAMA:-ruangkasir}

            tanya "Masukkan username database [postgres]: "
            read -r DB_USER
            DB_USER=${DB_USER:-postgres}

            tanya "Masukkan password database [postgres]: "
            read -rs DB_PASS
            DB_PASS=${DB_PASS:-postgres}
            echo ""

            tanya "Masukkan host database [localhost]: "
            read -r DB_HOST
            DB_HOST=${DB_HOST:-localhost}

            tanya "Masukkan port database [5432]: "
            read -r DB_PORT
            DB_PORT=${DB_PORT:-5432}

            DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAMA}?schema=public"
            ;;

        "supabase")
            sukses "Dipilih: Supabase (PostgreSQL Cloud)"
            echo ""
            info "Langkah-langkah:"
            echo "  1. Buka https://supabase.com dan buat akun (gratis)"
            echo "  2. Buat project baru"
            echo "  3. Buka Settings > Database > Connection string > URI"
            echo "  4. Salin connection string"
            echo ""
            tanya "Masukkan Supabase DATABASE_URL (atau tekan Enter untuk skip): "
            read -r DATABASE_URL
            if [ -z "$DATABASE_URL" ]; then
                DATABASE_URL="postgresql://postgres.[YOUR-PROJECT-ID]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
                peringatan "Menggunakan placeholder. Edit .env nanti dengan connection string asli."
            fi
            ;;

        "neon")
            sukses "Dipilih: Neon (PostgreSQL Serverless)"
            echo ""
            info "Langkah-langkah:"
            echo "  1. Buka https://neon.tech dan buat akun (gratis)"
            echo "  2. Buat project baru"
            echo "  3. Salin connection string dari dashboard"
            echo ""
            tanya "Masukkan Neon DATABASE_URL (atau tekan Enter untuk skip): "
            read -r DATABASE_URL
            if [ -z "$DATABASE_URL" ]; then
                DATABASE_URL="postgresql://[USER]:[PASSWORD]@[HOST].neon.tech/neondb?sslmode=require"
                peringatan "Menggunakan placeholder. Edit .env nanti dengan connection string asli."
            fi
            ;;

        "railway")
            sukses "Dipilih: Railway PostgreSQL"
            echo ""
            info "Langkah-langkah:"
            echo "  1. Buka https://railway.app dan buat akun"
            echo "  2. Buat project baru > Add Service > Database > PostgreSQL"
            echo "  3. Klik service PostgreSQL > Variables > DATABASE_URL"
            echo ""
            tanya "Masukkan Railway DATABASE_URL (atau tekan Enter untuk skip): "
            read -r DATABASE_URL
            if [ -z "$DATABASE_URL" ]; then
                DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST].railway.internal:5432/railway"
                peringatan "Menggunakan placeholder. Edit .env nanti dengan connection string asli."
            fi
            ;;

        "mysql")
            peringatan "MySQL/MariaDB TIDAK didukung secara native oleh schema Prisma saat ini."
            echo ""
            info "Schema Prisma menggunakan fitur khusus PostgreSQL:"
            echo "  - UUID native"
            echo "  - Enum types"
            echo "  - Decimal precision"
            echo ""
            info "Untuk menggunakan MySQL, Anda perlu:"
            echo "  1. Ubah provider di schema.prisma dari 'postgresql' ke 'mysql'"
            echo "  2. Ganti @db.Text dengan @db.LongText"
            echo "  3. Ganti @db.Decimal(15,2) dengan @db.Decimal(15,2)"
            echo "  4. Sesuaikan enum handling"
            echo "  5. Jalankan ulang prisma migrate"
            echo ""
            tanya "Lanjutkan dengan MySQL? (y/n): "
            read -r LANJUT_MYSQL
            if [[ "$LANJUT_MYSQL" != "y" ]]; then
                info "Kembali ke pilihan database..."
                pilih_database
                return
            fi

            tanya "Masukkan MySQL connection string: "
            read -r DATABASE_URL
            if [ -z "$DATABASE_URL" ]; then
                DATABASE_URL="mysql://root:password@localhost:3306/ruangkasir"
            fi
            ;;

        "pocketbase")
            error "PocketBase TIDAK DIDUKUNG oleh RuangKasir."
            echo ""
            info "Alasan:"
            echo "  - PocketBase menggunakan SQLite, bukan PostgreSQL"
            echo "  - Arsitektur all-in-one (backend + database dalam 1 binary)"
            echo "  - Tidak kompatibel dengan Prisma ORM"
            echo "  - Tidak mendukung schema kompleks (30+ tabel dengan relasi)"
            echo "  - Tidak ada multi-tenancy bawaan"
            echo ""
            info "Alternatif yang direkomendasikan:"
            echo "  - Supabase (PostgreSQL gratis, fitur mirip tapi lebih powerful)"
            echo "  - Neon (PostgreSQL serverless gratis)"
            echo ""
            tanya "Pilih alternatif lain? (y/n): "
            read -r PILIH_LAGI
            if [[ "$PILIH_LAGI" == "y" ]]; then
                pilih_database
                return
            else
                error "Tidak bisa melanjutkan tanpa database yang kompatibel."
                exit 1
            fi
            ;;
    esac

    sukses "Database URL dikonfigurasi."
    echo ""
}

# ============================================================
# PILIH TARGET DEPLOYMENT
# ============================================================

pilih_deployment() {
    garis
    echo -e "${WHITE}${BOLD}LANGKAH 2: Pilih Target Deployment${NC}"
    garis
    echo ""
    echo -e "  ${GREEN}1)${NC} Docker Compose (lokal/VPS) - PALING MUDAH"
    echo -e "  ${GREEN}2)${NC} VPS Manual (tanpa Docker, pakai PM2)"
    echo -e "  ${GREEN}3)${NC} Cloudflare Pages (frontend) + Railway (backend) - GRATIS"
    echo -e "  ${GREEN}4)${NC} Cloudflare Pages (frontend) + Fly.io (backend) - GRATIS"
    echo -e "  ${GREEN}5)${NC} Development Lokal (untuk pengembangan)"
    echo ""

    while true; do
        tanya "Pilih target deployment [1-5]: "
        read -r DEPLOY_PILIHAN
        case $DEPLOY_PILIHAN in
            1) DEPLOY_TIPE="docker"; break;;
            2) DEPLOY_TIPE="vps_manual"; break;;
            3) DEPLOY_TIPE="cloudflare_railway"; break;;
            4) DEPLOY_TIPE="cloudflare_fly"; break;;
            5) DEPLOY_TIPE="lokal"; break;;
            *) error "Pilihan tidak valid. Masukkan angka 1-5.";;
        esac
    done

    echo ""
    sukses "Target deployment: ${DEPLOY_TIPE}"
    echo ""
}

# ============================================================
# KONFIGURASI TAMBAHAN
# ============================================================

konfigurasi_tambahan() {
    garis
    echo -e "${WHITE}${BOLD}LANGKAH 3: Konfigurasi Tambahan${NC}"
    garis
    echo ""

    # JWT Secret
    JWT_SECRET=$(openssl rand -hex 32 2>/dev/null || cat /dev/urandom | tr -dc 'a-zA-Z0-9' | fold -w 64 | head -n 1)
    sukses "JWT Secret di-generate otomatis."

    # Redis
    tanya "URL Redis [redis://localhost:6379]: "
    read -r REDIS_URL
    REDIS_URL=${REDIS_URL:-redis://localhost:6379}

    # WhatsApp (opsional)
    echo ""
    tanya "Konfigurasi WhatsApp Gateway? (y/n) [n]: "
    read -r SETUP_WA
    KIRIM_API_KEY=""
    KIRIM_API_URL="https://kirim.ruangide.org"

    if [[ "$SETUP_WA" == "y" ]]; then
        tanya "Masukkan KIRIM API Key: "
        read -r KIRIM_API_KEY
        tanya "Masukkan KIRIM API URL [https://kirim.ruangide.org]: "
        read -r KIRIM_URL_INPUT
        KIRIM_API_URL=${KIRIM_URL_INPUT:-$KIRIM_API_URL}
    fi

    # Payment Gateway (opsional)
    echo ""
    tanya "Konfigurasi Payment Gateway / QRIS? (y/n) [n]: "
    read -r SETUP_PAYMENT
    MIDTRANS_SERVER_KEY=""
    MIDTRANS_CLIENT_KEY=""
    MIDTRANS_IS_PRODUCTION="false"

    if [[ "$SETUP_PAYMENT" == "y" ]]; then
        tanya "Masukkan Midtrans Server Key: "
        read -r MIDTRANS_SERVER_KEY
        tanya "Masukkan Midtrans Client Key: "
        read -r MIDTRANS_CLIENT_KEY
        tanya "Mode Production? (y/n) [n]: "
        read -r MIDTRANS_PROD
        [[ "$MIDTRANS_PROD" == "y" ]] && MIDTRANS_IS_PRODUCTION="true"
    fi

    echo ""
    sukses "Konfigurasi tambahan selesai."
    echo ""
}

# ============================================================
# GENERATE FILE .ENV
# ============================================================

generate_env() {
    garis
    echo -e "${WHITE}${BOLD}LANGKAH 4: Generate File .env${NC}"
    garis
    echo ""

    # Backend .env
    info "Membuat backend/.env ..."

    cat > backend/.env << EOF
# ============================================================
# RuangKasir - Backend Environment
# Generated by install wizard pada $(date '+%Y-%m-%d %H:%M:%S')
# ============================================================

# Database
DATABASE_URL=${DATABASE_URL}

# JWT Authentication
JWT_SECRET=${JWT_SECRET}
JWT_EXPIRES_IN=7d

# Redis (untuk cache dan queue)
REDIS_URL=${REDIS_URL}

# Aplikasi
APP_PORT=3000
APP_ENV=${APP_ENV:-development}

# WhatsApp Gateway (kirim.ruangide.org)
KIRIM_API_KEY=${KIRIM_API_KEY}
KIRIM_API_URL=${KIRIM_API_URL}

# Payment Gateway - Midtrans
MIDTRANS_SERVER_KEY=${MIDTRANS_SERVER_KEY}
MIDTRANS_CLIENT_KEY=${MIDTRANS_CLIENT_KEY}
MIDTRANS_IS_PRODUCTION=${MIDTRANS_IS_PRODUCTION}

# Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
EOF

    sukses "backend/.env berhasil dibuat"

    # Frontend .env.local
    info "Membuat frontend/.env.local ..."

    FRONTEND_API_URL="http://localhost:3000/api"

    case $DEPLOY_TIPE in
        "cloudflare_railway")
            tanya "Masukkan URL backend di Railway (atau tekan Enter untuk default): "
            read -r BACKEND_URL
            FRONTEND_API_URL=${BACKEND_URL:-"http://localhost:3000/api"}
            ;;
        "cloudflare_fly")
            tanya "Masukkan URL backend di Fly.io (atau tekan Enter untuk default): "
            read -r BACKEND_URL
            FRONTEND_API_URL=${BACKEND_URL:-"http://localhost:3000/api"}
            ;;
    esac

    cat > frontend/.env.local << EOF
# ============================================================
# RuangKasir - Frontend Environment
# Generated by install wizard pada $(date '+%Y-%m-%d %H:%M:%S')
# ============================================================

NEXT_PUBLIC_API_URL=${FRONTEND_API_URL}
NEXT_PUBLIC_APP_NAME=RuangKasir
NEXT_PUBLIC_APP_URL=http://localhost:3001
EOF

    sukses "frontend/.env.local berhasil dibuat"
    echo ""
}

# ============================================================
# JALANKAN SETUP
# ============================================================

jalankan_setup() {
    garis
    echo -e "${WHITE}${BOLD}LANGKAH 5: Menjalankan Setup${NC}"
    garis
    echo ""

    case $DEPLOY_TIPE in
        "docker")
            setup_docker
            ;;
        "vps_manual")
            setup_manual
            ;;
        "cloudflare_railway")
            setup_cloudflare_railway
            ;;
        "cloudflare_fly")
            setup_cloudflare_fly
            ;;
        "lokal")
            setup_lokal
            ;;
    esac
}

setup_docker() {
    info "Setup dengan Docker Compose..."
    echo ""

    if [[ "$HAS_DOCKER" != true ]]; then
        error "Docker tidak ditemukan!"
        info "Install Docker terlebih dahulu:"
        echo "  curl -fsSL https://get.docker.com | sh"
        echo ""
        info "Setelah install Docker, jalankan ulang wizard ini."
        return
    fi

    tanya "Jalankan docker compose up sekarang? (y/n) [y]: "
    read -r RUN_DOCKER
    RUN_DOCKER=${RUN_DOCKER:-y}

    if [[ "$RUN_DOCKER" == "y" ]]; then
        info "Menjalankan docker compose up -d ..."
        docker compose up -d

        echo ""
        info "Menunggu database siap..."
        sleep 10

        info "Menjalankan migrasi database..."
        docker compose exec -T backend npx prisma migrate deploy 2>/dev/null || {
            peringatan "Migrasi belum bisa dijalankan. Coba manual nanti."
        }

        info "Mengisi data awal..."
        docker compose exec -T backend npx ts-node prisma/seed.ts 2>/dev/null || {
            peringatan "Seeding belum bisa dijalankan. Coba manual nanti."
        }

        echo ""
        sukses "Docker Compose berhasil dijalankan!"
    fi
}

setup_manual() {
    info "Setup manual (tanpa Docker)..."
    echo ""

    if [[ "$HAS_NODE" != true ]]; then
        error "Node.js tidak ditemukan!"
        info "Install Node.js 22+: https://nodejs.org"
        return
    fi

    info "Menginstall dependencies..."
    npm install

    if [ $? -eq 0 ]; then
        sukses "Dependencies berhasil diinstall"
    else
        error "Gagal install dependencies"
        return
    fi

    info "Generate Prisma Client..."
    cd backend
    npx prisma generate
    cd ..

    sukses "Prisma Client berhasil di-generate"

    echo ""
    info "Langkah selanjutnya (jalankan manual):"
    echo "  1. Pastikan PostgreSQL berjalan"
    echo "  2. cd backend && npx prisma migrate dev --name init"
    echo "  3. cd backend && npx ts-node prisma/seed.ts"
    echo "  4. Terminal 1: cd backend && npm run dev"
    echo "  5. Terminal 2: cd frontend && npm run dev"
}

setup_cloudflare_railway() {
    info "Setup untuk Cloudflare Pages + Railway..."
    echo ""
    info "Panduan deployment:"
    echo ""
    echo -e "  ${BOLD}Frontend (Cloudflare Pages):${NC}"
    echo "  1. Push kode ke GitHub"
    echo "  2. Buka https://dash.cloudflare.com > Pages"
    echo "  3. Create Project > Connect to Git"
    echo "  4. Pilih repository dan konfigurasi build:"
    echo "     - Build command: cd frontend && npm install && npm run build"
    echo "     - Build output directory: frontend/out"
    echo "     - Root: /"
    echo "  5. Tambahkan Environment Variable:"
    echo "     NEXT_PUBLIC_API_URL = [URL backend Railway]"
    echo "     NODE_VERSION = 22"
    echo "  6. Save and Deploy!"
    echo ""
    echo -e "  ${BOLD}Backend (Railway):${NC}"
    echo "  1. Buka https://railway.app"
    echo "  2. New Project > Deploy from GitHub Repo"
    echo "  3. Set Root Directory ke 'backend'"
    echo "  4. Tambahkan PostgreSQL service"
    echo "  5. Set Environment Variables dari backend/.env"
    echo "  6. Deploy!"
    echo ""
    echo -e "  ${BOLD}Redis (Upstash):${NC}"
    echo "  1. Buka https://upstash.com"
    echo "  2. Buat Redis database (gratis)"
    echo "  3. Salin REDIS_URL ke environment Railway"
    echo ""
    info "Panduan lengkap: docs/deploy-gratis.md"
}

setup_cloudflare_fly() {
    info "Setup untuk Cloudflare Pages + Fly.io..."
    echo ""
    info "Panduan deployment:"
    echo ""
    echo -e "  ${BOLD}Frontend (Cloudflare Pages):${NC}"
    echo "  1. Push kode ke GitHub"
    echo "  2. Buka https://dash.cloudflare.com > Pages"
    echo "  3. Create Project > Connect to Git"
    echo "  4. Build settings:"
    echo "     - Build command: cd frontend && npm run build"
    echo "     - Build output: frontend/.next"
    echo "     - Root: / (root)"
    echo "  5. Tambahkan Environment Variables"
    echo "  6. Deploy!"
    echo ""
    echo -e "  ${BOLD}Backend (Fly.io):${NC}"
    echo "  1. Install flyctl: curl -L https://fly.io/install.sh | sh"
    echo "  2. fly auth login"
    echo "  3. cd backend && fly launch"
    echo "  4. Set secrets: fly secrets set DATABASE_URL=... JWT_SECRET=..."
    echo "  5. fly deploy"
    echo ""
    info "Panduan lengkap: docs/deploy-cloudflare.md"
}

setup_lokal() {
    info "Setup untuk development lokal..."
    echo ""

    if [[ "$HAS_NODE" != true ]]; then
        error "Node.js tidak ditemukan! Install Node.js 22+: https://nodejs.org"
        return
    fi

    tanya "Install dependencies sekarang? (y/n) [y]: "
    read -r INSTALL_DEPS
    INSTALL_DEPS=${INSTALL_DEPS:-y}

    if [[ "$INSTALL_DEPS" == "y" ]]; then
        info "Menginstall dependencies..."
        npm install

        if [ $? -eq 0 ]; then
            sukses "Dependencies berhasil diinstall"
        else
            error "Gagal install dependencies"
            return
        fi

        info "Generate Prisma Client..."
        cd backend
        npx prisma generate
        cd ..
        sukses "Prisma Client berhasil di-generate"
    fi

    echo ""
    sukses "Setup development lokal selesai!"
    echo ""
    info "Untuk menjalankan:"
    echo "  Terminal 1: cd backend && npm run dev"
    echo "  Terminal 2: cd frontend && npm run dev"
    echo ""
    info "Pastikan PostgreSQL dan Redis sudah berjalan."
}

# ============================================================
# RINGKASAN
# ============================================================

tampilkan_ringkasan() {
    echo ""
    garis
    echo -e "${WHITE}${BOLD}INSTALASI SELESAI!${NC}"
    garis
    echo ""
    echo -e "  ${BOLD}Konfigurasi:${NC}"
    echo -e "    Database  : ${GREEN}${DB_TIPE}${NC}"
    echo -e "    Deployment: ${GREEN}${DEPLOY_TIPE}${NC}"
    echo -e "    Backend   : ${CYAN}http://localhost:3000${NC}"
    echo -e "    Frontend  : ${CYAN}http://localhost:3001${NC}"
    echo -e "    Swagger   : ${CYAN}http://localhost:3000/api/docs${NC}"
    echo ""
    echo -e "  ${BOLD}File yang dibuat:${NC}"
    echo -e "    ${GREEN}+${NC} backend/.env"
    echo -e "    ${GREEN}+${NC} frontend/.env.local"
    echo ""
    echo -e "  ${BOLD}Akun Demo:${NC}"
    echo -e "    Super Admin : admin@ruangkasir.id / admin123"
    echo -e "    Pemilik     : owner@demo.ruangkasir.id / owner123"
    echo -e "    Kasir       : kasir@demo.ruangkasir.id / kasir123"
    echo ""
    echo -e "  ${BOLD}Dokumentasi:${NC}"
    echo -e "    README.md              - Panduan lengkap"
    echo -e "    docs/deploy-gratis.md  - Deploy gratis"
    echo -e "    docs/deploy-cloudflare.md - Deploy Cloudflare"
    echo -e "    docs/opsi-database.md  - Perbandingan database"
    echo ""
    garis
    echo -e "${GREEN}${BOLD}  Terima kasih telah menggunakan RuangKasir!${NC}"
    echo -e "${CYAN}  Sistem POS terbaik untuk UMKM Indonesia${NC}"
    garis
    echo ""
}

# ============================================================
# MAIN
# ============================================================

main() {
    clear
    cetak_banner
    deteksi_sistem
    pilih_database
    pilih_deployment
    konfigurasi_tambahan
    generate_env
    jalankan_setup
    tampilkan_ringkasan
}

# Jalankan
main "$@"
