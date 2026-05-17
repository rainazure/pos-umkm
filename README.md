# KasirUMKM POS

Aplikasi kasir all-in-one untuk pelaku UMKM Indonesia.

## Tech Stack

- **Backend:** Go + Gin + GORM + PostgreSQL
- **Frontend:** React + Vite + TypeScript
- **Payments:** QRIS via Midtrans
- **Notifications:** WhatsApp via kirim.ruangide.org

## Quick Start

### Backend

```bash
cd backend
cp .env.example .env
go mod tidy
go run cmd/server/main.go
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Documentation

- [SPEC.md](./SPEC.md) — Full blueprint
- [docs/api.md](./docs/api.md) — API documentation
- [docs/db-schema.md](./docs/db-schema.md) — Database schema

## License

Proprietary — All rights reserved
