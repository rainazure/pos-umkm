export interface PaymentProviderInterface {
  buatQris(amount: number, orderId: string): Promise<{ qrString: string; externalId: string }>;
  cekStatus(externalId: string): Promise<{ status: string; paidAt?: string }>;
  verifikasiWebhook(payload: Record<string, unknown>, signature: string): boolean;
}

export const PAYMENT_PROVIDER_MIDTRANS = 'PAYMENT_PROVIDER_MIDTRANS';
export const PAYMENT_PROVIDER_XENDIT = 'PAYMENT_PROVIDER_XENDIT';
export const PAYMENT_PROVIDER_DUITKU = 'PAYMENT_PROVIDER_DUITKU';
