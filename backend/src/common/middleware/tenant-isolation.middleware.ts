import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

export interface RequestWithTenant extends Request {
  tenant_id?: string;
  user?: {
    id: string;
    email: string;
    tenant_id: string | null;
    role: string;
  };
}

@Injectable()
export class TenantIsolationMiddleware implements NestMiddleware {
  use(req: RequestWithTenant, _res: Response, next: NextFunction) {
    // Extract tenant_id from authenticated user (set by JWT strategy)
    if (req.user && req.user.tenant_id) {
      req.tenant_id = req.user.tenant_id;
    }

    next();
  }
}
