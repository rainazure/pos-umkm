import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { db } from '../db/index.js';
import { transactions, transactionItems, products, promos, tenants } from '../db/schema.js';
import { eq, and, desc } from 'drizzle-orm';
import { generateReceipt } from '../lib/receipt.js';

export default async function transactionRoutes(fastify: FastifyInstance) {
  const preHandler = async (req: FastifyRequest, rep: FastifyReply) => {
    try { await req.jwtVerify(); } catch { rep.status(401).send({ error: 'Unauthorized' }); }
  };

  // GET /transactions
  fastify.get('/', { preHandler }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    const { page = '1', limit = '50', status, from, to } = request.query as any;

    const pageNum = parseInt(page);
    const limitNum = Math.min(parseInt(limit), 100);
    const offset = (pageNum - 1) * limitNum;

    let conditions: any[] = [];
    if (role !== 'super_admin') conditions.push(eq(transactions.tenantId, tenantId!));
    if (status) conditions.push(eq(transactions.status, status));
    if (from || to) {
      // date filtering handled in memory for simplicity
    }

    const allTxns = db.select().from(transactions)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(transactions.createdAt))
      .all()
      .filter(t => {
        if (from && new Date(t.createdAt) < new Date(from)) return false;
        if (to && new Date(t.createdAt) > new Date(to)) return false;
        return true;
      });

    const total = allTxns.length;
    const items = allTxns.slice(offset, offset + limitNum).map(t => {
      const items = db.select().from(transactionItems).where(eq(transactionItems.transactionId, t.id)).all();
      return { ...t, items };
    });

    return reply.send({ items, total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) });
  });

  // GET /transactions/:id
  fastify.get('/:id', { preHandler }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    const txn = db.select().from(transactions).where(eq(transactions.id, request.params.id)).get();
    if (!txn) return reply.status(404).send({ error: 'Transaction not found' });
    if (role !== 'super_admin' && txn.tenantId !== tenantId) return reply.status(403).send({ error: 'Forbidden' });

    const items = db.select().from(transactionItems).where(eq(transactionItems.transactionId, txn.id)).all();
    return reply.send({ ...txn, items });
  });

  // POST /transactions
  fastify.post('/', { preHandler }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { tenantId, role, id: userId } = request.user;
    const body = request.body as any;

    const { items, customerName, customerPhone, paymentMethod, paidAmount, promoCode, notes } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return reply.status(400).send({ error: 'Items are required' });
    }

    if (!['cash', 'qris'].includes(paymentMethod)) {
      return reply.status(400).send({ error: 'Invalid payment method' });
    }

    const tenant = db.select().from(tenants).where(eq(tenants.id, tenantId!)).get();
    if (!tenant) return reply.status(404).send({ error: 'Tenant not found' });

    // Count existing transactions for receipt number
    const existingTxns = db.select().from(transactions).where(eq(transactions.tenantId, tenantId!)).all();
    const count = existingTxns.length;
    const year = new Date().getFullYear();
    const receiptNumber = `TRX-${year}-${String(count + 1).padStart(5, '0')}`;

    let subtotal = 0;
    const processedItems: any[] = [];

    for (const item of items) {
      const product = item.productId ? db.select().from(products).where(eq(products.id, item.productId)).get() : null;
      const price = product?.price || item.price;
      const qty = parseFloat(item.quantity) || 1;
      const itemSubtotal = price * qty - (item.discount || 0);
      subtotal += itemSubtotal;

      processedItems.push({
        id: crypto.randomUUID(),
        productId: item.productId || null,
        productName: product?.name || item.name || 'Unknown',
        price,
        quantity: qty,
        unit: product?.unit || 'pcs',
        discount: item.discount || 0,
        subtotal: itemSubtotal,
      });
    }

    // Apply promo
    let discountAmount = 0;
    let promo = null;
    if (promoCode) {
      promo = db.select().from(promos).where(
        and(
          eq(promos.code, promoCode.toUpperCase()),
          eq(promos.tenantId, tenantId!),
          eq(promos.isActive, true)
        )
      ).get();

      if (promo) {
        const now = Date.now();
        if (promo.startDate && promo.endDate && 
            now >= new Date(promo.startDate).getTime() && now <= new Date(promo.endDate).getTime()) {
          if (!promo.usageLimit || promo.usedCount < promo.usageLimit) {
            if (subtotal >= (promo.minTransaction || 0)) {
              if (promo.type === 'percent') {
                discountAmount = subtotal * (promo.value / 100);
                if (promo.maxDiscount) discountAmount = Math.min(discountAmount, promo.maxDiscount);
              } else if (promo.type === 'fixed') {
                discountAmount = promo.value;
              }
            }
          }
        }
      }
    }

    const taxableAmount = subtotal - discountAmount;
    const taxRate = tenant.taxRate || 11;
    const taxAmount = taxableAmount * (taxRate / 100);
    const total = taxableAmount + taxAmount;

    const now = new Date();
    const txnId = crypto.randomUUID();

    db.insert(transactions).values({
      id: txnId,
      tenantId: tenantId!,
      receiptNumber,
      cashierId: userId,
      customerName: customerName || null,
      customerPhone: customerPhone || null,
      subtotal,
      taxAmount,
      discountAmount,
      total,
      paymentMethod,
      paidAmount: paidAmount || null,
      changeAmount: paidAmount ? paidAmount - total : null,
      status: 'completed',
      notes: notes || null,
      promoCode: promoCode || null,
      createdAt: now,
    }).run();

    for (const item of processedItems) {
      db.insert(transactionItems).values({ ...item, transactionId: txnId }).run();
    }

    // Update promo usage count
    if (promo) {
      db.update(promos).set({ usedCount: (promo.usedCount || 0) + 1 }).where(eq(promos.id, promo.id)).run();
    }

    const txn = db.select().from(transactions).where(eq(transactions.id, txnId)).get();
    const savedItems = db.select().from(transactionItems).where(eq(transactionItems.transactionId, txnId)).all();

    return reply.status(201).send({ ...txn, items: savedItems });
  });

  // GET /transactions/:id/receipt
  fastify.get('/:id/receipt', { preHandler }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    const txn = db.select().from(transactions).where(eq(transactions.id, request.params.id)).get();
    if (!txn) return reply.status(404).send({ error: 'Transaction not found' });
    if (role !== 'super_admin' && txn.tenantId !== tenantId) return reply.status(403).send({ error: 'Forbidden' });

    const items = db.select().from(transactionItems).where(eq(transactionItems.transactionId, txn.id)).all();
    const tenant = db.select().from(tenants).where(eq(tenants.id, txn.tenantId)).get();

    const html = generateReceipt(txn, items, tenant!);
    return reply.type('text/html').send(html);
  });

  // POST /transactions/:id/refund
  fastify.post('/:id/refund', { preHandler }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    if (role === 'cashier') return reply.status(403).send({ error: 'Cashiers cannot refund' });

    const txn = db.select().from(transactions).where(eq(transactions.id, request.params.id)).get();
    if (!txn) return reply.status(404).send({ error: 'Transaction not found' });
    if (role !== 'super_admin' && txn.tenantId !== tenantId) return reply.status(403).send({ error: 'Forbidden' });
    if (txn.status === 'refunded') return reply.status(400).send({ error: 'Already refunded' });

    db.update(transactions)
      .set({ status: 'refunded', updatedAt: new Date() } as any)
      .where(eq(transactions.id, request.params.id))
      .run();

    const updated = db.select().from(transactions).where(eq(transactions.id, request.params.id)).get();
    return reply.send(updated);
  });
}
