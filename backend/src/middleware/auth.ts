import type { FastifyRequest, FastifyReply } from 'fastify';
import type { users } from '../db/schema.js';

declare module '@fastify/jwt' {
  interface FastifyJWT {
    user: {
      id: string;
      email: string;
      role: 'owner' | 'cashier' | 'super_admin';
      tenantId: string | null;
    };
  }
}

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.status(401).send({ error: 'Unauthorized', message: 'Invalid or expired token' });
  }
}

export function requireRole(...roles: Array<'owner' | 'cashier' | 'super_admin'>) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    await request.jwtVerify();
    const { role, tenantId } = request.user;
    
    if (!roles.includes(role)) {
      return reply.status(403).send({ 
        error: 'Forbidden', 
        message: `Requires one of roles: ${roles.join(', ')}` 
      });
    }
  };
}

// Check that user belongs to the tenant they're trying to access
export async function requireTenant(
  request: FastifyRequest & { params: { tenantId?: string } },
  reply: FastifyReply
) {
  await request.jwtVerify();
  const { role, tenantId } = request.user;
  
  if (role === 'super_admin') return; // super admin can access all tenants
  
  const requestedTenant = request.params.tenantId;
  if (requestedTenant && tenantId !== requestedTenant) {
    return reply.status(403).send({ 
      error: 'Forbidden', 
      message: 'You do not have access to this tenant' 
    });
  }
}
