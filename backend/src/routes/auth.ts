import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import bcrypt from 'bcryptjs';
import { db } from '../db/index.js';
import { tenants, users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { config } from '../config/index.js';

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .substring(0, 63);
}

function generateReceiptNumber(tenantId: string, count: number): string {
  const year = new Date().getFullYear();
  const seq = String(count + 1).padStart(5, '0');
  return `TRX-${year}-${seq}`;
}

export default async function authRoutes(fastify: FastifyInstance) {
  // POST /auth/register
  fastify.post('/register', async (request: FastifyRequest, reply: FastifyReply) => {
    const { email, password, name, tenantName, tenantSlug, phone } = request.body as {
      email: string;
      password: string;
      name: string;
      tenantName: string;
      tenantSlug?: string;
      phone?: string;
    };

    if (!email || !password || !name || !tenantName) {
      return reply.status(400).send({ error: 'Missing required fields' });
    }

    if (password.length < 6) {
      return reply.status(400).send({ error: 'Password must be at least 6 characters' });
    }

    // Check if email already exists
    const existing = db.select().from(users).where(eq(users.email, email)).get();
    if (existing) {
      return reply.status(409).send({ error: 'Email already registered' });
    }

    const slug = tenantSlug || generateSlug(tenantName);
    const slugExists = db.select().from(tenants).where(eq(tenants.slug, slug)).get();
    if (slugExists) {
      return reply.status(409).send({ error: 'Store slug already taken' });
    }

    const now = new Date();
    const tenantId = crypto.randomUUID();
    const userId = crypto.randomUUID();
    const passwordHash = bcrypt.hashSync(password, 10);

    // Create tenant
    db.insert(tenants).values({
      id: tenantId,
      slug,
      name: tenantName,
      ownerName: name,
      ownerEmail: email,
      ownerPhone: phone || null,
      plan: 'free',
      taxRate: 11.0,
      createdAt: now,
      updatedAt: now,
    }).run();

    // Create owner user
    db.insert(users).values({
      id: userId,
      tenantId,
      role: 'owner',
      name,
      email,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    }).run();

    const token = fastify.jwt.sign({
      id: userId,
      email,
      role: 'owner',
      tenantId,
    });

    return reply.status(201).send({
      message: 'Registration successful',
      token,
      user: { id: userId, email, name, role: 'owner' },
      tenant: { id: tenantId, slug, name: tenantName, plan: 'free' },
    });
  });

  // POST /auth/login
  fastify.post('/login', async (request: FastifyRequest, reply: FastifyReply) => {
    const { email, password } = request.body as { email: string; password: string };

    const user = db.select().from(users).where(eq(users.email, email)).get();
    if (!user) {
      return reply.status(401).send({ error: 'Invalid email or password' });
    }

    const valid = bcrypt.compareSync(password, user.passwordHash);
    if (!valid) {
      return reply.status(401).send({ error: 'Invalid email or password' });
    }

    const token = fastify.jwt.sign({
      id: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    });

    return reply.send({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  });

  // GET /auth/me
  fastify.get('/me', { preHandler: async (req, rep) => {
    try { await req.jwtVerify(); } catch { return rep.status(401).send({ error: 'Unauthorized' }); }
  } }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.user;
    const user = db.select().from(users).where(eq(users.id, id)).get();
    if (!user) return reply.status(404).send({ error: 'User not found' });

    let tenant = null;
    if (user.tenantId) {
      tenant = db.select().from(tenants).where(eq(tenants.id, user.tenantId)).get();
    }

    return reply.send({
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      tenant,
    });
  });
}
