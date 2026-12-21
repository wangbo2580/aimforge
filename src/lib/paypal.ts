// Legacy PayPal Subscriptions client, retained only for subscriptions that were
// purchased before Creem became the processor: webhook verification, status reads
// and cancellation. New subscriptions are created through Creem (/api/checkout/creem);
// the PayPal create-subscription route is retired with 410 and must not be revived.
// sandbox / live 由 PAYPAL_ENV 决定。Node runtime（用到 Buffer）——不要设 edge runtime。

const base = () =>
  process.env.PAYPAL_ENV === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';

export function paypalConfigured(): boolean {
  return Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
}

async function getAccessToken(): Promise<string> {
  const id = process.env.PAYPAL_CLIENT_ID as string;
  const secret = process.env.PAYPAL_CLIENT_SECRET as string;
  const res = await fetch(`${base()}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error(`paypal token failed: ${res.status}`);
  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

interface PayPalLink {
  rel: string;
  href: string;
}

export interface PayPalSubscription {
  id: string;
  status?: string;
  plan_id?: string;
  custom_id?: string;
  billing_info?: { next_billing_time?: string };
  links?: PayPalLink[];
}

export async function getSubscription(subscriptionId: string): Promise<PayPalSubscription> {
  const token = await getAccessToken();
  const res = await fetch(`${base()}/v1/billing/subscriptions/${subscriptionId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`get subscription failed: ${res.status}`);
  return (await res.json()) as PayPalSubscription;
}

export async function cancelSubscription(
  subscriptionId: string,
  reason = 'User requested cancellation'
): Promise<boolean> {
  const token = await getAccessToken();
  const res = await fetch(`${base()}/v1/billing/subscriptions/${subscriptionId}/cancel`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  });
  return res.ok; // 204 = success
}

export interface PayPalWebhookHeaders {
  authAlgo: string;
  certUrl: string;
  transmissionId: string;
  transmissionSig: string;
  transmissionTime: string;
}

export async function verifyWebhookSignature(
  headers: PayPalWebhookHeaders,
  event: unknown
): Promise<boolean> {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) return false;
  const token = await getAccessToken();
  const res = await fetch(`${base()}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      auth_algo: headers.authAlgo,
      cert_url: headers.certUrl,
      transmission_id: headers.transmissionId,
      transmission_sig: headers.transmissionSig,
      transmission_time: headers.transmissionTime,
      webhook_id: webhookId,
      webhook_event: event,
    }),
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { verification_status?: string };
  return data.verification_status === 'SUCCESS';
}
