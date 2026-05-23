import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export type SecurityEventType =
  | 'login_gagal'
  | 'login_berhasil'
  | 'akun_dikunci'
  | 'ip_mencurigakan'
  | 'webhook_gagal'
  | 'webhook_berhasil'
  | 'akses_ditolak'
  | 'token_invalid'
  | 'aksi_sensitif_gagal'
  | 'aksi_sensitif_berhasil'
  | 'upload_ditolak'
  | 'rate_limit_exceeded'
  | 'sql_injection_terdeteksi';

export type SecuritySeverity = 'info' | 'warning' | 'critical';

export interface SecurityEventData {
  event_type: SecurityEventType;
  severity: SecuritySeverity;
  ip_address?: string;
  user_agent?: string;
  user_id?: string;
  tenant_id?: string;
  details?: string;
}

/**
 * Service untuk logging event keamanan.
 * Menyimpan ke tabel security_logs untuk audit dan monitoring.
 */
@Injectable()
export class SecurityLoggerService {
  constructor(private prisma: PrismaService) {}

  /**
   * Log event keamanan
   */
  async log(data: SecurityEventData): Promise<void> {
    try {
      await this.prisma.securityLog.create({
        data: {
          event_type: data.event_type,
          severity: data.severity,
          ip_address: data.ip_address,
          user_agent: data.user_agent,
          user_id: data.user_id,
          tenant_id: data.tenant_id,
          details: data.details,
        },
      });
    } catch (error) {
      // Jangan sampai logging gagal merusak flow utama
      console.warn(
        `[SECURITY LOG] Gagal menyimpan log keamanan: ${error instanceof Error ? error.message : 'Unknown'}`,
      );
    }

    // Log ke console juga untuk monitoring real-time
    const prefix = data.severity === 'critical'
      ? '[KEAMANAN KRITIS]'
      : data.severity === 'warning'
        ? '[KEAMANAN PERINGATAN]'
        : '[KEAMANAN]';

    console.log(
      `${prefix} ${data.event_type} | user=${data.user_id || '-'} | tenant=${data.tenant_id || '-'} | ip=${data.ip_address || '-'} | ${data.details || ''}`,
    );
  }

  /**
   * Shortcut: Log login gagal
   */
  async logFailedLogin(email: string, ip?: string, userAgent?: string): Promise<void> {
    await this.log({
      event_type: 'login_gagal',
      severity: 'warning',
      ip_address: ip,
      user_agent: userAgent,
      details: `Email: ${email}`,
    });
  }

  /**
   * Shortcut: Log akun dikunci
   */
  async logAccountLocked(email: string, duration: string, ip?: string): Promise<void> {
    await this.log({
      event_type: 'akun_dikunci',
      severity: 'critical',
      ip_address: ip,
      details: `Email: ${email}, Durasi: ${duration}`,
    });
  }

  /**
   * Shortcut: Log akses ditolak
   */
  async logAccessDenied(userId: string, resource: string, ip?: string, tenantId?: string): Promise<void> {
    await this.log({
      event_type: 'akses_ditolak',
      severity: 'warning',
      ip_address: ip,
      user_id: userId,
      tenant_id: tenantId,
      details: `Resource: ${resource}`,
    });
  }

  /**
   * Shortcut: Log webhook
   */
  async logWebhook(
    success: boolean,
    provider: string,
    ip?: string,
    details?: string,
  ): Promise<void> {
    await this.log({
      event_type: success ? 'webhook_berhasil' : 'webhook_gagal',
      severity: success ? 'info' : 'warning',
      ip_address: ip,
      details: `Provider: ${provider}. ${details || ''}`,
    });
  }
}
