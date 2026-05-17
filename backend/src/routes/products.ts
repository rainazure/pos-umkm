import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { db } from '../db/index.js';
import { products, categories, tenants } from '../db/schema.js';
import { eq, and, like, desc } from 'drizzle-orm';

export default async function productsRoutes(fastify: FastifyInstance) {
  const preHandler = async (req: FastifyRequest, rep: FastifyReply) => {
    try { await req.jwtVerify(); } catch { rep.status(401).send({ error: 'Unauthorized' }); }
  };

  // GET /products
  fastify.get('/', { preHandler }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    const { page = '1', limit = '50', category, search, active } = request.query as {
      page?: string; limit?: string; category?: string; search?: string; active?: string;
    };

    const pageNum = parseInt(page);
    const limitNum = Math.min(parseInt(limit), 100);
    const offset = (pageNum - 1) * limitNum;

    let conditions: any[] = [];
    if (role !== 'super_admin') {
      conditions.push(eq(products.tenantId, tenantId!));
    }
    if (category) conditions.push(eq(products.categoryId, category));
    if (search) conditions.push(like(products.name, `%${search}%`));
    if (active !== undefined) conditions.push(eq(products.isActive, active === 'true'));

    const allProducts = db.select().from(products)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(products.createdAt))
      .all();

    const total = allProducts.length;
    const items = allProducts.slice(offset, offset + limitNum);

    return reply.send({
      items,
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    });
  });

  // GET /products/:id
  fastify.get('/:id', { preHandler }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    const product = db.select().from(products).where(eq(products.id, request.params.id)).get();

    if (!product) return reply.status(404).send({ error: 'Product not found' });
    if (role !== 'super_admin' && product.tenantId !== tenantId) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    return reply.send(product);
  });

  // POST /products
  fastify.post('/', { preHandler }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    if (role === 'cashier') return reply.status(403).send({ error: 'Cashiers cannot create products' });

    const body = request.body as any;
    const now = new Date();
    const id = crypto.randomUUID();

    // Check product limit for free tier
    if (role !== 'super_admin') {
      const tenant = db.select().from(tenants).where(eq(tenants.id, tenantId!)).get();
      const count = db.select().from(products).where(eq(products.tenantId, tenantId!)).all().length;
      if (tenant?.plan === 'free' && count >= 100) {
        return reply.status(403).send({ error: 'Free tier limited to 100 products. Upgrade to Starter.' });
      }
    }

    db.insert(products).values({
      id,
      tenantId: tenantId!,
      categoryId: body.categoryId || null,
      sku: body.sku || null,
      name: body.name,
      description: body.description || null,
      price: body.price,
      cost: body.cost || 0,
      stock: body.stock ?? 0,
      unit: body.unit || 'pcs',
      imageUrl: body.imageUrl || null,
      isActive: body.isActive !== false,
      createdAt: now,
      updatedAt: now,
    }).run();

    const product = db.select().from(products).where(eq(products.id, id)).get();
    return reply.status(201).send(product);
  });

  // PUT /products/:id
  fastify.put('/:id', { preHandler }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    if (role === 'cashier') return reply.status(403).send({ error: 'Cashiers cannot update products' });

    const body = request.body as any;
    const existing = db.select().from(products).where(eq(products.id, request.params.id)).get();
    if (!existing) return reply.status(404).send({ error: 'Product not found' });
    if (role !== 'super_admin' && existing.tenantId !== tenantId) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    db.update(products)
      .set({
        name: body.name ?? existing.name,
        categoryId: body.categoryId ?? existing.categoryId,
        sku: body.sku ?? existing.sku,
        description: body.description ?? existing.description,
        price: body.price ?? existing.price,
        cost: body.cost ?? existing.cost,
        stock: body.stock ?? existing.stock,
        unit: body.unit ?? existing.unit,
        imageUrl: body.imageUrl ?? existing.imageUrl,
        isActive: body.isActive ?? existing.isActive,
        updatedAt: new Date(),
      })
      .where(eq(products.id, request.params.id))
      .run();

    const updated = db.select().from(products).where(eq(products.id, request.params.id)).get();
    return reply.send(updated);
  });

  // DELETE /products/:id
  fastify.delete('/:id', { preHandler }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    if (role === 'cashier') return reply.status(403).send({ error: 'Cashiers cannot delete products' });

    const existing = db.select().from(products).where(eq(products.id, request.params.id)).get();
    if (!existing) return reply.status(404).send({ error: 'Product not found' });
    if (role !== 'super_admin' && existing.tenantId !== tenantId) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    db.delete(products).where(eq(products.id, request.params.id)).run();
    return reply.status(204).send();
  });

  // GET /products/categories (nested under products route)
  fastify.get('/categories/list', { preHandler }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    let items;
    if (role === 'super_admin') {
      items = db.select().from(categories).all();
    } else {
      items = db.select().from(categories).where(eq(categories.tenantId, tenantId!)).all();
    }
    return reply.send({ items });
  });

  // POST /products/categories
  fastify.post('/categories', { preHandler }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { tenantId, role } = request.user;
    if (role === 'cashier') return reply.status(403).send({ error: 'Cashiers cannot create categories' });

    const body = request.body as any;
    const id = crypto.randomUUID();
    db.insert(categories).values({
      id,
      tenantId: tenantId!,
      name: body.name,
      parentId: body.parentId || null,
      createdAt: new Date(),
    }).run();

    const cat = db.select().from(categories).where(eq(categories.id, id)).get();
    return reply.status(201).send(cat);
  });
}
