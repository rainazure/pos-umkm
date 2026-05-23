# Keamanan RuangKasir

Dokumentasi lengkap fitur keamanan yang diterapkan di RuangKasir.

## Ikhtisar

RuangKasir menangani data keuangan, stok barang, dan transaksi penjualan. Karena itu, keamanan diterapkan secara berlapis (defense in depth) untuk melindungi data merchant dan pelanggan.

---

## 1. Rate Limiting

Membatasi jumlah request per IP untuk mencegah penyalahgunaan API.

| Endpoint | Batas | Periode |
|----------|-------|---------|
| Global (semua endpoint) | 100 request | 1 menit |
| Login (`/auth/login`) | 5 percobaan | 1 menit |
| Register (`/auth/register`) | 3 registrasi | 10 menit |
| Buat pembayaran | 20 request | 1 menit |
| Webhook | Tanpa batas (dilindungi IP allowlist) | - |

**Konfigurasi:** `RATE_LIMIT_TTL` dan `RATE_LIMIT_MAX` di `.env`

---

## 2. HTTP Security Headers

Header keamanan diterapkan secara otomatis pada setiap response:

- **X-Content-Type-Options: nosniff** - Mencegah browser melakukan MIME-type sniffing
- **X-Frame-Options: DENY** - Mencegah clickjacking (halaman tidak bisa di-embed dalam iframe)
- **X-XSS-Protection: 1; mode=block** - Perlindungan XSS untuk browser lama
- **Strict-Transport-Security** - Memaksa koneksi HTTPS (max-age 1 tahun)
- **Referrer-Policy: strict-origin-when-cross-origin** - Membatasi informasi referrer
- **Permissions-Policy** - Menonaktifkan akses kamera, mikrofon, geolokasi
- **Helmet.js** - Library standar industri untuk security headers

---

## 3. Proteksi Brute-Force Login

Mekanisme penguncian akun otomatis berdasarkan percobaan login gagal:

| Percobaan Gagal | Aksi |
|-----------------|------|
| 5 kali | Kunci akun selama 15 menit |
| 10 kali | Kunci akun selama 1 jam |

Fitur tambahan:
- Deteksi multiple IP yang mencoba login ke akun yang sama
- Log aktivitas mencurigakan ke security_logs
- Reset counter setelah login berhasil

---

## 4. Proteksi Aksi Sensitif

Endpoint kritis memerlukan re-autentikasi (konfirmasi password):

- Refund/void transaksi
- Hapus produk
- Penyesuaian stok
- Transfer uang
- Ubah pengaturan kritis

**Cara penggunaan:** Kirim header `x-confirm-password` berisi password saat ini.

---

## 5. Keamanan Sesi (Token Version)

Setiap user memiliki `token_version` di database. Jika user mengganti password:
1. `token_version` dinaikkan
2. Semua JWT lama otomatis invalid
3. User harus login ulang di semua perangkat

---

## 6. Validasi Kekuatan Password

Password harus memenuhi semua kriteria:
- Minimal 8 karakter
- Mengandung huruf besar (A-Z)
- Mengandung huruf kecil (a-z)
- Mengandung angka (0-9)
- Mengandung karakter spesial (!@#$%^&* dll)

---

## 7. Enkripsi Data Sensitif

Data sensitif dienkripsi sebelum disimpan ke database menggunakan **AES-256-GCM**:
- Kunci API payment gateway per tenant
- Kunci API WhatsApp
- Data sensitif lainnya

**Konfigurasi:** `ENCRYPTION_KEY` di `.env` (32 bytes, generate dengan `openssl rand -hex 32`)

---

## 8. Keamanan Webhook

Endpoint webhook dilindungi dengan:
- **IP Allowlist** - Hanya IP tertentu yang boleh memanggil webhook (`WEBHOOK_ALLOWED_IPS`)
- **Logging** - Semua percobaan webhook dicatat (IP, timestamp, hash payload)
- **Validasi Signature** - Setiap provider memiliki mekanisme verifikasi sendiri (Midtrans: SHA512, Xendit: callback token, Duitku: MD5)

---

## 9. Keamanan Upload File

Validasi file upload berlapis:
1. **MIME type** - Cek Content-Type header
2. **Magic bytes** - Verifikasi header binary file (JPEG: FF D8 FF, PNG: 89 50 4E 47, WebP: RIFF...WEBP)
3. **Scan script** - Deteksi embedded JavaScript/HTML dalam file gambar
4. **Nama file** - Batasi panjang, cegah path traversal, generate nama random
5. **Ukuran** - Maksimum 5MB per file

---

## 10. Sanitasi Input

Semua input body request disanitasi secara otomatis:
- Strip tag HTML dari string
- Trim whitespace
- Deteksi pola SQL injection (log sebagai peringatan)

---

## 11. CORS (Cross-Origin Resource Sharing)

Konfigurasi CORS yang ketat:
- Hanya origin yang terdaftar di `ALLOWED_ORIGINS` yang diizinkan
- Method terbatas: GET, POST, PUT, PATCH, DELETE
- Header yang diizinkan dibatasi
- Preflight cache: 24 jam

---

## 12. Audit Log

Semua operasi yang mengubah data (POST, PUT, PATCH, DELETE) dicatat:
- User yang melakukan aksi
- Tenant ID
- Entity yang diubah
- Data sebelum/sesudah (sanitasi field sensitif)
- IP address dan User-Agent
- Status code response

Field sensitif (password, token, api_key) otomatis disensor dalam log.

---

## 13. Security Event Logging

Tabel `security_logs` menyimpan event keamanan:

| Event Type | Severity | Deskripsi |
|-----------|----------|-----------|
| login_gagal | warning | Percobaan login gagal |
| login_berhasil | info | Login berhasil |
| akun_dikunci | critical | Akun dikunci karena brute-force |
| ip_mencurigakan | warning | Multiple IP mencoba akun yang sama |
| webhook_gagal | warning | Webhook gagal diproses |
| akses_ditolak | warning | Akses ditolak (permission denied) |
| token_invalid | warning | Token JWT tidak valid |
| upload_ditolak | critical | File upload ditolak (malicious content) |

---

## 14. Keamanan Error Response

Di mode production (`APP_ENV=production`):
- Error internal tidak menampilkan detail teknis
- Pesan error yang membocorkan struktur database disensor
- Stack trace tidak ditampilkan
- Format error response selalu konsisten

---

## 15. CSRF Protection

Aplikasi menggunakan JWT Bearer token (bukan cookie session), sehingga:
- Token dikirim melalui header `Authorization`
- Browser tidak otomatis menyertakan token pada cross-origin request
- Tidak rentan terhadap serangan CSRF

---

## 16. Frontend Security Headers

Next.js middleware menambahkan header keamanan:
- Content-Security-Policy (CSP) yang ketat
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Permissions-Policy
- Strict-Transport-Security
- Referrer-Policy

---

## Konfigurasi Environment Variables

```env
# Keamanan
ALLOWED_ORIGINS=https://ruangkasir.id,https://*.ruangkasir.id
ENCRYPTION_KEY=your-32-byte-encryption-key-here
WEBHOOK_ALLOWED_IPS=
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=100
```

---

## Checklist Deployment Produksi

- [ ] Ganti JWT_SECRET dengan secret yang kuat (minimal 32 karakter random)
- [ ] Set ENCRYPTION_KEY (gunakan `openssl rand -hex 32`)
- [ ] Konfigurasi ALLOWED_ORIGINS sesuai domain
- [ ] Set WEBHOOK_ALLOWED_IPS jika menggunakan Midtrans/Xendit/Duitku
- [ ] Set APP_ENV=production
- [ ] Pastikan HTTPS aktif
- [ ] Aktifkan firewall di level server
- [ ] Monitor security_logs secara berkala
- [ ] Setup alerting untuk event severity=critical
