import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { db } from '../db/index.js';
import { promos } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';

export default async function promosRoutes(fastify: FastifyInstance) {
  const preHandler = async (req: FastifyRequest, rep: FastifyReply) => {
    try { await req.jwtVerify(); } catch { rep.status(401).send({ error: 'Unauthorized' }); }
  };

  // GET /promos
  fastify.get('/', { preHandler }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    let items;
    if (role === 'super_admin') {
      items = db.select().from(promos).all();
    } else {
      items = db.select().from(promos).where(eq(promos.tenantId, tenantId!)).all();
    }
    return reply.send({ items });
  });

  // POST /promos
  fastify.post('/', { preHandler }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    if (role === 'cashier') return reply.status(403).send({ error: 'Cashiers cannot create promos' });

    const body = request.body as any;
    const id = crypto.randomUUID();

    db.insert(promos).values({
      id,
      tenantId: tenantId!,
      code: (body.code || '').toUpperCase(),
      name: body.name,
      type: body.type,
      value: body.value,
      minTransaction: body.minTransaction || 0,
      maxDiscount: body.maxDiscount || null,
      startDate: new Date(body.startDate),
      endDate: new Date(body.endDate),
      usageLimit: body.usageLimit || null,
      usedCount: 0,
      isActive: true,
      createdAt: new Date(),
    }).run();

    const promo = db.select().from(promos).where(eq(promos.id, id)).get();
    return reply.status(201).send(promo);
  });

  // PUT /promos/:id
  fastify.put('/:id', { preHandler }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    if (role === 'cashier') return reply.status(403).send({ error: 'Cashiers cannot update promos' });

    const existing = db.select().from(promos).where(eq(promos.id, request.params.id)).get();
    if (!existing) return reply.status(404).send({ error: 'Promo not found' });
    if (role !== 'super_admin' && existing.tenantId !== tenantId) return reply.status(403).send({ error: 'Forbidden' });

    const body = request.body as any;
    db.update(promos).set({
      name: body.name ?? existing.name,
      type: body.type ?? existing.type,
      value: body.value ?? existing.value,
      minTransaction: body.minTransaction ?? existing.minTransaction,
      maxDiscount: body.maxDiscount ?? existing.maxDiscount,
      startDate: body.startDate ? new Date(body.startDate) : existing.startDate,
      endDate: body.endDate ? new Date(body.endDate) : existing.endDate,
      usageLimit: body.usageLimit ?? existing.usageLimit,
      isActive: body.isActive ?? existing.isActive,
    }).where(eq(promos.id, request.params.id)).run();

    const updated = db.select().from(promos).where(eq(promos.id, request.params.id)).get();
    return reply.send(updated);
  });

  // DELETE /promos/:id
  fastify.delete('/:id', { preHandler }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    if (role === 'cashier') return reply.status(403).send({ error: 'Cashiers cannot delete promos' });

    const existing = db.select().from(promos).where(eq(promos.id, request.params.id)).get();
    if (!existing) return reply.status(404).send({ error: 'Promo not found' });
    if (role !== 'super_admin' && existing.tenantId !== tenantId) return reply.status(403).send({ error: 'Forbidden' });

    db.delete(promos).where(eq(promos.id, request.params.id)).run();
    return reply.status(204).send();
  });

  // POST /promos/validate
  fastify.post('/validate', { preHandler }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { tenantId } = request.user;
    const { code, subtotal } = request.body as { code: string; subtotal: number };

    const promo = db.select().from(promos).where(
      and(
        eq(promos.code, code.toUpperCase()),
        eq(promos.tenantId, tenantId!),
        eq(promos.isActive, true)
      )
    ).get();

    if (!promo) {
      return reply.status(404).send({ valid: false, message: 'Promo code not found' });
    }

    const now = Date.now();
    const startTime = promo.startDate ? new Date(promo.startDate).getTime() : 0;
    const endTime = promo.endDate ? new Date(promo.endDate).getTime() : Infinity;

    if (now < startTime) {
      return reply.send({ valid: false, message: 'Promo not started yet' });
    }
    if (now > endTime) {
      return reply.send({ valid: false, message: 'Promo has expired' });
    }
    if (promo.usageLimit && (promo.usedCount || 0) >= promo.usageLimit) {
      return reply.send({ valid: false, message: 'Promo usage limit reached' });
    }
    if (promo.minTransaction && subtotal < promo.minTransaction) {
      return reply.send({ valid: false, message: `Minimum transaction Rp ${promo.minTransaction.toLocaleString('id-ID')}` });
    }

    let discount = 0;
    if (promo.type === 'percent') {
      discount = subtotal * (promo.value / 100);
      if (promo.maxDiscount) discount = Math.min(discount, promo.maxDiscount);
    } else if (promo.type === 'fixed') {
      discount = promo.value;
    }

    return reply.send({ valid: true, promo, discount: Math.round(discount) });
  });
}
