import { config } from '../config/index.js';
import type { tenants } from '../db/schema.ts';

type Tenant = typeof tenants.$inferSelect;

interface QrisPayment {
  paymentUrl: string;
  qrisString?: string;
  transactionId: string;
  expiresAt: string;
}

interface MidtransNotification {
  order_id: string;
  transaction_id: string;
  transaction_status: 'capture' | 'settlement' | 'pending' | 'deny' | 'cancel' | 'expire';
  status_code: string;
  status_message: string;
  gross_amount: string;
}

export async function createQrisPayment(
  amount: number,
  orderId: string,
  tenant: Tenant
): Promise<QrisPayment> {
  const { serverKey, baseUrl, env } = config.midtrans;

  if (!serverKey || env === 'sandbox') {
    // Dev/sandbox mode: return mock response
    console.log('[QRIS Dev] Creating payment:', { amount, orderId });
    return {
      paymentUrl: `https://simulator.sandbox.midtrans.com/gopay/partner/v1/payment?order_id=${orderId}`,
      transactionId: `mock-${Date.now()}`,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    };
  }

  const authHeader = 'Basic ' + Buffer.from(serverKey + ':').toString('base64');

  const payload = {
    transaction_details: {
      order_id: orderId,
      gross_amount: Math.round(amount),
    },
    payment_type: 'qris',
    qris: {
      acquirer: 'gopay',
    },
    customer_details: {
      email: tenant.ownerEmail,
      phone: tenant.ownerPhone || undefined,
    },
  };

  try {
    const response = await fetch(`${baseUrl}/v2/charge`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Midtrans API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;

    if (data.status_code !== '200' && data.status_code !== '201') {
      throw new Error(`Midtrans error: ${data.status_message || data.status_code}`);
    }

    return {
      paymentUrl: data.redirect_url || data.action?.mobile_deeplink_redirect || '',
      qrisString: data.qris?.qris_string || data.acquirer || '',
      transactionId: data.transaction_id,
      expiresAt: data.expiry?.time || new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    };
  } catch (err: any) {
    console.error('[QRIS] Payment creation failed:', err.message);
    throw err;
  }
}

export async function handleMidtransWebhook(
  notification: MidtransNotification
): Promise<{ orderId: string; status: string }> {
  const { serverKey, baseUrl } = config.midtrans;

  // Verify notification authenticity
  if (serverKey && notification.transaction_id) {
    try {
      const authHeader = 'Basic ' + Buffer.from(serverKey + ':').toString('base64');
      const verifyResponse = await fetch(
        `${baseUrl}/v2/${notification.order_id}/status`,
        {
          method: 'GET',
          headers: { 'Authorization': authHeader },
        }
      );
      const verifyData = await verifyResponse.json() as any;

      if (verifyData.status_code !== '200') {
        throw new Error('Invalid notification');
      }

      // Update transaction status based on transaction_status
      // This will be handled in the transactions route webhook handler
      return {
        orderId: notification.order_id,
        status: verifyData.transaction_status,
      };
    } catch (err: any) {
      console.error('[QRIS Webhook] Verification failed:', err.message);
      throw err;
    }
  }

  return {
    orderId: notification.order_id,
    status: notification.transaction_status,
  };
}

export async function createSnapToken(
  amount: number,
  orderId: string,
  customerEmail: string,
  tenant: Tenant
): Promise<{ snapToken: string; paymentUrl: string }> {
  const { serverKey, clientKey, baseUrl, env } = config.midtrans;

  if (!serverKey || env === 'sandbox') {
    // Sandbox mode
    return {
      snapToken: `mock-snap-token-${Date.now()}`,
      paymentUrl: `https://app.sandbox.midtrans.com/snap/v2/v2/trigger/${orderId}`,
    };
  }

  const authHeader = 'Basic ' + Buffer.from(serverKey + ':').toString('base64');

  const payload = {
    transaction_details: {
      order_id: orderId,
      gross_amount: Math.round(amount),
    },
    customer_details: {
      email: customerEmail || tenant.ownerEmail,
      phone: tenant.ownerPhone || undefined,
    },
    credit_card: {
      secure: true,
    },
    expiry: {
      start_time: new Date().toISOString(),
      duration: 60,
      unit: 'minutes',
    },
  };

  try {
    const response = await fetch(`${baseUrl}/v1/snap/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Midtrans SNAP error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      snapToken: data.token,
      paymentUrl: data.redirect_url,
    };
  } catch (err: any) {
    console.error('[SNAP] Token creation failed:', err.message);
    throw err;
  }
}
