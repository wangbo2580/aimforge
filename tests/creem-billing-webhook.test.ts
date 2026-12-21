import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import {
  completeCheckoutFromProvider,
  handleCreemWebhook,
  processEvent,
  type CheckoutCompletionDeps,
  type SubscriptionSyncDeps,
  type WebhookDeps,
} from '../src/lib/billing/webhook.ts';
import type { BillingOrderRow, SubscriptionRow } from '../src/lib/billing/repository.ts';

const SECRET = 'whsec_c2VjcmV0LXNpZ25pbmcta2V5LTAxMjM0NTY3ODk';
const USER = '11111111-1111-4111-8111-111111111111';
const OTHER_USER = '22222222-2222-4222-8222-222222222222';
const ORDER = '33333333-3333-4333-8333-333333333333';
const PRODUCT = 'prod_monthly_0123456789';
const CHECKOUT = 'ch_0123456789';

function signed(body: string, secret = SECRET): Request {
  const signature = createHmac('sha256', secret).update(body, 'utf8').digest('hex');
  return signedWith(body, signature);
}

/** Delivers `body` with a signature that was computed over something else. */
function signedWith(body: string, signature: string): Request {
  return new Request('https://www.cs2practice.com/api/webhooks/creem', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'creem-signature': signature },
    body,
  });
}

function restoreEnv(name: string, value: string | undefined): void {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}

function event(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    id: 'evt_1',
    eventType: 'subscription.active',
    created_at: 1764300000000,
    object: { id: 'sub_1', mode: 'test', status: 'active', product: { id: PRODUCT } },
    ...overrides,
  });
}

function fakeWebhookDeps(overrides: Partial<WebhookDeps> = {}) {
  const calls = { claim: [] as unknown[][], process: [] as unknown[][], complete: [] as string[], fail: [] as unknown[][] };
  const deps: WebhookDeps = {
    claimWebhookEvent: async (eventId, eventType) => {
      calls.claim.push([eventId, eventType]);
      return 'new';
    },
    processEvent: async (_event, eventId, eventType, mode) => {
      calls.process.push([eventId, eventType, mode]);
      return { subscriptionId: 'sub_1', status: 'active' };
    },
    completeWebhookEvent: async (eventId) => {
      calls.complete.push(eventId);
    },
    failWebhookEvent: async (eventId, reason) => {
      calls.fail.push([eventId, reason]);
    },
    ...overrides,
  };
  return { deps, calls };
}

test('webhook: unconfigured environment answers 503 without touching persistence', async () => {
  const previousSecret = process.env.CREEM_WEBHOOK_SECRET;
  const previousMode = process.env.CREEM_MODE;
  try {
    delete process.env.CREEM_WEBHOOK_SECRET;
    process.env.CREEM_MODE = 'test';
    const { deps, calls } = fakeWebhookDeps();
    const response = await handleCreemWebhook(signed(event()), deps);
    assert.equal(response.status, 503);
    assert.equal(calls.claim.length, 0);
  } finally {
    restoreEnv('CREEM_WEBHOOK_SECRET', previousSecret);
    restoreEnv('CREEM_MODE', previousMode);
  }
});

test('webhook: an invalid or missing signature is rejected before any claim is recorded', async () => {
  process.env.CREEM_WEBHOOK_SECRET = SECRET;
  process.env.CREEM_MODE = 'test';
  const { deps, calls } = fakeWebhookDeps();

  const wrongSecret = await handleCreemWebhook(signed(event(), 'whsec_wrong_secret_value_0123456789'), deps);
  assert.equal(wrongSecret.status, 401);

  const original = event();
  const tampered = await handleCreemWebhook(
    signedWith(`${original} `, createHmac('sha256', SECRET).update(original, 'utf8').digest('hex')),
    deps,
  );
  assert.equal(tampered.status, 401);

  const unsigned = await handleCreemWebhook(
    new Request('https://www.cs2practice.com/api/webhooks/creem', { method: 'POST', body: event() }),
    deps,
  );
  assert.equal(unsigned.status, 401);
  assert.equal(calls.claim.length, 0);
  assert.equal(calls.process.length, 0);
});

test('webhook: a valid signed event is claimed once, processed and completed', async () => {
  process.env.CREEM_WEBHOOK_SECRET = SECRET;
  process.env.CREEM_MODE = 'test';
  const { deps, calls } = fakeWebhookDeps();
  const response = await handleCreemWebhook(signed(event()), deps);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, subscriptionId: 'sub_1', status: 'active' });
  assert.deepEqual(calls.claim, [['evt_1', 'subscription.active']]);
  assert.deepEqual(calls.process, [['evt_1', 'subscription.active', 'test']]);
  assert.deepEqual(calls.complete, ['evt_1']);
  assert.equal(calls.fail.length, 0);
});

test('webhook: the same event id delivered twice is processed once', async () => {
  process.env.CREEM_WEBHOOK_SECRET = SECRET;
  process.env.CREEM_MODE = 'test';
  const { deps, calls } = fakeWebhookDeps({
    claimWebhookEvent: async () => 'duplicate',
  });
  const response = await handleCreemWebhook(signed(event()), deps);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, duplicate: true });
  assert.equal(calls.process.length, 0);
  assert.equal(calls.complete.length, 0);
});

test('webhook: a genuine processing failure returns 5xx so the provider retries and marks the event failed', async () => {
  process.env.CREEM_WEBHOOK_SECRET = SECRET;
  process.env.CREEM_MODE = 'test';
  const { deps, calls } = fakeWebhookDeps({
    processEvent: async () => {
      throw new Error('database_unavailable');
    },
  });
  const response = await handleCreemWebhook(signed(event()), deps);
  assert.equal(response.status, 500);
  assert.equal(calls.complete.length, 0);
  assert.deepEqual(calls.fail, [['evt_1', 'database_unavailable']]);
});

test('webhook: malformed events and foreign environments never reach persistence', async () => {
  process.env.CREEM_WEBHOOK_SECRET = SECRET;
  process.env.CREEM_MODE = 'test';
  const { deps, calls } = fakeWebhookDeps();

  const malformed = await handleCreemWebhook(signed('{not json'), deps);
  assert.equal(malformed.status, 400);
  const missingId = await handleCreemWebhook(signed(JSON.stringify({ eventType: 'x', object: {} })), deps);
  assert.equal(missingId.status, 400);

  // A production-mode event (e.g. the dashboard's signed sample) must not mutate a test worker.
  const foreign = await handleCreemWebhook(signed(event({ object: { id: 'sub_9', mode: 'prod', status: 'active' } })), deps);
  assert.equal(foreign.status, 200);
  assert.deepEqual(await foreign.json(), { ok: true, ignored: 'environment_mismatch' });
  assert.equal(calls.claim.length, 0);
});

test('webhook: oversized bodies are refused before verification', async () => {
  process.env.CREEM_WEBHOOK_SECRET = SECRET;
  process.env.CREEM_MODE = 'test';
  const { deps, calls } = fakeWebhookDeps();
  const huge = event({ object: { id: 'sub_1', mode: 'test', status: 'active', padding: 'x'.repeat(1_000_000) } });
  const response = await handleCreemWebhook(signed(huge), deps);
  assert.equal(response.status, 413);
  assert.equal(calls.claim.length, 0);
});

// ---------------------------------------------------------------------------
// checkout.completed -> local order binding
// ---------------------------------------------------------------------------

const order: BillingOrderRow = {
  id: ORDER,
  user_id: USER,
  provider: 'creem',
  mode: 'test',
  plan_key: 'monthly',
  product_id: PRODUCT,
  status: 'pending',
  creem_checkout_id: CHECKOUT,
  creem_checkout_url: 'https://www.creem.io/checkout/ch_0123456789',
  creem_order_id: null,
  creem_subscription_id: null,
  creem_customer_id: null,
  amount: 499,
  currency: 'USD',
  created_at: '2026-11-28T00:00:00.000Z',
  updated_at: '2026-11-28T00:00:00.000Z',
};

function completedCheckout(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: CHECKOUT,
    status: 'completed',
    mode: 'test',
    request_id: ORDER,
    metadata: { userId: USER, plan: 'monthly', orderId: ORDER },
    product: { id: PRODUCT },
    subscription: { id: 'sub_1', status: 'active', current_period_end_date: '2026-12-28T00:00:00.000Z', customer: { id: 'cust_1' } },
    order: { id: 'ord_1' },
    customer: { id: 'cust_1' },
    ...overrides,
  };
}

function fakeCompletionDeps(stored: BillingOrderRow | null = order) {
  const log = {
    upserts: [] as Record<string, unknown>[],
    entitlements: [] as unknown[][],
    customers: [] as unknown[][],
    completed: [] as unknown[][],
  };
  const deps: CheckoutCompletionDeps = {
    getOrder: async (id) => (stored && id === stored.id ? stored : null),
    getOrderByCheckoutId: async (id) => (stored && id === stored.creem_checkout_id ? stored : null),
    upsertCreemSubscription: async (input) => {
      log.upserts.push(input);
      return true;
    },
    applyEntitlement: async (userId, decision) => {
      log.entitlements.push([userId, decision]);
    },
    setCreemCustomer: async (userId, customerId) => {
      log.customers.push([userId, customerId]);
    },
    markOrderCompleted: async (id, refs) => {
      log.completed.push([id, refs]);
    },
  };
  return { deps, log };
}

test('checkout.completed grants exactly the ordered plan to the ordered user and closes the order', async () => {
  process.env.CREEM_PRODUCT_MONTHLY = PRODUCT;
  const { deps, log } = fakeCompletionDeps();
  const outcome = await completeCheckoutFromProvider(completedCheckout(), 'test', new Date().toISOString(), deps);
  assert.deepEqual(outcome, { ok: true, orderId: ORDER, userId: USER, subscriptionId: 'sub_1' });

  assert.equal(log.upserts.length, 1);
  assert.equal(log.upserts[0].subscriptionId, 'sub_1');
  assert.equal(log.upserts[0].userId, USER);
  assert.equal(log.upserts[0].plan, 'monthly');
  assert.equal(log.upserts[0].productId, PRODUCT);
  assert.equal(log.upserts[0].status, 'active');
  assert.equal(log.upserts[0].customerId, 'cust_1');
  assert.equal(log.upserts[0].mode, 'test');
  assert.equal(log.upserts[0].periodEnd, '2026-12-28T00:00:00.000Z');

  assert.equal(log.entitlements.length, 1);
  assert.equal(log.entitlements[0][0], USER);
  assert.deepEqual(log.entitlements[0][1], {
    plan: 'pro',
    planExpiresAt: '2026-12-28T00:00:00.000Z',
    cancelAtPeriodEnd: false,
  });
  assert.deepEqual(log.customers, [[USER, 'cust_1']]);
  assert.equal(log.completed.length, 1);
  assert.equal(log.completed[0][0], ORDER);
  assert.deepEqual(log.completed[0][1], { providerOrderId: 'ord_1', subscriptionId: 'sub_1', customerId: 'cust_1' });
});

test('checkout.completed never grants on status, order, user, product, plan or environment mismatch', async () => {
  process.env.CREEM_PRODUCT_MONTHLY = PRODUCT;
  const cases: Array<[string, Record<string, unknown> | null, string]> = [
    ['pending checkout', { status: 'pending' }, 'checkout_not_completed'],
    ['no local order', { request_id: '44444444-4444-4444-8444-444444444444', id: 'ch_unknown' }, 'no_local_order'],
    ['dashboard sample without request id', { request_id: undefined, id: 'evt_sample' }, 'no_local_order'],
    ['other user', { metadata: { userId: OTHER_USER } }, 'user_mismatch'],
    ['missing metadata user', { metadata: {} }, 'user_mismatch'],
    ['wrong checkout', { id: 'ch_mismatched' }, 'checkout_mismatch'],
    ['other product', { product: { id: 'prod_other_0123456789' } }, 'product_mismatch'],
  ];
  for (const [label, overrides, reason] of cases) {
    const { deps, log } = fakeCompletionDeps();
    const checkout = completedCheckout(overrides ?? {});
    if (overrides && 'request_id' in overrides && overrides.request_id === undefined) checkout.request_id = undefined;
    const outcome = await completeCheckoutFromProvider(checkout, 'test', '2026-11-28T12:00:00.000Z', deps);
    assert.deepEqual(outcome, { ok: false, reason }, label);
    assert.equal(log.upserts.length, 0, label);
    assert.equal(log.entitlements.length, 0, label);
    assert.equal(log.customers.length, 0, label);
    assert.equal(log.completed.length, 0, label);
  }

  // The same checkout in the other environment fails closed against the stored order.
  const { deps, log } = fakeCompletionDeps();
  const outcome = await completeCheckoutFromProvider(completedCheckout(), 'prod', '2026-11-28T12:00:00.000Z', deps);
  assert.deepEqual(outcome, { ok: false, reason: 'order_environment_mismatch' });
  assert.equal(log.entitlements.length, 0);
});

test('checkout.completed is idempotent for an order that is already completed', async () => {
  process.env.CREEM_PRODUCT_MONTHLY = PRODUCT;
  const { deps, log } = fakeCompletionDeps({ ...order, status: 'completed', creem_subscription_id: 'sub_1' });
  const outcome = await completeCheckoutFromProvider(completedCheckout(), 'test', new Date().toISOString(), deps);
  assert.deepEqual(outcome, { ok: true, orderId: ORDER, userId: USER, subscriptionId: 'sub_1' });
  assert.equal(log.upserts.length, 0, 'no second subscription write');
  assert.equal(log.entitlements.length, 0, 'no second grant');
  assert.equal(log.completed.length, 0);
});

test('checkout.completed without a subscription id stores a checkout-bound reference instead of nothing', async () => {
  process.env.CREEM_PRODUCT_MONTHLY = PRODUCT;
  const { deps, log } = fakeCompletionDeps();
  const outcome = await completeCheckoutFromProvider(
    completedCheckout({ subscription: null }),
    'test',
    new Date().toISOString(),
    deps,
  );
  assert.equal(outcome.ok, true);
  if (!outcome.ok) return;
  assert.equal(outcome.subscriptionId, `checkout:${CHECKOUT}`);
  assert.equal(log.upserts[0].subscriptionId, `checkout:${CHECKOUT}`);
  assert.equal(log.entitlements.length, 1);
});

// ---------------------------------------------------------------------------
// Subscription-level events (paid / canceled / refunded / ...) against the real
// processEvent, with the subscription persistence seam faked.
// ---------------------------------------------------------------------------

const storedSubscription: SubscriptionRow = {
  id: 10,
  user_id: USER,
  provider: 'creem',
  status: 'active',
  plan_key: 'monthly',
  creem_subscription_id: 'sub_1',
  creem_customer_id: 'cust_1',
  current_period_end: '2026-12-28T00:00:00.000Z',
  cancel_at_period_end: false,
  last_event_at: '2026-11-28T12:00:00.000Z',
  mode: 'test',
};

function fakeSubscriptionDeps(stored: SubscriptionRow | null) {
  const log = {
    finds: [] as string[][],
    customerLookups: [] as string[],
    upserts: [] as Record<string, unknown>[],
    entitlements: [] as unknown[][],
  };
  const deps: SubscriptionSyncDeps = {
    findSubscription: async (subscriptionId) => {
      log.finds.push([subscriptionId]);
      return stored && stored.creem_subscription_id === subscriptionId ? stored : null;
    },
    findUserIdForCustomer: async (customerId) => {
      log.customerLookups.push(customerId);
      return customerId === 'cust_1' ? USER : null;
    },
    upsertCreemSubscription: async (input) => {
      log.upserts.push(input);
      return true;
    },
    applyEntitlement: async (userId, decision) => {
      log.entitlements.push([userId, decision]);
    },
  };
  return { deps, log };
}

function subscriptionEvent(object: Record<string, unknown>): Parameters<typeof processEvent>[0] {
  return {
    id: 'evt_sub',
    eventType: 'subscription.active',
    created_at: 1764300000000,
    object: { id: 'sub_1', mode: 'test', status: 'active', product: { id: PRODUCT }, ...object },
  };
}

test('a subscription event never moves a stored subscription to the user named in its metadata', async () => {
  process.env.CREEM_PRODUCT_MONTHLY = PRODUCT;
  const { deps, log } = fakeSubscriptionDeps(storedSubscription);
  const outcome = await processEvent(
    subscriptionEvent({ metadata: { userId: OTHER_USER }, current_period_end_date: '2027-01-01T00:00:00.000Z' }),
    'evt_sub',
    'subscription.active',
    'test',
    deps,
  );
  assert.deepEqual(outcome, { ignored: 'user_mismatch', subscriptionId: 'sub_1', status: 'active' });
  assert.equal(log.upserts.length, 0);
  assert.equal(log.entitlements.length, 0);
});

test('a stored subscription follows the stored owner when the event carries no metadata', async () => {
  process.env.CREEM_PRODUCT_MONTHLY = PRODUCT;
  const { deps, log } = fakeSubscriptionDeps(storedSubscription);
  const outcome = await processEvent(
    subscriptionEvent({ current_period_end_date: '2027-01-01T00:00:00.000Z' }),
    'evt_sub',
    'subscription.active',
    'test',
    deps,
  );
  assert.deepEqual(outcome, { subscriptionId: 'sub_1', status: 'active' });
  assert.equal(log.customerLookups.length, 0, 'the stored row is authoritative, no customer lookup');
  assert.equal(log.upserts[0].userId, USER);
  assert.equal(log.entitlements[0][0], USER);
});

test('a subscription seen for the first time binds to the checkout metadata user, else to the customer mapping', async () => {
  process.env.CREEM_PRODUCT_MONTHLY = PRODUCT;

  const withMetadata = fakeSubscriptionDeps(null);
  const first = await processEvent(
    subscriptionEvent({ metadata: { userId: USER }, customer: { id: 'cust_1' } }),
    'evt_sub',
    'subscription.active',
    'test',
    withMetadata.deps,
  );
  assert.deepEqual(first, { subscriptionId: 'sub_1', status: 'active' });
  assert.equal(withMetadata.log.upserts[0].userId, USER);
  assert.equal(withMetadata.log.customerLookups.length, 0);

  const withoutMetadata = fakeSubscriptionDeps(null);
  const second = await processEvent(
    subscriptionEvent({ customer: { id: 'cust_1' } }),
    'evt_sub',
    'subscription.active',
    'test',
    withoutMetadata.deps,
  );
  assert.deepEqual(second, { subscriptionId: 'sub_1', status: 'active' });
  assert.deepEqual(withoutMetadata.log.customerLookups, ['cust_1']);
  assert.equal(withoutMetadata.log.upserts[0].userId, USER);

  const unmappable = fakeSubscriptionDeps(null);
  const third = await processEvent(
    subscriptionEvent({ customer: { id: 'cust_unknown' } }),
    'evt_sub',
    'subscription.active',
    'test',
    unmappable.deps,
  );
  assert.deepEqual(third, { ignored: 'unmappable_subscription' });
  assert.equal(unmappable.log.upserts.length, 0);
});

test('late checkout completion cannot undo a newer revocation', async () => {
  process.env.CREEM_PRODUCT_MONTHLY = PRODUCT;
  const { deps, log } = fakeCompletionDeps();
  deps.upsertCreemSubscription = async () => false;
  const result = await completeCheckoutFromProvider(completedCheckout(), 'test', new Date().toISOString(), deps);
  assert.deepEqual(result, { ok: false, reason: 'stale_event' });
  assert.equal(log.entitlements.length, 0);
  assert.equal(log.completed.length, 0);
});
