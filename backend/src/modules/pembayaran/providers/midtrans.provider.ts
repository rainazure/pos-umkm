import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentProviderInterface } from './payment-provider.interface';
import * as crypto from 'crypto';

@Injectable()
export class MidtransProvider implements PaymentProviderInterface {
  private readonly serverKey: string;
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.serverKey = this.configService.get<string>('MIDTRANS_SERVER_KEY', '');
    const isProduction = this.configService.get<string>('MIDTRANS_ENV', 'sandbox') === 'production';
    this.baseUrl = isProduction
      ? 'https://api.midtrans.com'
      : 'https://api.sandbox.midtrans.com';
  }

  async buatQris(amount: number, orderId: string): Promise<{ qrString: string; externalId: string }> {
    try {
      const auth = Buffer.from(`${this.serverKey}:`).toString('base64');
      const response = await fetch(`${this.baseUrl}/v2/charge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${auth}`,
        },
        body: JSON.stringify({
          payment_type: 'qris',
          transaction_details: {
            order_id: orderId,
            gross_amount: amount,
          },
        }),
      });

      const data = (await response.json()) as Record<string, unknown>;
      const actions = data.actions as Array<{ url: string }> | undefined;

      return {
        qrString: actions?.[0]?.url ?? '',
        externalId: (data.transaction_id as string) ?? orderId,
      };
    } catch {
      return { qrString: '', externalId: orderId };
    }
  }

  async cekStatus(externalId: string): Promise<{ status: string; paidAt?: string }> {
    try {
      const auth = Buffer.from(`${this.serverKey}:`).toString('base64');
      const response = await fetch(`${this.baseUrl}/v2/${externalId}/status`, {
        headers: { Authorization: `Basic ${auth}` },
      });

      const data = (await response.json()) as Record<string, unknown>;
      return {
        status: (data.transaction_status as string) ?? 'unknown',
        paidAt: data.settlement_time as string | undefined,
      };
    } catch {
      return { status: 'unknown' };
    }
  }

  verifikasiWebhook(payload: Record<string, unknown>, signature: string): boolean {
    const orderId = payload.order_id as string;
    const statusCode = payload.status_code as string;
    const grossAmount = payload.gross_amount as string;

    const hash = crypto
      .createHash('sha512')
      .update(`${orderId}${statusCode}${grossAmount}${this.serverKey}`)
      .digest('hex');

    return hash === signature;
  }
}
