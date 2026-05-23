import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentProviderInterface } from './payment-provider.interface';
import * as crypto from 'crypto';

@Injectable()
export class XenditProvider implements PaymentProviderInterface {
  private readonly apiKey: string;
  private readonly webhookToken: string;
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('XENDIT_API_KEY', '');
    this.webhookToken = this.configService.get<string>('XENDIT_WEBHOOK_TOKEN', '');
    this.baseUrl = 'https://api.xendit.co';
  }

  async buatQris(amount: number, orderId: string): Promise<{ qrString: string; externalId: string }> {
    try {
      const auth = Buffer.from(`${this.apiKey}:`).toString('base64');
      const response = await fetch(`${this.baseUrl}/qr_codes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${auth}`,
        },
        body: JSON.stringify({
          reference_id: orderId,
          type: 'DYNAMIC',
          currency: 'IDR',
          amount,
        }),
      });

      const data = (await response.json()) as Record<string, unknown>;

      return {
        qrString: (data.qr_string as string) ?? '',
        externalId: (data.id as string) ?? orderId,
      };
    } catch {
      return { qrString: '', externalId: orderId };
    }
  }

  async cekStatus(externalId: string): Promise<{ status: string; paidAt?: string }> {
    try {
      const auth = Buffer.from(`${this.apiKey}:`).toString('base64');
      const response = await fetch(`${this.baseUrl}/qr_codes/${externalId}`, {
        headers: { Authorization: `Basic ${auth}` },
      });

      const data = (await response.json()) as Record<string, unknown>;
      return {
        status: (data.status as string) ?? 'unknown',
      };
    } catch {
      return { status: 'unknown' };
    }
  }

  verifikasiWebhook(payload: Record<string, unknown>, signature: string): boolean {
    const computedSignature = crypto
      .createHmac('sha256', this.webhookToken)
      .update(JSON.stringify(payload))
      .digest('hex');

    return computedSignature === signature;
  }
}
