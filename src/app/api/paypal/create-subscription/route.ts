// 创建 PayPal 订阅 → 返回 approve URL。登录必需；已是 Pro 则拒绝。

import { NextResponse } from 'next/server';
import { getEntitlements } from '@/lib/entitlements';
import { createSubscription, paypalConfigured } from '@/lib/paypal';
import { subscriptionPlan } from '@/lib/checkout-response';

export async function POST(request: Request) {
  if (!paypalConfigured()) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  const ent = await getEntitlements();
  if (!ent.userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ent.isPro) return NextResponse.json({ error: 'already_pro' }, { status: 409 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const plan = subscriptionPlan(body);
  if (!plan) return NextResponse.json({ error: 'invalid_plan' }, { status: 400 });
  const planId =
    plan === 'annual'
      ? process.env.PAYPAL_PLAN_ID_ANNUAL
      : process.env.PAYPAL_PLAN_ID_MONTHLY;
  if (!planId) {
    return NextResponse.json({ error: 'plan_not_configured' }, { status: 503 });
  }

  const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;

  try {
    const { id, approveUrl } = await createSubscription({
      planId,
      userId: ent.userId,
      returnUrl: `${site}/billing/return`,
      cancelUrl: `${site}/upgrade?cancelled=1`,
    });
    if (!approveUrl) {
      return NextResponse.json({ error: 'no_approve_url' }, { status: 502 });
    }
    return NextResponse.json({ subscriptionId: id, approveUrl });
  } catch {
    // Provider responses may contain account/request details; never return them.
    console.error('[paypal] create-subscription failed');
    return NextResponse.json({ error: 'checkout_provider_error' }, { status: 502 });
  }
}
