import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WhatsAppProviderInterface } from './whatsapp-provider.interface';

@Injectable()
export class KirimProvider implements WhatsAppProviderInterface {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl = this.configService.get<string>('KIRIM_API_URL', 'https://kirim.ruangide.org');
    this.apiKey = this.configService.get<string>('KIRIM_API_KEY', '');
  }

  async kirimPesan(
    to: string,
    message: string,
    mediaUrl?: string,
  ): Promise<{ externalId: string; status: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          to,
          message,
          media_url: mediaUrl,
        }),
      });

      const data = (await response.json()) as { id?: string; status?: string };

      return {
        externalId: data.id ?? '',
        status: data.status ?? 'sent',
      };
    } catch {
      return {
        externalId: '',
        status: 'failed',
      };
    }
  }

  async cekStatus(messageId: string): Promise<{ status: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/status/${messageId}`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });

      const data = (await response.json()) as { status?: string };
      return { status: data.status ?? 'unknown' };
    } catch {
      return { status: 'unknown' };
    }
  }
}
