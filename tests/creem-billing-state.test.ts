import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLANS,
  checkoutConfiguration,
  isPlaceholder,
  planForProductId,
  planKey,
  productIdFor,
} from '../src/lib/creem/config.ts';
import { entitlementFor, fallbackPeriodEnd, statusForEvent } from '../src/lib/billing/state.ts';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse('2026-11-28T12:00:00.000Z');
const FUTURE = new Date(NOW + 20 * DAY).toISOString();
const PAST = new Date(NOW - 1 * DAY).toISOString();

/** Dynamic specifier so the module-level constant can be re-evaluated per test copy. */
const importFresh = (specifier: string): Promise<Record<string, unknown>> =>
  import(specifier) as Promise<Record<string, unknown>>;

test('only the two server-owned plan keys are accepted and mapped to their price and interval', () => {
  assert.equal(planKey('monthly'), 'monthly');
  assert.equal(planKey('annual'), 'annual');
  for (const value of ['pro', 'lifetime', 'monthly ', '', null, undefined, 1, { plan: 'monthly' }]) {
    assert.equal(planKey(value), null, String(value));
  }
  assert.deepEqual(
    Object.fromEntries(Object.entries(PLANS).map(([key, plan]) => [key, [plan.priceCents, plan.billingPeriod]])),
    { monthly: [499, 'every-month'], annual: [3999, 'every-year'] },
  );
});

test('product mapping comes from the environment, never from the request, and placeholders never map', () => {
  const previousMonthly = process.env.CREEM_PRODUCT_MONTHLY;
  try {
    for (const placeholder of [undefined, '', 'FILL_ME', 'short', 'YOUR_PRODUCT_ID']) {
      if (placeholder === undefined) delete process.env.CREEM_PRODUCT_MONTHLY;
      else process.env.CREEM_PRODUCT_MONTHLY = placeholder;
      assert.equal(productIdFor('monthly'), null, String(placeholder));
      assert.equal(planForProductId(placeholder ?? 'short'), null, String(placeholder));
    }
    process.env.CREEM_PRODUCT_MONTHLY = 'prod_0123456789';
    assert.equal(productIdFor('monthly'), 'prod_0123456789');
    assert.equal(planForProductId('prod_0123456789'), 'monthly');
    assert.equal(planForProductId('prod_0123456788'), null);
    assert.equal(planForProductId({ id: 'prod_0123456789' }), null);
    assert.equal(isPlaceholder('  prod_0123456789  '), false);
  } finally {
    if (previousMonthly === undefined) delete process.env.CREEM_PRODUCT_MONTHLY;
    else process.env.CREEM_PRODUCT_MONTHLY = previousMonthly;
  }
});

test('checkout stays disabled until the complete environment tuple is present', () => {
  const names = ['CREEM_MODE', 'CREEM_API_KEY', 'CREEM_WEBHOOK_SECRET', 'CREEM_PRODUCT_MONTHLY', 'CREEM_PRODUCT_ANNUAL'] as const;
  const previous = Object.fromEntries(names.map((name) => [name, process.env[name]]));
  try {
    for (const name of names) delete process.env[name];
    assert.deepEqual(checkoutConfiguration(), { enabled: false, reason: 'mode_not_configured' });

    process.env.CREEM_MODE = 'production';
    assert.equal(checkoutConfiguration().enabled, false, 'mode must be exactly test|prod');

    process.env.CREEM_MODE = 'prod';
    assert.deepEqual(checkoutConfiguration(), { enabled: false, reason: 'api_key_not_configured' });
    process.env.CREEM_API_KEY = 'FILL_ME';
    assert.equal(checkoutConfiguration().reason, 'api_key_not_configured', 'placeholder keys fail closed');
    process.env.CREEM_API_KEY = 'creem_live_key_0123456789';
    assert.equal(checkoutConfiguration().reason, 'webhook_secret_not_configured');
    process.env.CREEM_WEBHOOK_SECRET = 'whsec_0123456789';
    assert.equal(checkoutConfiguration().reason, 'products_not_configured');
    process.env.CREEM_PRODUCT_MONTHLY = 'prod_monthly_01';
    assert.equal(checkoutConfiguration().reason, 'products_not_configured', 'both intervals are required');
    process.env.CREEM_PRODUCT_ANNUAL = 'prod_annual_01';
    assert.deepEqual(checkoutConfiguration(), { enabled: true, reason: null });
  } finally {
    for (const name of names) {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    }
  }
});

test('the emergency kill switch disables checkout independently of the environment tuple', async () => {
  // Module-level constant: import a fresh copy with the switch on.
  process.env.NEXT_PUBLIC_CHECKOUT_DISABLED = 'true';
  const paused = await importFresh('../src/lib/checkout-status.ts?paused=1');
  assert.equal(paused.CHECKOUT_DISABLED, true);
  delete process.env.NEXT_PUBLIC_CHECKOUT_DISABLED;
  const live = await importFresh('../src/lib/checkout-status.ts?live=1');
  assert.equal(live.CHECKOUT_DISABLED, false);
  process.env.NEXT_PUBLIC_CHECKOUT_DISABLED = 'false';
  const explicitLive = await importFresh('../src/lib/checkout-status.ts?explicit=1');
  assert.equal(explicitLive.CHECKOUT_DISABLED, false, "only the exact string 'true' pauses checkout");
  delete process.env.NEXT_PUBLIC_CHECKOUT_DISABLED;
});

test('event types map to explicit stored statuses; unknown events are ignored', () => {
  assert.equal(statusForEvent('checkout.completed', undefined), 'active');
  assert.equal(statusForEvent('subscription.active', 'active'), 'active');
  assert.equal(statusForEvent('subscription.paid', 'active'), 'active');
  assert.equal(statusForEvent('subscription.update', 'past_due'), 'past_due');
  assert.equal(statusForEvent('subscription.trialing', 'trialing'), 'trialing');
  assert.equal(statusForEvent('subscription.scheduled_cancel', 'active'), 'scheduled_cancel');
  assert.equal(statusForEvent('subscription.canceled', 'canceled'), 'canceled');
  assert.equal(statusForEvent('subscription.expired', 'expired'), 'expired');
  assert.equal(statusForEvent('subscription.unpaid', 'unpaid'), 'unpaid');
  assert.equal(statusForEvent('subscription.past_due', 'past_due'), 'past_due');
  assert.equal(statusForEvent('subscription.paused', 'paused'), 'paused');
  assert.equal(statusForEvent('refund.created', undefined), 'refunded');
  assert.equal(statusForEvent('dispute.created', undefined), 'disputed');
  assert.equal(statusForEvent('subscription.unknown', 'active'), null);
  assert.equal(statusForEvent('payment.failed', undefined), null);
  assert.equal(statusForEvent('subscription.active', 'not-a-status'), 'active', 'unknown object status falls back to the event');
});

test('paid and grace states keep Pro until the period end; cancel-at-period-end is flagged', () => {
  for (const status of ['active', 'trialing', 'past_due'] as const) {
    assert.deepEqual(entitlementFor(status, FUTURE, NOW), {
      plan: 'pro',
      planExpiresAt: FUTURE,
      cancelAtPeriodEnd: false,
    });
  }
  assert.deepEqual(entitlementFor('scheduled_cancel', FUTURE, NOW), {
    plan: 'pro',
    planExpiresAt: FUTURE,
    cancelAtPeriodEnd: true,
  });
  // A missing/invalid period end never grants an indefinite expiry: the caller keeps the existing value.
  for (const periodEnd of [null, undefined, 'not-a-date']) {
    assert.deepEqual(entitlementFor('active', periodEnd, NOW), { plan: 'pro', planExpiresAt: null, cancelAtPeriodEnd: false });
  }
});

test('cancellation keeps access only until the paid period ends; terminal states revoke immediately', () => {
  assert.deepEqual(entitlementFor('canceled', FUTURE, NOW), { plan: 'pro', planExpiresAt: FUTURE, cancelAtPeriodEnd: true });
  assert.deepEqual(entitlementFor('canceled', PAST, NOW), { plan: 'free', planExpiresAt: null, cancelAtPeriodEnd: true });
  for (const status of ['pending', 'unpaid', 'expired', 'paused', 'refunded', 'disputed'] as const) {
    assert.deepEqual(entitlementFor(status, FUTURE, NOW), { plan: 'free', planExpiresAt: null, cancelAtPeriodEnd: false }, status);
  }
});

test('a missing period end falls back to a bounded window per plan', () => {
  const monthly = Date.parse(fallbackPeriodEnd('monthly', NOW));
  const annual = Date.parse(fallbackPeriodEnd('annual', NOW));
  assert.equal(Math.round((monthly - NOW) / DAY), 35);
  assert.equal(Math.round((annual - NOW) / DAY), 400);
});
