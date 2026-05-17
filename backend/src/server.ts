import { buildApp } from './app.js';
import { config } from './config/index.js';
import { db } from './db/index.js';
import { tenants, users } from './db/schema.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function ensureSuperAdmin() {
  const { admin } = config;
  
  // Check if super admin exists
  let adminUser = db.select().from(users).where(eq(users.email, admin.email)).get();
  
  if (!adminUser) {
    const now = new Date();
    const adminId = crypto.randomUUID();
    const tenantId = crypto.randomUUID();
    const passwordHash = bcrypt.hashSync(admin.password, 10);

    // Create system tenant for super admin
    db.insert(tenants).values({
      id: tenantId,
      slug: 'kasirumkm-system',
      name: 'KasirUMKM Platform',
      ownerName: 'Super Admin',
      ownerEmail: admin.email,
      plan: 'enterprise',
      taxRate: 11.0,
      createdAt: now,
      updatedAt: now,
    }).run();

    // Create super admin user
    db.insert(users).values({
      id: adminId,
      tenantId,
      role: 'super_admin',
      name: 'Super Admin',
      email: admin.email,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    }).run();

    console.log(`[Setup] Super admin created: ${admin.email} / ${admin.password}`);
  }
}

async function main() {
  // Ensure super admin exists
  await ensureSuperAdmin();

  // Build and start app
  const app = await buildApp();

  try {
    const address = await app.listen({ port: config.port, host: '0.0.0.0' });
    console.log(`🚀 KasirUMKM API running at ${address}`);
    console.log(`📖 Health check: ${address}/health`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }

  // Graceful shutdown
  const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
  signals.forEach(sig => {
    process.on(sig, async () => {
      console.log(`\n${sig} received. Shutting down gracefully...`);
      await app.close();
      process.exit(0);
    });
  });
}

main().catch(console.error);
