# Deploy RuangKasir di VPS & Panel Hosting

Panduan deploy RuangKasir di berbagai jenis server: CloudPanel, aaPanel, unmanaged VPS, dan shared hosting (cPanel).

---

## Daftar Isi

- [Deploy di CloudPanel](#deploy-di-cloudpanel)
- [Deploy di aaPanel](#deploy-di-aapanel)
- [Deploy di Unmanaged VPS](#deploy-di-unmanaged-vps)
- [Deploy di cPanel (Shared Hosting)](#deploy-di-cpanel-shared-hosting)
- [Perbandingan Platform](#perbandingan-platform)

---

## Deploy di CloudPanel

[CloudPanel](https://www.cloudpanel.io/) adalah panel hosting modern yang mendukung Node.js secara native.

### Persyaratan

- VPS dengan CloudPanel terinstall (Ubuntu 22.04/24.04 atau Debian 11/12)
- RAM minimal 2GB
- Storage minimal 20GB

### Langkah-Langkah

#### 1. Install CloudPanel (Jika Belum)

```bash
# Ubuntu 22.04
curl -sSL https://installer.cloudpanel.io/ce/v2/install.sh | sudo bash

# Akses panel di https://IP-SERVER:8443
```

#### 2. Buat Site Node.js

1. Login ke CloudPanel (https://IP:8443)
2. Klik **Sites** > **Add Site**
3. Pilih **Node.js**
4. Isi:
   - Domain: `kasir.domainanda.com`
   - Node.js Version: `22`
   - App Port: `3001` (frontend)
5. Klik **Add Site**

#### 3. Setup Database PostgreSQL

CloudPanel sudah include PostgreSQL. Buat database:

1. Klik **Databases** > **Add Database**
2. Isi:
   - Database Name: `ruangkasir`
   - Database User: `ruangkasir`
   - Password: (generate otomatis atau isi manual)
3. Klik **Add Database**

#### 4. Upload & Setup Kode

```bash
# SSH ke server
ssh user@IP-SERVER

# Masuk ke direktori site
cd /home/cloudpanel/htdocs/kasir.domainanda.com

# Clone repository
git clone https://github.com/rainazure/pos-umkm.git .
git checkout feat/ruangkasir-rebuild

# Install dependencies
npm install

# Setup backend
cp .env.example backend/.env
nano backend/.env
```

Edit `backend/.env`:
```env
DATABASE_URL=postgresql://ruangkasir:PASSWORD@localhost:5432/ruangkasir?schema=public
JWT_SECRET=ganti-dengan-string-random-64-karakter
JWT_EXPIRES_IN=7d
REDIS_URL=redis://localhost:6379
APP_PORT=3000
APP_ENV=production
```

#### 5. Install Redis

```bash
sudo apt install redis-server
sudo systemctl enable redis-server
sudo systemctl start redis
```

#### 6. Build & Migrasi

```bash
# Generate Prisma & migrasi
cd backend
npx prisma generate
npx prisma migrate deploy
npx ts-node prisma/seed.ts

# Build backend
npm run build

# Build frontend
cd ../frontend
npm run build
cd ..
```

#### 7. Setup PM2 untuk Process Management

```bash
# Install PM2
npm install -g pm2

# Jalankan backend
cd /home/cloudpanel/htdocs/kasir.domainanda.com/backend
pm2 start dist/main.js --name ruangkasir-api

# Jalankan frontend
cd /home/cloudpanel/htdocs/kasir.domainanda.com/frontend
pm2 start npm --name ruangkasir-web -- start

# Simpan konfigurasi PM2
pm2 save
pm2 startup
```

#### 8. Konfigurasi Reverse Proxy di CloudPanel

Buka **Sites** > domain anda > **Vhost** dan edit Nginx config:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name kasir.domainanda.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name kasir.domainanda.com;

    ssl_certificate /etc/nginx/ssl-certificates/kasir.domainanda.com.crt;
    ssl_certificate_key /etc/nginx/ssl-certificates/kasir.domainanda.com.key;

    # Frontend (Next.js)
    location / {
        proxy_pass http://127.0.0.1:3001;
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
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Upload files
    client_max_body_size 10M;
}
```

#### 9. SSL Certificate

Di CloudPanel, klik **Sites** > domain > **SSL/TLS** > **Actions** > **New Let's Encrypt Certificate**

#### 10. Verifikasi

- Frontend: https://kasir.domainanda.com
- API: https://kasir.domainanda.com/api/v1
- Swagger: https://kasir.domainanda.com/api/docs

---

## Deploy di aaPanel

[aaPanel](https://www.aapanel.com/) (atau BT Panel) adalah panel hosting populer yang mendukung Node.js melalui plugin.

### Persyaratan

- VPS dengan aaPanel terinstall
- RAM minimal 2GB
- Storage minimal 20GB

### Langkah-Langkah

#### 1. Install aaPanel (Jika Belum)

```bash
# CentOS/AlmaLinux
yum install -y wget && wget -O install.sh http://www.aapanel.com/script/install_6.0_en.sh && bash install.sh aapanel

# Ubuntu/Debian
wget -O install.sh http://www.aapanel.com/script/install-ubuntu_6.0_en.sh && sudo bash install.sh aapanel
```

#### 2. Install Software yang Diperlukan

Di aaPanel dashboard:
1. Buka **App Store**
2. Install:
   - **Nginx** (versi terbaru)
   - **PostgreSQL** 16
   - **Redis** 7
   - **PM2 Manager** (plugin Node.js)
   - **Node.js Version Manager**

#### 3. Setup Node.js

1. Buka **App Store** > **Node.js Version Manager**
2. Install Node.js **v22**
3. Set sebagai default

#### 4. Buat Database

1. Buka **Databases** > **PostgreSQL**
2. Klik **Add Database**:
   - Database name: `ruangkasir`
   - Username: `ruangkasir`
   - Password: (catat!)
3. Klik **Submit**

#### 5. Buat Website

1. Buka **Websites** > **Add Site**
2. Isi:
   - Domain: `kasir.domainanda.com`
   - PHP Version: Pure Static (kita pakai Node.js)
3. Klik **Submit**

#### 6. Upload Kode

```bash
# SSH ke server
ssh root@IP-SERVER

# Masuk ke direktori web
cd /www/wwwroot/kasir.domainanda.com

# Clone
git clone https://github.com/rainazure/pos-umkm.git .
git checkout feat/ruangkasir-rebuild

# Install
npm install
```

#### 7. Konfigurasi & Build

```bash
# Backend env
cp .env.example backend/.env
nano backend/.env
# Isi DATABASE_URL, JWT_SECRET, REDIS_URL, dll

# Build
cd backend
npx prisma generate
npx prisma migrate deploy
npx ts-node prisma/seed.ts
npm run build

cd ../frontend
npm run build
cd ..
```

#### 8. Setup di PM2 Manager

Di aaPanel, buka **App Store** > **PM2 Manager**:

1. Tambah aplikasi backend:
   - Path: `/www/wwwroot/kasir.domainanda.com/backend/dist/main.js`
   - Name: `ruangkasir-api`
   - Port: `3000`

2. Tambah aplikasi frontend:
   - Command: `npm start`
   - Path: `/www/wwwroot/kasir.domainanda.com/frontend`
   - Name: `ruangkasir-web`
   - Port: `3001`

Atau via terminal:
```bash
pm2 start /www/wwwroot/kasir.domainanda.com/backend/dist/main.js --name ruangkasir-api
cd /www/wwwroot/kasir.domainanda.com/frontend && pm2 start npm --name ruangkasir-web -- start
pm2 save
```

#### 9. Konfigurasi Reverse Proxy

Di aaPanel, buka **Websites** > domain > **Reverse Proxy**:

1. Klik **Add Reverse Proxy**
2. Proxy Name: `frontend`
   - Target URL: `http://127.0.0.1:3001`
   - Send Domain: `$host`

Atau edit Nginx config manual (**Websites** > domain > **Config File**):

```nginx
location / {
    proxy_pass http://127.0.0.1:3001;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
}

location /api {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}

client_max_body_size 10M;
```

#### 10. SSL di aaPanel

1. Buka **Websites** > domain > **SSL**
2. Klik **Let's Encrypt**
3. Centang domain > **Apply**

---

## Deploy di Unmanaged VPS

Untuk VPS kosong tanpa panel (DigitalOcean, Vultr, Linode, Hetzner, IDCloudHost, dll).

### Persyaratan

- VPS dengan Ubuntu 22.04/24.04 atau Debian 12
- RAM minimal 1GB (rekomendasi 2GB)
- Akses root/sudo via SSH

### Setup Lengkap dari Nol

#### 1. Initial Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Set timezone Indonesia
sudo timedatectl set-timezone Asia/Jakarta

# Install essentials
sudo apt install -y curl wget git build-essential software-properties-common

# Buat user (jangan jalankan app sebagai root)
sudo adduser ruangkasir
sudo usermod -aG sudo ruangkasir
su - ruangkasir
```

#### 2. Install Node.js 22

```bash
# Via NodeSource
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Verifikasi
node -v  # v22.x.x
npm -v   # 10.x.x
```

#### 3. Install PostgreSQL 16

```bash
# Tambah repo PostgreSQL
sudo sh -c 'echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list'
wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | sudo apt-key add -
sudo apt update
sudo apt install -y postgresql-16

# Start & enable
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Buat database
sudo -u postgres psql << EOF
CREATE DATABASE ruangkasir;
CREATE USER ruangkasir WITH ENCRYPTED PASSWORD 'password-kuat-anda';
GRANT ALL PRIVILEGES ON DATABASE ruangkasir TO ruangkasir;
ALTER USER ruangkasir CREATEDB;
\q
EOF
```

#### 4. Install Redis

```bash
sudo apt install -y redis-server
sudo systemctl enable redis-server
sudo systemctl start redis-server

# Verifikasi
redis-cli ping  # PONG
```

#### 5. Install Nginx

```bash
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

#### 6. Install PM2

```bash
sudo npm install -g pm2
```

#### 7. Clone & Setup Aplikasi

```bash
# Buat direktori
sudo mkdir -p /opt/ruangkasir
sudo chown ruangkasir:ruangkasir /opt/ruangkasir
cd /opt/ruangkasir

# Clone
git clone https://github.com/rainazure/pos-umkm.git .
git checkout feat/ruangkasir-rebuild

# Install dependencies
npm install

# Setup backend env
cp .env.example backend/.env
nano backend/.env
```

Edit `backend/.env`:
```env
DATABASE_URL=postgresql://ruangkasir:password-kuat-anda@localhost:5432/ruangkasir?schema=public
JWT_SECRET=GANTI_DENGAN_RANDOM_STRING_64_KARAKTER
JWT_EXPIRES_IN=7d
REDIS_URL=redis://localhost:6379
APP_PORT=3000
APP_ENV=production
```

Setup `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=https://kasir.domainanda.com/api
NEXT_PUBLIC_APP_NAME=RuangKasir
```

#### 8. Build

```bash
# Backend
cd backend
npx prisma generate
npx prisma migrate deploy
npx ts-node prisma/seed.ts
npm run build

# Frontend
cd ../frontend
npm run build
cd ..
```

#### 9. Jalankan dengan PM2

```bash
# Buat ecosystem file
cat > /opt/ruangkasir/ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'ruangkasir-api',
      cwd: '/opt/ruangkasir/backend',
      script: 'dist/main.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      max_memory_restart: '512M',
      error_file: '/var/log/ruangkasir/api-error.log',
      out_file: '/var/log/ruangkasir/api-out.log',
    },
    {
      name: 'ruangkasir-web',
      cwd: '/opt/ruangkasir/frontend',
      script: 'node_modules/.bin/next',
      args: 'start -p 3001',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      max_memory_restart: '512M',
      error_file: '/var/log/ruangkasir/web-error.log',
      out_file: '/var/log/ruangkasir/web-out.log',
    },
  ],
};
EOF

# Buat log directory
sudo mkdir -p /var/log/ruangkasir
sudo chown ruangkasir:ruangkasir /var/log/ruangkasir

# Start
pm2 start ecosystem.config.js
pm2 save
pm2 startup  # Ikuti instruksi yang muncul
```

#### 10. Konfigurasi Nginx

```bash
sudo nano /etc/nginx/sites-available/ruangkasir
```

```nginx
# Redirect HTTP ke HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name kasir.domainanda.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name kasir.domainanda.com;

    # SSL (akan diisi oleh certbot)
    ssl_certificate /etc/letsencrypt/live/kasir.domainanda.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/kasir.domainanda.com/privkey.pem;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;
    gzip_min_length 1000;

    # Frontend
    location / {
        proxy_pass http://127.0.0.1:3001;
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
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Timeout untuk operasi lama (export laporan, dll)
        proxy_read_timeout 120s;
        proxy_connect_timeout 10s;
    }

    # Static files & uploads
    location /uploads {
        alias /opt/ruangkasir/backend/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # File upload limit
    client_max_body_size 10M;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/ruangkasir /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# Test config
sudo nginx -t

# Reload
sudo systemctl reload nginx
```

#### 11. SSL dengan Let's Encrypt

```bash
# Install certbot
sudo apt install -y certbot python3-certbot-nginx

# Generate SSL (pastikan DNS domain sudah diarahkan ke IP server)
sudo certbot --nginx -d kasir.domainanda.com

# Auto-renew (sudah otomatis via systemd timer)
sudo certbot renew --dry-run
```

#### 12. Firewall

```bash
# Setup UFW
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable

# Verifikasi
sudo ufw status
```

#### 13. Auto-Update & Monitoring

```bash
# Setup unattended upgrades
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades

# Monitor dengan PM2
pm2 monit

# Log rotation
sudo nano /etc/logrotate.d/ruangkasir
```

```
/var/log/ruangkasir/*.log {
    daily
    missingok
    rotate 14
    compress
    notifempty
    create 0640 ruangkasir ruangkasir
    sharedscripts
    postrotate
        pm2 reloadLogs
    endscript
}
```

#### Script Update Otomatis

Buat script untuk update mudah:

```bash
cat > /opt/ruangkasir/update.sh << 'EOF'
#!/bin/bash
cd /opt/ruangkasir

echo "Pulling latest code..."
git pull

echo "Installing dependencies..."
npm install

echo "Building backend..."
cd backend
npx prisma generate
npx prisma migrate deploy
npm run build

echo "Building frontend..."
cd ../frontend
npm run build

echo "Restarting services..."
cd ..
pm2 restart all

echo "Update selesai!"
EOF

chmod +x /opt/ruangkasir/update.sh
```

---

## Deploy di cPanel (Shared Hosting)

### Keterbatasan Penting

cPanel shared hosting memiliki keterbatasan signifikan untuk aplikasi Node.js:

| Fitur | Dukungan di cPanel |
|-------|-------------------|
| Node.js runtime | Terbatas (via Setup Node.js App) |
| PostgreSQL | Jarang tersedia (biasanya hanya MySQL) |
| Redis | Tidak tersedia di shared hosting |
| Custom port | Tidak bisa |
| PM2 / Process manager | Tidak tersedia |
| Docker | Tidak tersedia |
| SSH access | Terbatas |
| RAM | Shared (512MB-1GB) |

### Apakah Bisa?

**Jawaban singkat: SANGAT TERBATAS.**

RuangKasir memerlukan:
- PostgreSQL (jarang tersedia di shared hosting, biasanya cuma MySQL)
- Redis (tidak tersedia di shared hosting)
- Node.js dengan akses port custom
- Process manager (PM2)

### Solusi: Deploy Frontend Saja di cPanel + Backend di Tempat Lain

Pendekatan terbaik jika harus menggunakan cPanel:

#### Frontend (Static Export) di cPanel

1. Build frontend sebagai static site:
```bash
# Di komputer lokal
cd frontend

# Edit next.config.ts - tambahkan output: 'export'
npm run build
```

2. Upload folder `frontend/out/` ke `public_html/` via cPanel File Manager
3. Frontend sekarang berjalan sebagai static site di hosting cPanel

#### Backend di Layanan Lain

Deploy backend ke Railway/Render/Fly.io (gratis) karena shared hosting tidak memadai.

### Jika cPanel Mendukung Node.js (VPS/Dedicated)

Beberapa provider cPanel di VPS/dedicated server mendukung Node.js via "Setup Node.js App":

#### 1. Akses cPanel > Setup Node.js App

1. Login cPanel
2. Cari **Setup Node.js App** di bagian Software
3. Klik **Create Application**:
   - Node.js version: 22 (jika tersedia)
   - Application mode: Production
   - Application root: `ruangkasir`
   - Application URL: `kasir.domainanda.com`
   - Application startup file: `backend/dist/main.js`

#### 2. Upload Kode

1. Buka **File Manager**
2. Navigate ke `~/ruangkasir/`
3. Upload file via **Upload** atau via SSH/SFTP:

```bash
# Via SFTP
scp -r ./backend ./frontend user@host:~/ruangkasir/
```

#### 3. Install Dependencies

Di cPanel terminal (atau SSH):
```bash
cd ~/ruangkasir
source /home/USER/nodevenv/ruangkasir/22/bin/activate
npm install
cd backend && npx prisma generate && npm run build
cd ../frontend && npm run build
```

#### 4. Konfigurasi Database

Jika hosting menyediakan PostgreSQL:
1. Buka **PostgreSQL Databases** di cPanel
2. Buat database + user
3. Edit `.env` dengan credentials

Jika hanya MySQL tersedia:
- Gunakan database eksternal (Supabase/Neon) - lihat [opsi-database.md](opsi-database.md)

### Rekomendasi untuk Pengguna Shared Hosting

Jika Anda hanya punya shared hosting dengan cPanel, pertimbangkan opsi berikut:

| Opsi | Biaya | Keterangan |
|------|-------|------------|
| Upgrade ke VPS | Rp 50-100rb/bulan | Solusi terbaik, full control |
| Frontend cPanel + Backend Railway | Rp 0 | Hybrid, frontend static di cPanel |
| Pindah ke Cloudflare Pages + Supabase | Rp 0 | Fully managed, gratis |
| Sewa VPS murah (Contabo, Hetzner) | Rp 50rb/bulan | Performa bagus, bisa install semua |

### Provider VPS Murah untuk Indonesia

| Provider | Lokasi Terdekat | Harga Mulai | RAM |
|----------|----------------|-------------|-----|
| IDCloudHost | Jakarta | Rp 50.000/bulan | 1GB |
| DigitalOcean | Singapore | $4/bulan (~Rp 62.000) | 512MB |
| Vultr | Singapore | $3.50/bulan (~Rp 54.000) | 512MB |
| Hetzner | Singapore | EUR 3.29/bulan (~Rp 55.000) | 2GB |
| Contabo | Singapore | EUR 4.99/bulan (~Rp 84.000) | 4GB |
| Linode (Akamai) | Singapore | $5/bulan (~Rp 77.000) | 1GB |
| Biznet Gio | Jakarta | Rp 57.000/bulan | 0.5GB |

---

## Perbandingan Platform

| Fitur | CloudPanel | aaPanel | Unmanaged VPS | cPanel (Shared) |
|-------|-----------|---------|---------------|-----------------|
| Node.js Support | Native | Via Plugin | Manual Install | Terbatas |
| PostgreSQL | Included | Via Plugin | Manual Install | Jarang ada |
| Redis | Manual | Via Plugin | Manual Install | Tidak ada |
| SSL (Let's Encrypt) | 1-klik | 1-klik | Via Certbot | 1-klik |
| Reverse Proxy | Built-in | Built-in | Manual Nginx | Tidak bisa |
| PM2 / Process Mgmt | Manual | Plugin | Manual | Tidak ada |
| Docker Support | Ya (VPS) | Ya (VPS) | Ya | Tidak |
| File Manager GUI | Ya | Ya | Tidak (terminal) | Ya |
| Monitoring | Basic | Lengkap | Manual (htop) | Tidak |
| Cocok untuk RuangKasir | Ya | Ya | Ya | Tidak Ideal |
| Tingkat Kesulitan | Mudah | Mudah | Menengah | Sulit/Terbatas |

### Rekomendasi

1. **Pemula**: CloudPanel atau aaPanel (GUI friendly, fitur lengkap)
2. **Developer**: Unmanaged VPS (full control, lebih murah)
3. **Budget sangat terbatas**: Cloudflare Pages + Railway + Supabase (gratis total)
4. **Sudah punya cPanel**: Frontend static di cPanel + Backend di Railway (hybrid)

---

## Tips Keamanan untuk Semua Platform

```bash
# 1. Jangan jalankan sebagai root
# 2. Gunakan SSH key (disable password login)
sudo nano /etc/ssh/sshd_config
# PasswordAuthentication no
# PermitRootLogin no

# 3. Setup fail2ban
sudo apt install fail2ban
sudo systemctl enable fail2ban

# 4. Regular updates
sudo apt update && sudo apt upgrade -y

# 5. Backup database otomatis
crontab -e
# 0 2 * * * pg_dump postgresql://user:pass@localhost:5432/ruangkasir | gzip > /backup/db-$(date +\%Y\%m\%d).sql.gz

# 6. Monitor disk usage
df -h

# 7. Monitor memory
free -m
```

---

## FAQ

### Q: Mana yang paling mudah untuk pemula?
**A**: CloudPanel atau aaPanel. Keduanya punya GUI dan one-click install untuk Node.js, PostgreSQL, Redis.

### Q: VPS berapa RAM yang cukup?
**A**: Minimum 1GB, rekomendasi 2GB. Dengan 2GB bisa jalankan PostgreSQL + Redis + Backend + Frontend tanpa masalah.

### Q: Apakah bisa pakai Nginx Proxy Manager?
**A**: Ya! Nginx Proxy Manager bisa digunakan sebagai alternatif konfigurasi Nginx manual. Install via Docker dan setup reverse proxy via GUI.

### Q: Bagaimana cara update aplikasi di VPS?
**A**: Gunakan script `update.sh` yang sudah disediakan di atas, atau setup CI/CD dengan GitHub Actions untuk auto-deploy.
