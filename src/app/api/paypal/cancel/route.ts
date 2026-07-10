// 用户主动取消订阅。取消后保留 Pro 到当前周期末（webhook 置 cancel_at_period_end）。

import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getEntitlements } from '@/lib/entitlements';
import { cancelSubscription, paypalConfigured } from '@/lib/paypal';

export async function POST() {
  if (!paypalConfigured()) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  const ent = await getEntitlements();
  if (!ent.userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const supabase = await createClient();
  const { data: sub } = await supabase
    .from('subscriptions')
    .select('paypal_subscription_id')
    .eq('user_id', ent.userId)
    .eq('status', 'ACTIVE')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!sub?.paypal_subscription_id) {
    return NextResponse.json({ error: 'no_active_subscription' }, { status: 404 });
  }

  const ok = await cancelSubscription(sub.paypal_subscription_id);
  if (!ok) return NextResponse.json({ error: 'cancel_failed' }, { status: 502 });

  return NextResponse.json({ cancelled: true });
}
