import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return false;
    }

    // super_admin can access without tenant
    if (user.role === 'super_admin') {
      return true;
    }

    if (!user.tenant_id) {
      throw new ForbiddenException('Tenant context is required');
    }

    // Inject tenant_id into request for downstream use
    request.tenant_id = user.tenant_id;
    return true;
  }
}
