import type { transactions, transactionItems, tenants } from '../db/schema.ts';

type Tx = typeof transactions.$inferSelect;
type TxItem = typeof transactionItems.$inferSelect;
type Tenant = typeof tenants.$inferSelect;

export function generateReceipt(txn: Tx, items: TxItem[], tenant: Tenant): string {
  const date = new Date(txn.createdAt);
  const dateStr = date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  const itemsHtml = items.map(item => `
    <tr>
      <td style="padding:4px 0;font-size:11px;word-break:break-word;">${escapeHtml(item.productName)}</td>
      <td style="padding:4px 0;font-size:11px;text-align:center;">${item.quantity}</td>
      <td style="padding:4px 0;font-size:11px;text-align:right;">${formatRp(item.price)}</td>
      <td style="padding:4px 0;font-size:11px;text-align:right;">${formatRp(item.subtotal)}</td>
    </tr>
  `).join('');

  const logoHtml = tenant.logoUrl 
    ? `<img src="${escapeHtml(tenant.logoUrl)}" style="max-width:60px;max-height:60px;margin-bottom:8px;" />` 
    : '';

  const promoNote = txn.promoCode 
    ? `<div style="background:#E8F5E9;padding:4px 8px;font-size:10px;margin:4px 0;border-radius:4px;">
        🎟️ Promo: <strong>${escapeHtml(txn.promoCode)}</strong> -${formatRp(txn.discountAmount)}
       </div>` 
    : '';

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Struk ${txn.receiptNumber}</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Courier New',monospace;font-size:12px;color:#1E293B;background:#F8FAFC; }
  .receipt { max-width:320px;margin:0 auto;background:#fff;padding:16px; }
  .header { text-align:center;padding-bottom:8px;border-bottom:1px dashed #CBD5E1;margin-bottom:8px; }
  .logo { margin-bottom:4px; }
  .store-name { font-size:16px;font-weight:bold;margin-bottom:2px; }
  .store-info { font-size:10px;color:#64748B; }
  .items table { width:100%;border-collapse:collapse; }
  .items th { font-size:10px;text-align:left;padding:4px 0;border-bottom:1px dashed #CBD5E1; }
  .items th:nth-child(2) { text-align:center;width:40px; }
  .items th:nth-child(3) { text-align:right;width:70px; }
  .items th:nth-child(4) { text-align:right;width:80px; }
  .summary { margin-top:8px;padding-top:8px;border-top:1px dashed #CBD5E1; }
  .row { display:flex;justify-content:space-between;padding:3px 0;font-size:11px; }
  .row.total { font-size:14px;font-weight:bold;margin-top:4px;padding-top:4px;border-top:1px solid #1E293B; }
  .row.paid { color:#10B981; }
  .footer { text-align:center;margin-top:12px;padding-top:8px;border-top:1px dashed #CBD5E1;font-size:10px;color:#64748B; }
  .footer p { margin:2px 0; }
  .watermark { text-align:center;margin-top:12px;font-size:9px;color:#94A3B8; }
  .receipt-id { text-align:center;font-size:9px;color:#94A3B8;margin-top:4px; }
</style>
</head>
<body>
<div class="receipt">
  <div class="header">
    ${logoHtml}
    <div class="store-name">${escapeHtml(tenant.name)}</div>
    ${tenant.address ? `<div class="store-info">${escapeHtml(tenant.address)}</div>` : ''}
    ${tenant.whatsapp ? `<div class="store-info">WA: ${escapeHtml(tenant.whatsapp)}</div>` : ''}
  </div>

  <div class="receipt-id">No: ${escapeHtml(txn.receiptNumber)}</div>
  <div style="font-size:10px;color:#64748B;text-align:center;">
    ${dateStr} ${timeStr}
    ${txn.customerName ? `<br>Pelanggan: ${escapeHtml(txn.customerName)}` : ''}
  </div>

  <div class="items" style="margin-top:10px;">
    <table>
      <thead>
        <tr>
          <th>Item</th><th>Qty</th><th>Harga</th><th>Subtotal</th>
        </tr>
      </thead>
      <tbody>${itemsHtml}</tbody>
    </table>
  </div>

  <div class="summary">
    ${promoNote}
    <div class="row"><span>Subtotal</span><span>${formatRp(txn.subtotal)}</span></div>
    ${txn.discountAmount > 0 ? `<div class="row"><span>Diskon</span><span>-${formatRp(txn.discountAmount)}</span></div>` : ''}
    <div class="row"><span>PPN (${tenant.taxRate}%)</span><span>${formatRp(txn.taxAmount)}</span></div>
    <div class="row total"><span>TOTAL</span><span>${formatRp(txn.total)}</span></div>
    ${txn.paymentMethod === 'cash' && txn.paidAmount ? `
    <div class="row paid"><span>Tunai</span><span>${formatRp(txn.paidAmount!)}</span></div>
    <div class="row"><span>Kembalian</span><span>${formatRp(txn.changeAmount!)}</span></div>` : ''}
    ${txn.paymentMethod === 'qris' && txn.qrisRef ? `
    <div class="row"><span>QRIS Ref</span><span>${escapeHtml(txn.qrisRef)}</span></div>` : ''}
  </div>

  <div class="footer">
    <p>Terima kasih atas kunjungan Anda!</p>
    <p>Barang yang sudah dibeli tidak dapat dikembalikan.</p>
    ${txn.notes ? `<p style="margin-top:4px;font-style:italic;">📝 ${escapeHtml(txn.notes)}</p>` : ''}
  </div>

  <div class="watermark">KasirUMKM — KasirUMKM.id</div>
</div>
</body>
</html>`;
}

function formatRp(amount: number): string {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

function escapeHtml(str: string | null | undefined): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
