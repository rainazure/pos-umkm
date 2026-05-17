# KasirUMKM API Documentation

## Base URL
```
http://localhost:3001/api/v1
```

## Authentication
All protected routes require `Authorization: Bearer <token>` header.

---

## Auth

### POST /auth/register
Register new tenant + owner user.
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "Nama Lengkap",
  "tenantName": "Nama Toko",
  "tenantSlug": "namatoko"
}
```

### POST /auth/login
```json
{ "email": "user@example.com", "password": "password123" }
```
Response: `{ token, user, tenant }`

### GET /auth/me
Get current user + tenant info.

---

## Products

### GET /products
List products (paginated)
Query params: `page`, `limit`, `search`, `category`, `active`

### POST /products
Create product.
```json
{
  "name": "Kopi Susu",
  "price": 15000,
  "cost": 8000,
  "stock": 50,
  "unit": "pcs",
  "categoryId": "uuid",
  "sku": "KS001",
  "imageUrl": "https://..."
}
```

### PUT /products/:id
Update product.

### DELETE /products/:id
Delete product.

### GET /products/categories/list
List categories.

### POST /products/categories
Create category.

---

## Transactions

### GET /transactions
List transactions (paginated).
Query params: `page`, `limit`, `status`, `from`, `to`

### POST /transactions
Create new transaction.
```json
{
  "items": [
    { "productId": "uuid", "name": "Kopi", "price": 15000, "quantity": 2, "discount": 0 }
  ],
  "customerName": "Budi",
  "customerPhone": "081234567890",
  "paymentMethod": "cash",
  "paidAmount": 40000,
  "promoCode": "HEMAT10",
  "notes": "Tidak pakai es"
}
```

### GET /transactions/:id
Get transaction detail with items.

### GET /transactions/:id/receipt
Returns HTML receipt.

### POST /transactions/:id/refund
Refund a transaction.

---

## Promos

### GET /promos
List promos.

### POST /promos
Create promo.
```json
{
  "code": "HEMAT10",
  "name": "Diskon 10%",
  "type": "percent",
  "value": 10,
  "minTransaction": 50000,
  "maxDiscount": 15000,
  "startDate": "2026-01-01",
  "endDate": "2026-12-31",
  "usageLimit": 100
}
```

### PUT /promos/:id
Update promo.

### DELETE /promos/:id
Delete promo.

### POST /promos/validate
Validate promo code.
```json
{ "code": "HEMAT10", "subtotal": 100000 }
```
Response: `{ valid: true, promo, discount: 10000 }`

---

## Invoices

### GET /invoices
List invoices.

### POST /invoices
Create invoice.

### GET /invoices/:id
Get invoice detail.

### POST /invoices/:id/send-whatsapp
Send invoice via WhatsApp.

---

## Payments

### POST /payments/qris/create
Create QRIS payment.
```json
{ "amount": 50000, "orderId": "ORDER-001", "customerEmail": "budi@email.com" }
```
Response: `{ snapToken, paymentUrl }`

### POST /payments/qris/webhook
Midtrans payment notification (no auth).

---

## Public (No Auth)

### GET /public/:slug
Get tenant info + featured products.

### GET /public/:slug/products
Get product catalog.

### POST /public/:slug/checkout
WhatsApp checkout (no auth).
```json
{ "name": "Budi", "phone": "081234567890", "items": [...], "notes": "..." }
```
Response: `{ success, message, whatsappUrl }`

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Internal Error |
