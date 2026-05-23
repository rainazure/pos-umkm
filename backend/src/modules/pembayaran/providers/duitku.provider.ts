import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentProviderInterface } from './payment-provider.interface';
import * as crypto from 'crypto';

@Injectable()
export class DuitkuProvider implements PaymentProviderInterface {
  private readonly merchantCode: string;
  private readonly merchantKey: string;
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.merchantCode = this.configService.get<string>('DUITKU_MERCHANT_CODE', '');
    this.merchantKey = this.configService.get<string>('DUITKU_MERCHANT_KEY', '');
    const env = this.configService.get<string>('DUITKU_ENV', 'sandbox');
    this.baseUrl = env === 'production'
      ? 'https://api-prod.duitku.com'
      : 'https://api-sandbox.duitku.com';
  }

  async buatQris(amount: number, orderId: string): Promise<{ qrString: string; externalId: string }> {
    try {
      const signature = crypto
        .createHash('md5')
        .update(`${this.merchantCode}${orderId}${amount}${this.merchantKey}`)
        .digest('hex');

      const response = await fetch(`${this.baseUrl}/api/merchant/createInvoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantCode: this.merchantCode,
          merchantOrderId: orderId,
          paymentAmount: amount,
          paymentMethod: 'SP',
          productDetails: 'Pembayaran QRIS',
          merchantUserInfo: 'RuangKasir',
          email: 'noreply@ruangkasir.id',
          callbackUrl: '',
          returnUrl: '',
          signature,
        }),
      });

      const data = (await response.json()) as Record<string, unknown>;

      return {
        qrString: (data.paymentUrl as string) ?? (data.qrString as string) ?? '',
        externalId: (data.reference as string) ?? orderId,
      };
    } catch {
      return { qrString: '', externalId: orderId };
    }
  }

  async cekStatus(externalId: string): Promise<{ status: string; paidAt?: string }> {
    try {
      const signature = crypto
        .createHash('md5')
        .update(`${this.merchantCode}${externalId}${this.merchantKey}`)
        .digest('hex');

      const response = await fetch(`${this.baseUrl}/api/merchant/transactionStatus`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantCode: this.merchantCode,
          merchantOrderId: externalId,
          signature,
        }),
      });

      const data = (await response.json()) as Record<string, unknown>;
      const statusCode = data.statusCode as string;

      // Mapping status Duitku: 00 = sukses, 01 = pending, 02 = cancelled
      let status = 'unknown';
      if (statusCode === '00') status = 'settlement';
      else if (statusCode === '01') status = 'pending';
      else if (statusCode === '02') status = 'cancelled';

      return { status, paidAt: undefined };
    } catch {
      return { status: 'unknown' };
    }
  }

  verifikasiWebhook(payload: Record<string, unknown>, _signature: string): boolean {
    const merchantOrderId = payload.merchantOrderId as string;
    const amount = payload.amount as string;
    const resultCode = payload.resultCode as string;

    const expectedSignature = crypto
      .createHash('md5')
      .update(`${this.merchantCode}${amount}${merchantOrderId}${this.merchantKey}`)
      .digest('hex');

    const receivedSignature = (payload.signature as string) ?? _signature;

    return receivedSignature === expectedSignature && resultCode === '00';
  }
}
