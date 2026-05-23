import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;

    // Only log mutating operations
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
      tap(async (response) => {
        try {
          await this.prisma.auditLog.create({
            data: {
              tenant_id: tenantId,
              user_id: userId,
              action: `${method} ${handler}`,
              entity: controller.replace('Controller', ''),
              entity_id: (response as Record<string, unknown>)?.id as string || null,
              new_values: JSON.stringify(request.body),
              ip_address: request.ip,
              user_agent: request.headers?.['user-agent'],
            },
          });
        } catch {
          // Silently fail audit logging to not break the request
        }
      }),
    );
  }
}
