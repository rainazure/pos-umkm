import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { db } from '../db/index.js';
import { tenants, products } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';

export default async function publicRoutes(fastify: FastifyInstance) {
  // GET /public/:slug — tenant info + featured products
  fastify.get('/:slug', async (request: FastifyRequest<{ Params: { slug: string } }>, reply: FastifyReply) => {
    const { slug } = request.params;
    const tenant = db.select().from(tenants).where(eq(tenants.slug, slug)).get();

    if (!tenant) return reply.status(404).send({ error: 'Store not found' });

    const featuredProducts = db.select().from(products)
      .where(and(
        eq(products.tenantId, tenant.id),
        eq(products.isActive, true)
      ))
      .limit(20)
      .all();

    return reply.send({
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        address: tenant.address,
        phone: tenant.phone,
        whatsapp: tenant.whatsapp,
        logoUrl: tenant.logoUrl,
      },
      products: featuredProducts,
    });
  });

  // GET /public/:slug/products — full catalog
  fastify.get('/:slug/products', async (request: FastifyRequest<{ Params: { slug: string } }>, reply: FastifyReply) => {
    const { slug } = request.params;
    const { category, search, limit = '50' } = request.query as any;

    const tenant = db.select().from(tenants).where(eq(tenants.slug, slug)).get();
    if (!tenant) return reply.status(404).send({ error: 'Store not found' });

    let conditions: any[] = [
      eq(products.tenantId, tenant.id),
      eq(products.isActive, true),
    ];
    if (search) conditions.push(eq(products.name, `%${search}%`));
    if (category) conditions.push(eq(products.categoryId, category));

    const items = db.select().from(products)
      .where(and(...conditions))
      .limit(parseInt(limit))
      .all();

    return reply.send({ items });
  });

  // POST /public/:slug/checkout — WhatsApp checkout (no auth needed)
  fastify.post('/:slug/checkout', async (request: FastifyRequest<{ Params: { slug: string } }>, reply: FastifyReply) => {
    const { slug } = request.params;
    const { name, phone, items, notes } = request.body as any;

    const tenant = db.select().from(tenants).where(eq(tenants.slug, slug)).get();
    if (!tenant) return reply.status(404).send({ error: 'Store not found' });

    if (!items || items.length === 0) {
      return reply.status(400).send({ error: 'Items required' });
    }

    const itemsList = items.map((i: any) => 
      `• ${i.name} x${i.qty} = Rp ${(i.price * i.qty).toLocaleString('id-ID')}`
    ).join('\n');

    const total = items.reduce((sum: number, i: any) => sum + (i.price * i.qty), 0);

    let waPhone = tenant.whatsapp || tenant.phone || '';
    waPhone = waPhone.replace(/\D/g, '');

    const message = `🛒 *Pesanan Baru*\n\n` +
      `*From:* ${name}\n*Telepon:* ${phone}\n\n` +
      `*Pesanan:*\n${itemsList}\n\n` +
      `────────────────────\n` +
      `*Total: Rp ${total.toLocaleString('id-ID')}*\n` +
      `────────────────────\n\n` +
      `Notes: ${notes || '-'}\n\n` +
      `Mohon diproses, terima kasih! 🙏`;

    return reply.send({
      success: true,
      message,
      whatsappUrl: waPhone ? `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}` : null,
    });
  });
}
