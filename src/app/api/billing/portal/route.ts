// Creem Customer Portal. The customer id is read from server-side billing records;
// the client never supplies one.

import { NextResponse } from 'next/server';
import { getEntitlements } from '@/lib/entitlements';
import { checkoutConfiguration } from '@/lib/creem/config';
import { createCustomerPortalLink, CreemClientError } from '@/lib/creem/client';
import { getCreemCustomerId } from '@/lib/billing/repository';

export const dynamic = 'force-dynamic';

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { 'cache-control': 'no-store' } });
}

export async function POST() {
  const ent = await getEntitlements();
  if (!ent.userId) return json({ error: 'unauthorized' }, 401);
  if (!checkoutConfiguration().enabled) return json({ error: 'not_configured' }, 503);

  const customerId = await getCreemCustomerId(ent.userId);
  if (!customerId) return json({ error: 'no_billing_customer' }, 404);

  try {
    const url = await createCustomerPortalLink(customerId);
    return json({ url });
  } catch (error) {
    const reason = error instanceof CreemClientError ? error.message.split(':')[0] : 'unknown';
    console.error('[creem] portal link failed', { reason });
    return json({ error: 'portal_unavailable' }, 502);
  }
}
