// Retired: new Pro subscriptions are created through Creem at /api/checkout/creem.
// Kept as an explicit 410 so stale clients, cached bundles or old links can never
// start a PayPal subscription, and so the retirement is observable in logs.
// Existing PayPal subscriptions are still served by /api/paypal/webhook and /api/paypal/cancel.

import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST() {
  return NextResponse.json(
    { error: 'checkout_moved', provider: 'creem' },
    { status: 410, headers: { 'cache-control': 'no-store' } },
  );
}
