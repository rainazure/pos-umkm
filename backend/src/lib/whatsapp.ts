import { config } from '../config/index.js';

interface WhatsAppResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export async function sendWhatsApp(
  to: string,
  message: string,
  mediaUrl?: string
): Promise<WhatsAppResult> {
  const { apiUrl, apiKey } = config.kirim;

  if (!apiKey) {
    // Dev mode: just log
    console.log('[WhatsApp Dev] Sending to:', to);
    console.log('[WhatsApp Dev] Message:', message.substring(0, 100));
    return { success: true, messageId: `dev-${Date.now()}` };
  }

  const payload: any = {
    api_key: apiKey,
    number: to,
    message,
  };

  if (mediaUrl) {
    payload.media_url = mediaUrl;
  }

  try {
    const response = await fetch(`${apiUrl}/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`WhatsApp API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      messageId: data.id || data.messageId || data.message_id || `wa-${Date.now()}`,
    };
  } catch (err: any) {
    console.error('[WhatsApp] Send failed:', err.message);
    throw err;
  }
}
