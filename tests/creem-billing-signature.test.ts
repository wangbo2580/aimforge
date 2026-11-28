import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { CreemClientError, externalHttpsUrl, verifyWebhookSignature } from '../src/lib/creem/client.ts';

const RAW_KEY = Buffer.from('creem-test-signing-key-0123456789', 'utf8');
const STANDARD_SECRET = `whsec_${RAW_KEY.toString('base64')}`;
const LEGACY_SECRET = 'creem_legacy_secret_0123456789';
const BODY = JSON.stringify({
  id: 'evt_1',
  eventType: 'checkout.completed',
  created_at: 1764300000000,
  object: { id: 'ch_1', mode: 'test', status: 'completed' },
});

function legacySignature(body: string, secret: string): string {
  return createHmac('sha256', secret).update(body, 'utf8').digest('hex');
}

function standardSignature(id: string, timestamp: string, body: string, key: Buffer): string {
  const digest = createHmac('sha256', key).update(`${id}.${timestamp}.${body}`, 'utf8').digest('base64');
  return `v1,${digest}`;
}

function headers(entries: Record<string, string>): Headers {
  return new Headers(entries);
}

test('legacy creem-signature: valid raw-body HMAC passes, tampering and wrong secrets fail', async () => {
  const valid = headers({ 'creem-signature': legacySignature(BODY, LEGACY_SECRET) });
  assert.equal(await verifyWebhookSignature(BODY, valid, LEGACY_SECRET), true);

  const tampered = headers({ 'creem-signature': legacySignature(BODY, LEGACY_SECRET) });
  assert.equal(await verifyWebhookSignature(`${BODY} `, tampered, LEGACY_SECRET), false);
  assert.equal(await verifyWebhookSignature(BODY.replace('"completed"', '"active"'), tampered, LEGACY_SECRET), false);

  const wrongSecret = headers({ 'creem-signature': legacySignature(BODY, 'another-secret-value') });
  assert.equal(await verifyWebhookSignature(BODY, wrongSecret, LEGACY_SECRET), false);

  assert.equal(await verifyWebhookSignature(BODY, headers({}), LEGACY_SECRET), false);
  assert.equal(await verifyWebhookSignature(BODY, headers({ 'creem-signature': 'nothex' }), LEGACY_SECRET), false);
  assert.equal(await verifyWebhookSignature(BODY, valid, undefined), false);
  assert.equal(await verifyWebhookSignature(BODY, valid, ''), false);
});

test('standard webhook headers: valid whsec signature passes; tampered, stale, future and wrong keys fail', async () => {
  const now = Math.floor(Date.now() / 1000);
  const id = 'msg_1';
  const valid = headers({
    'webhook-id': id,
    'webhook-timestamp': String(now),
    'webhook-signature': standardSignature(id, String(now), BODY, RAW_KEY),
  });
  assert.equal(await verifyWebhookSignature(BODY, valid, STANDARD_SECRET), true);

  const tampered = headers({
    'webhook-id': id,
    'webhook-timestamp': String(now),
    'webhook-signature': standardSignature(id, String(now), BODY, RAW_KEY),
  });
  assert.equal(await verifyWebhookSignature(`${BODY} `, tampered, STANDARD_SECRET), false);

  const wrongKey = headers({
    'webhook-id': id,
    'webhook-timestamp': String(now),
    'webhook-signature': standardSignature(id, String(now), BODY, Buffer.from('other-key')),
  });
  assert.equal(await verifyWebhookSignature(BODY, wrongKey, STANDARD_SECRET), false);

  const stale = now - 25 * 60 * 60;
  const staleHeaders = headers({
    'webhook-id': id,
    'webhook-timestamp': String(stale),
    'webhook-signature': standardSignature(id, String(stale), BODY, RAW_KEY),
  });
  assert.equal(await verifyWebhookSignature(BODY, staleHeaders, STANDARD_SECRET), false);

  const future = now + 25 * 60 * 60;
  const futureHeaders = headers({
    'webhook-id': id,
    'webhook-timestamp': String(future),
    'webhook-signature': standardSignature(id, String(future), BODY, RAW_KEY),
  });
  assert.equal(await verifyWebhookSignature(BODY, futureHeaders, STANDARD_SECRET), false);

  // A 24h-old delivery is still inside the retry window Creem documents.
  const retried = now - 23 * 60 * 60;
  const retriedHeaders = headers({
    'webhook-id': id,
    'webhook-timestamp': String(retried),
    'webhook-signature': standardSignature(id, String(retried), BODY, RAW_KEY),
  });
  assert.equal(await verifyWebhookSignature(BODY, retriedHeaders, STANDARD_SECRET), true);

  const missingId = headers({
    'webhook-timestamp': String(now),
    'webhook-signature': standardSignature(id, String(now), BODY, RAW_KEY),
  });
  assert.equal(await verifyWebhookSignature(BODY, missingId, STANDARD_SECRET), false);
});

test('either scheme is accepted with the configured secret, but a signature made with a different secret is never accepted', async () => {
  // The verifier supports both schemes for whatever secret is deployed; it never accepts a
  // signature that was produced with a different secret value.
  const legacy = headers({ 'creem-signature': legacySignature(BODY, STANDARD_SECRET) });
  assert.equal(await verifyWebhookSignature(BODY, legacy, STANDARD_SECRET), true);
  const legacyWrong = headers({ 'creem-signature': legacySignature(BODY, `${STANDARD_SECRET}x`) });
  assert.equal(await verifyWebhookSignature(BODY, legacyWrong, STANDARD_SECRET), false);

  const now = Math.floor(Date.now() / 1000);
  const standard = headers({
    'webhook-id': 'msg_1',
    'webhook-timestamp': String(now),
    'webhook-signature': standardSignature('msg_1', String(now), BODY, Buffer.from(LEGACY_SECRET, 'utf8')),
  });
  // The standard scheme accepts a non-prefixed secret as raw UTF-8 bytes, so this is valid.
  assert.equal(await verifyWebhookSignature(BODY, standard, LEGACY_SECRET), true);
});

test('provider URLs must be plain https URLs before any redirect', () => {
  assert.equal(externalHttpsUrl('https://www.creem.io/checkout/ch_1', 'checkout_url'), 'https://www.creem.io/checkout/ch_1');
  for (const value of [
    'http://www.creem.io/checkout/ch_1',
    'javascript:alert(1)',
    'https://user:pw@www.creem.io/checkout',
    '/relative/path',
    'not a url',
  ]) {
    assert.throws(() => externalHttpsUrl(value, 'checkout_url'), CreemClientError, value);
  }
  assert.throws(() => externalHttpsUrl(42, 'checkout_url'), CreemClientError);
  assert.throws(() => externalHttpsUrl(null, 'checkout_url'), CreemClientError);
});
