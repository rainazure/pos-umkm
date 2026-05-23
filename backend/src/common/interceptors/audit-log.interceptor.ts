import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * Field sensitif yang harus dihapus sebelum disimpan ke audit log
 */
const SENSITIVE_FIELDS = [
  'password',
  'confirm_password',
  'confirmPassword',
  'token',
  'access_token',
  'refresh_token',
  'secret',
  'api_key',
  'apiKey',
  'encryption_key',
  'x-confirm-password',
];

/**
 * Sanitasi body request: hapus field sensitif sebelum disimpan
 */
function sanitizeBody(body: unknown): unknown {
  if (!body || typeof body !== 'object') {
    return body;
  }

  if (Array.isArray(body)) {
    return body.map((item) => sanitizeBody(item));
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body as Record<string, unknown>)) {
    if (SENSITIVE_FIELDS.includes(key.toLowerCase())) {
      sanitized[key] = '[DISENSOR]';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeBody(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const method = request.method;

    // Hanya log operasi yang mengubah data
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return next.handle();
    }

    const user = request.user;
    const tenantId = user?.tenant_id;
    const userId = user?.id;

    if (!tenantId) {
      return next.handle();
    }

    const handler = context.getHandler().name;
    const controller = context.getClass().name;

    return next.handle().pipe(
      tap(async (responseData) => {
        try {
          const statusCode = response.statusCode;
          const sanitizedBody = sanitizeBody(request.body);

          await this.prisma.auditLog.create({
            data: {
              tenant_id: tenantId,
              user_id: userId,
              action: `${method} ${handler}`,
              entity: controller.replace('Controller', ''),
              entity_id: (responseData as Record<string, unknown>)?.id as string || null,
              new_values: JSON.stringify({
                body: sanitizedBody,
                status_code: statusCode,
              }),
              ip_address: request.ip,
              user_agent: request.headers?.['user-agent'],
            },
          });
        } catch (error) {
          // Log kegagalan audit write (jangan swallow secara diam)
          console.warn(
            `[AUDIT] Gagal menyimpan audit log: ${error instanceof Error ? error.message : 'Unknown error'}`,
          );
        }
      }),
    );
  }
}
