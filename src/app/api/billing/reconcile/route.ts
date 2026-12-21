// Recover a completed checkout whose webhook is delayed. Only ever acts on the
// authenticated user's own pending order, in the configured environment.

import { NextResponse } from 'next/server';
import { getEntitlements } from '@/lib/entitlements';
import { checkoutConfiguration, creemMode } from '@/lib/creem/config';
import { CreemClientError, getCheckout } from '@/lib/creem/client';
import { getOrderByCheckoutId, getResumableOrder, markOrderFailed } from '@/lib/billing/repository';
import { completeCheckoutFromProvider, record } from '@/lib/billing/webhook';

export const dynamic = 'force-dynamic';

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { 'cache-control': 'no-store' } });
}

export async function GET(request: Request) {
  const ent = await getEntitlements();
  if (!ent.userId) return json({ error: 'unauthorized' }, 401);
  const mode = creemMode();
  if (!checkoutConfiguration().enabled || !mode) return json({ error: 'not_configured' }, 503);

  const url = new URL(request.url);
  const requestedCheckoutId = url.searchParams.get('checkout_id');
  let orderId: string | null = null;
  let checkoutId: string | null = null;

  if (requestedCheckoutId && /^[\w-]{8,80}$/.test(requestedCheckoutId)) {
    // Bind to a local order before trusting anything the provider returns.
    const order = await getOrderByCheckoutId(requestedCheckoutId);
    if (!order || order.user_id !== ent.userId) return json({ error: 'order_not_found' }, 404);
    if (order.mode !== mode) return json({ error: 'order_not_found' }, 404);
    if (order.status === 'completed') return json({ status: 'completed' });
    orderId = order.id;
    checkoutId = order.creem_checkout_id;
  } else {
    for (const plan of ['monthly', 'annual'] as const) {
      const pending = await getResumableOrder(ent.userId, mode, plan);
      if (pending) {
        orderId = pending.id;
        checkoutId = pending.creem_checkout_id;
        break;
      }
    }
  }
  if (!orderId || !checkoutId) return json({ status: 'none' });

  try {
    const fresh = record(await getCheckout(checkoutId));
    if (record(fresh).mode && record(fresh).mode !== mode) return json({ error: 'environment_mismatch' }, 409);
    const status = typeof fresh.status === 'string' ? fresh.status : '';
    if (status === 'completed') {
      const outcome = await completeCheckoutFromProvider(fresh, mode);
      return outcome.ok ? json({ status: 'completed' }) : json({ status: 'pending', reason: outcome.reason }, 409);
    }
    if (status === 'expired') {
      await markOrderFailed(orderId).catch(() => undefined);
      return json({ status: 'expired' });
    }
    return json({ status: status || 'pending' });
  } catch (error) {
    if (error instanceof CreemClientError) return json({ error: 'provider_unavailable' }, 502);
    throw error;
  }
}
