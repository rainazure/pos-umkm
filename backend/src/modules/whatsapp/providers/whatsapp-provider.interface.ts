export interface WhatsAppProviderInterface {
  kirimPesan(to: string, message: string, mediaUrl?: string): Promise<{ externalId: string; status: string }>;
  cekStatus(messageId: string): Promise<{ status: string }>;
}

export const WHATSAPP_PROVIDER = 'WHATSAPP_PROVIDER';
