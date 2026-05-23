import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class SecurityHeadersMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Cegah MIME-type sniffing
    res.setHeader('X-Content-Type-Options', 'nosniff');

    // Cegah clickjacking
    res.setHeader('X-Frame-Options', 'DENY');

    // XSS protection (untuk browser lama)
    res.setHeader('X-XSS-Protection', '1; mode=block');

    // Force HTTPS
    res.setHeader(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains',
    );

    // Referrer policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    // Permissions policy - batasi akses fitur browser
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()',
    );

    // Hapus header X-Powered-By
    res.removeHeader('X-Powered-By');

    next();
  }
}
