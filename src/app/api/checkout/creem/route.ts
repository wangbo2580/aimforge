// Start a Creem checkout. The browser only sends a plan key; the server selects the
// product, creates the local pending order FIRST, then calls Creem. A still-payable
// checkout for the same plan is resumed; a completed one is reconciled instead of
// letting the user pay twice.

import { NextResponse } from 'next/server';
import { getEntitlements } from '@/lib/entitlements';
import { checkoutConfiguration, creemMode, PLANS, planKey, productIdFor, siteOrigin } from '@/lib/creem/config';
import { createCheckout, CreemClientError, getCheckout } from '@/lib/creem/client';
import {
  attachCheckout,
  createPendingOrder,
  getResumableOrder,
  markOrderFailed,
} from '@/lib/billing/repository';
import { completeCheckoutFromProvider, record } from '@/lib/billing/webhook';

export const dynamic = 'force-dynamic';

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { 'cache-control': 'no-store' } });
}

export async function POST(request: Request) {
  const config = checkoutConfiguration();
  if (!config.enabled) return json({ error: 'checkout_not_configured', reason: config.reason }, 503);
  const mode = creemMode();
  if (!mode) return json({ error: 'checkout_not_configured', reason: 'mode_not_configured' }, 503);

  const ent = await getEntitlements();
  if (!ent.userId) return json({ error: 'unauthorized' }, 401);
  if (ent.lookupFailed) return json({ error: 'account_unavailable' }, 503);
  if (ent.isPro) return json({ error: 'already_pro' }, 409);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  const plan = planKey(body && typeof body === 'object' ? (body as { plan?: unknown }).plan : null);
  if (!plan) return json({ error: 'invalid_plan' }, 400);
  const productId = productIdFor(plan);
  if (!productId) return json({ error: 'plan_not_configured' }, 503);

  const origin = siteOrigin(request.url);
  const successUrl = `${origin}/billing/return?checkout_id={checkout_id}`;

  // Resume or settle an unfinished checkout for the same plan before creating another.
  try {
    const existing = await getResumableOrder(ent.userId, mode, plan);
    if (existing?.creem_checkout_id) {
      try {
        const fresh = record(await getCheckout(existing.creem_checkout_id));
        const freshStatus = typeof fresh.status === 'string' ? fresh.status : '';
        if (freshStatus === 'completed') {
          const completed = await completeCheckoutFromProvider(fresh, mode);
          return completed.ok
            ? json({ error: 'already_paid' }, 409)
            : json({ error: 'checkout_recovery_mismatch' }, 409);
        }
        if (freshStatus === 'expired') {
          await markOrderFailed(existing.id);
        } else if (existing.creem_checkout_url) {
          return json({ checkoutUrl: existing.creem_checkout_url, checkoutId: existing.creem_checkout_id, plan, resumed: true });
        }
      } catch (error) {
        if (error instanceof CreemClientError) {
          // Unknown state: do not issue a second payment link during an outage.
          return json({ error: 'provider_unavailable' }, 502);
        } else {
          throw error;
        }
      }
    }
  } catch {
    return json({ error: 'checkout_unavailable' }, 503);
  }

  const orderId = crypto.randomUUID();
  try {
    await createPendingOrder({
      orderId,
      userId: ent.userId,
      mode,
      plan,
      productId,
      amount: PLANS[plan].priceCents,
      currency: PLANS[plan].currency,
    });
  } catch (error) {
    console.error('[creem] create pending order failed', { reason: error instanceof Error ? error.name : 'unknown' });
    return json({ error: 'checkout_unavailable' }, 503);
  }

  try {
    const checkout = await createCheckout({
      productId,
      requestId: orderId,
      successUrl,
      email: ent.email,
      metadata: { userId: ent.userId, plan, orderId },
    });
    await attachCheckout(orderId, checkout.id, checkout.url);
    return json({ checkoutUrl: checkout.url, checkoutId: checkout.id, plan, resumed: false });
  } catch (error) {
    await markOrderFailed(orderId).catch(() => undefined);
    // Provider responses may contain account/request details; never return them.
    const reason = error instanceof CreemClientError ? error.message.split(':')[0] : 'unknown';
    console.error('[creem] create checkout failed', { reason });
    return json({ error: 'checkout_provider_error' }, 502);
  }
}
