// Minimal Creem REST client (no SDK dependency). Uses fetch + WebCrypto so it runs
// identically on Node (next build / tests) and inside the Cloudflare Worker.
// API contract verified against docs.creem.io and the `creem` SDK 2.1.0 types (2026-11-28).

import { creemApiBase, creemMode } from './config';

export class CreemClientError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'CreemClientError';
    this.status = status;
  }
}

function apiKey(): string {
  const value = process.env.CREEM_API_KEY;
  // Fail closed before constructing headers: runtimes may echo an invalid header value.
  if (!value || !/^[\x21-\x7e]+$/.test(value)) throw new CreemClientError('creem_api_key_invalid');
  return value;
}

export function externalHttpsUrl(value: unknown, label: string): string {
  if (typeof value !== 'string') throw new CreemClientError(`creem_${label}_invalid`);
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error();
    return url.toString();
  } catch {
    throw new CreemClientError(`creem_${label}_invalid`);
  }
}

interface ProviderError {
  message?: string;
  error?: string;
  trace_id?: string;
}

function providerReason(payload: ProviderError | null, status: number): string {
  return (payload?.message || payload?.error || `http_${status}`).slice(0, 120);
}

async function creemPost<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const mode = creemMode();
  if (!mode) throw new CreemClientError('creem_mode_invalid');
  const response = await fetch(`${creemApiBase(mode)}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey() },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12_000),
  });
  const payload = (await response.json().catch(() => null)) as (T & ProviderError) | null;
  if (!response.ok || !payload) {
    // Provider messages can echo request details; keep them out of client responses.
    throw new CreemClientError(`creem_request_failed:${providerReason(payload, response.status)}`, response.status);
  }
  return payload;
}

export interface CreemCheckout {
  id?: string;
  mode?: string;
  status?: string;
  request_id?: string;
  checkout_url?: string;
  metadata?: Record<string, unknown> | null;
  product?: unknown;
  order?: unknown;
  subscription?: unknown;
  customer?: unknown;
}

export async function createCheckout(input: {
  productId: string;
  requestId: string;
  successUrl: string;
  email: string | null;
  metadata: Record<string, string>;
}): Promise<{ id: string; url: string }> {
  const payload = await creemPost<{ id?: string; checkout_url?: string }>('/v1/checkouts', {
    product_id: input.productId,
    request_id: input.requestId,
    success_url: input.successUrl,
    ...(input.email ? { customer: { email: input.email } } : {}),
    metadata: input.metadata,
  });
  if (!payload.id || !payload.checkout_url) throw new CreemClientError('creem_checkout_incomplete');
  return { id: payload.id, url: externalHttpsUrl(payload.checkout_url, 'checkout_url') };
}

export async function getCheckout(checkoutId: string): Promise<CreemCheckout> {
  const mode = creemMode();
  if (!mode) throw new CreemClientError('creem_mode_invalid');
  const response = await fetch(
    `${creemApiBase(mode)}/v1/checkouts?checkout_id=${encodeURIComponent(checkoutId)}`,
    { headers: { 'x-api-key': apiKey() }, signal: AbortSignal.timeout(12_000) },
  );
  const payload = (await response.json().catch(() => null)) as (CreemCheckout & ProviderError) | null;
  if (!response.ok || !payload) {
    throw new CreemClientError(`creem_checkout_lookup_failed:${providerReason(payload, response.status)}`, response.status);
  }
  if (payload.id !== checkoutId) throw new CreemClientError('creem_checkout_mismatch');
  return payload;
}

export async function createCustomerPortalLink(customerId: string): Promise<string> {
  const payload = await creemPost<{ customer_portal_link?: string }>('/v1/customers/billing', {
    customer_id: customerId,
  });
  if (!payload.customer_portal_link) throw new CreemClientError('creem_portal_missing');
  return externalHttpsUrl(payload.customer_portal_link, 'portal_url');
}

// ---------------------------------------------------------------------------
// Webhook signature verification.
// Creem signs with either the Standard Webhooks scheme (webhook-id, webhook-timestamp,
// webhook-signature headers; secret starts with "whsec_") or the legacy scheme
// (creem-signature header = hex HMAC-SHA256 of the raw body). Verify whichever the
// delivery uses; both compare in constant time over the untouched raw body.
// ---------------------------------------------------------------------------

/** Creem never retries after 24h, so a 24h tolerance covers every legitimate retry. */
const STANDARD_TOLERANCE_SECONDS = 24 * 60 * 60;
const encoder = new TextEncoder();

function timingSafeEqual(left: string, right: string): boolean {
  const a = encoder.encode(left);
  const b = encoder.encode(right);
  let difference = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let index = 0; index < length; index++) {
    difference |= (a[index] ?? 0) ^ (b[index] ?? 0);
  }
  return difference === 0;
}

async function hmacSha256(key: Uint8Array<ArrayBuffer>, data: string): Promise<Uint8Array<ArrayBuffer>> {
  const cryptoKey = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(data)));
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export type WebhookHeaderSource = { get(name: string): string | null };

async function verifyStandardWebhook(
  rawBody: string,
  headers: WebhookHeaderSource,
  secret: string,
): Promise<boolean> {
  const id = headers.get('webhook-id');
  const timestampHeader = headers.get('webhook-timestamp');
  const signatureHeader = headers.get('webhook-signature');
  if (!id || !timestampHeader || !signatureHeader) return false;
  const timestamp = Number.parseInt(timestampHeader, 10);
  if (!Number.isFinite(timestamp)) return false;
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (
    nowSeconds - timestamp > STANDARD_TOLERANCE_SECONDS ||
    timestamp - nowSeconds > STANDARD_TOLERANCE_SECONDS
  ) {
    return false;
  }
  let key: Uint8Array<ArrayBuffer>;
  try {
    key = secret.startsWith('whsec_') ? fromBase64(secret.slice('whsec_'.length)) : encoder.encode(secret);
    const expected = toBase64(await hmacSha256(key, `${id}.${timestampHeader}.${rawBody}`));
    for (const versioned of signatureHeader.split(' ')) {
      const separator = versioned.indexOf(',');
      if (separator < 0) continue;
      if (versioned.slice(0, separator) === 'v1' && timingSafeEqual(versioned.slice(separator + 1), expected)) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

async function verifyLegacyWebhook(rawBody: string, headers: WebhookHeaderSource, secret: string): Promise<boolean> {
  const signature = headers.get('creem-signature') ?? headers.get('x-creem-signature');
  if (!signature) return false;
  const normalized = signature.trim();
  const provided = (normalized.startsWith('sha256=') ? normalized.slice('sha256='.length) : normalized).toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(provided)) return false;
  const expected = toHex(await hmacSha256(encoder.encode(secret), rawBody));
  return timingSafeEqual(provided, expected);
}

export async function verifyWebhookSignature(
  rawBody: string,
  headers: WebhookHeaderSource,
  secret: string | undefined,
): Promise<boolean> {
  if (!secret) return false;
  try {
    if (await verifyStandardWebhook(rawBody, headers, secret)) return true;
    return await verifyLegacyWebhook(rawBody, headers, secret);
  } catch {
    return false;
  }
}
