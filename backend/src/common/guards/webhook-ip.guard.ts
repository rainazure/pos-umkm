import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Guard untuk memvalidasi IP address pada endpoint webhook.
 * Hanya mengizinkan IP yang terdaftar di env WEBHOOK_ALLOWED_IPS.
 * Jika WEBHOOK_ALLOWED_IPS kosong, semua IP diizinkan (untuk development).
 */
@Injectable()
export class WebhookIpGuard implements CanActivate {
  private allowedIps: string[];

  constructor(private configService: ConfigService) {
    const ipsString = this.configService.get<string>('security.webhookAllowedIps') || '';
    this.allowedIps = ipsString
      .split(',')
      .map((ip) => ip.trim())
      .filter(Boolean);
  }

  canActivate(context: ExecutionContext): boolean {
    // Jika tidak ada IP yang dikonfigurasi, izinkan semua (mode development)
    if (this.allowedIps.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const clientIp = this.getClientIp(request);

    if (!clientIp || !this.allowedIps.includes(clientIp)) {
      console.warn(
        `[KEAMANAN] Webhook ditolak dari IP: ${clientIp}. IP yang diizinkan: ${this.allowedIps.join(', ')}`,
      );
      throw new ForbiddenException('IP address tidak diizinkan untuk webhook');
    }

    return true;
  }

  private getClientIp(request: { ip?: string; headers?: Record<string, string | string[]> }): string {
    // Cek X-Forwarded-For header (jika di belakang proxy/load balancer)
    const forwardedFor = request.headers?.['x-forwarded-for'];
    if (forwardedFor) {
      const ip = Array.isArray(forwardedFor)
        ? forwardedFor[0]
        : forwardedFor.split(',')[0];
      return ip.trim();
    }

    return request.ip || '';
  }
}
