import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { db } from '../db/index.js';
import { invoices, tenants } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { sendWhatsApp } from '../lib/whatsapp.js';

export default async function invoicesRoutes(fastify: FastifyInstance) {
  const preHandler = async (req: FastifyRequest, rep: FastifyReply) => {
    try { await req.jwtVerify(); } catch { rep.status(401).send({ error: 'Unauthorized' }); }
  };

  // GET /invoices
  fastify.get('/', { preHandler }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    let items;
    if (role === 'super_admin') {
      items = db.select().from(invoices).all();
    } else {
      items = db.select().from(invoices).where(eq(invoices.tenantId, tenantId!)).all();
    }
    return reply.send({ items });
  });

  // POST /invoices
  fastify.post('/', { preHandler }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    if (role === 'cashier') return reply.status(403).send({ error: 'Cashiers cannot create invoices' });

    const body = request.body as any;
    const { customerName, customerPhone, customerEmail, items, subtotal, taxAmount, discountAmount, total, dueDate } = body;

    // Generate invoice number
    const existing = db.select().from(invoices).where(eq(invoices.tenantId, tenantId!)).all();
    const count = existing.length;
    const year = new Date().getFullYear();
    const invoiceNumber = `INV-${year}-${String(count + 1).padStart(5, '0')}`;

    const id = crypto.randomUUID();
    db.insert(invoices).values({
      id,
      tenantId: tenantId!,
      invoiceNumber,
      customerName,
      customerPhone: customerPhone || null,
      customerEmail: customerEmail || null,
      items: JSON.stringify(items),
      subtotal,
      taxAmount: taxAmount || 0,
      discountAmount: discountAmount || 0,
      total,
      dueDate: new Date(dueDate),
      status: 'draft',
      createdAt: new Date(),
    }).run();

    const invoice = db.select().from(invoices).where(eq(invoices.id, id)).get();
    return reply.status(201).send(invoice);
  });

  // GET /invoices/:id
  fastify.get('/:id', { preHandler }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    const invoice = db.select().from(invoices).where(eq(invoices.id, request.params.id)).get();
    if (!invoice) return reply.status(404).send({ error: 'Invoice not found' });
    if (role !== 'super_admin' && invoice.tenantId !== tenantId) return reply.status(403).send({ error: 'Forbidden' });

    const tenant = db.select().from(tenants).where(eq(tenants.id, invoice.tenantId)).get();
    return reply.send({ ...invoice, tenant });
  });

  // POST /invoices/:id/send-whatsapp
  fastify.post('/:id/send-whatsapp', { preHandler }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    if (role === 'cashier') return reply.status(403).send({ error: 'Cashiers cannot send invoices' });

    const invoice = db.select().from(invoices).where(eq(invoices.id, request.params.id)).get();
    if (!invoice) return reply.status(404).send({ error: 'Invoice not found' });
    if (role !== 'super_admin' && invoice.tenantId !== tenantId) return reply.status(403).send({ error: 'Forbidden' });

    const tenant = db.select().from(tenants).where(eq(tenants.id, invoice.tenantId)).get();
    if (!tenant) return reply.status(404).send({ error: 'Tenant not found' });

    if (!invoice.customerPhone) {
      return reply.status(400).send({ error: 'Customer phone number is required' });
    }

    // Format phone number (ensure 628xx format)
    let phone = invoice.customerPhone.replace(/\D/g, '');
    if (!phone.startsWith('62') && !phone.startsWith('0')) {
      phone = '0' + phone;
    }
    if (phone.startsWith('0')) {
      phone = '62' + phone.substring(1);
    }

    const items = JSON.parse(invoice.items as string);
    const itemsList = items.map((i: any) => `• ${i.name} x${i.qty} = Rp ${i.subtotal.toLocaleString('id-ID')}`).join('\n');

    const message = `📄 *Invoice ${invoice.invoiceNumber}*\n\n` +
      `From: *${tenant.name}*\n\n` +
      `Dear *${invoice.customerName}*,\n\n` +
      `${itemsList}\n\n` +
      `────────────────────\n` +
      `Subtotal: Rp ${invoice.subtotal.toLocaleString('id-ID')}\n` +
      `Pajak (PPN ${tenant.taxRate}%): Rp ${invoice.taxAmount.toLocaleString('id-ID')}\n` +
      `Diskon: Rp ${invoice.discountAmount.toLocaleString('id-ID')}\n` +
      `*TOTAL: Rp ${invoice.total.toLocaleString('id-ID')}*\n` +
      `────────────────────\n\n` +
      `Due Date: ${new Date(invoice.dueDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}\n\n` +
      `Bayar sekarang: ${tenant.whatsapp ? 'Hubungi ' + tenant.whatsapp : 'hubungi toko'}\n\n` +
      `Terima kasih! 🙏`;

    try {
      const result = await sendWhatsApp('62' + phone.substring(1), message);
      db.update(invoices).set({ status: 'sent', whatsappMsgId: result.messageId } as any)
        .where(eq(invoices.id, request.params.id)).run();
      return reply.send({ success: true, messageId: result.messageId });
    } catch (err: any) {
      return reply.status(500).send({ error: 'Failed to send WhatsApp', details: err.message });
    }
  });
}
