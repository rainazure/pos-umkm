import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import { config } from './config/index.js';
import authRoutes from './routes/auth.js';
import productsRoutes from './routes/products.js';
import transactionRoutes from './routes/transactions.js';
import promosRoutes from './routes/promos.js';
import invoicesRoutes from './routes/invoices.js';
import publicRoutes from './routes/public.js';
import { db } from './db/index.js';
import { tenants } from './db/schema.js';
import { eq } from 'drizzle-orm';
import { createSnapToken } from './lib/qris.js';

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: config.nodeEnv === 'production' ? 'warn' : 'info',
    },
  });

  await app.register(cors, {
    origin: true,
    credentials: true,
  });

  await app.register(jwt, {
    secret: config.jwt.secret,
    sign: { expiresIn: config.jwt.expiresIn },
  });

  await app.register(multipart, {
    limits: { fileSize: config.upload.maxSize },
  });

  // Health check
  app.get('/health', async () => ({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'KasirUMKM API v0.1.0'
  }));

  // Routes
  await app.register(authRoutes, { prefix: '/api/v1/auth' });
  await app.register(productsRoutes, { prefix: '/api/v1/products' });
  await app.register(transactionRoutes, { prefix: '/api/v1/transactions' });
  await app.register(promosRoutes, { prefix: '/api/v1/promos' });
  await app.register(invoicesRoutes, { prefix: '/api/v1/invoices' });
  await app.register(publicRoutes, { prefix: '/api/v1/public' });

  // QRIS payment route
  app.post('/api/v1/payments/qris/create', async (request: any, reply) => {
    try { await request.jwtVerify(); } catch { return reply.status(401).send({ error: 'Unauthorized' }); }

    const { amount, orderId, customerEmail } = request.body as any;
    const tenant = db.select().from(tenants).where(eq(tenants.id, request.user.tenantId)).get();
    if (!tenant) return reply.status(404).send({ error: 'Tenant not found' });

    try {
      const result = await createSnapToken(amount, orderId, customerEmail, tenant);
      return reply.send(result);
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // Midtrans webhook (no auth - Midtrans calls this)
  app.post('/api/v1/payments/qris/webhook', async (request, reply) => {
    const notification = request.body as any;
    console.log('[QRIS Webhook]', JSON.stringify(notification));
    return reply.send({ received: true });
  });

  // Global error handler
  app.setErrorHandler((error, request, reply) => {
    app.log.error(error);
    
    if (error.validation) {
      return reply.status(400).send({
        error: 'Validation Error',
        message: error.message,
        details: error.validation,
      });
    }

    return reply.status(error.statusCode || 500).send({
      error: error.name || 'Internal Server Error',
      message: error.message,
    });
  });

  return app;
}
