// PayPal Webhook = 账单事实源。验签 + 幂等（webhook_events 唯一约束）+ 更新 plan/订阅。
// 用 service_role（绕 RLS）。

import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/lib/supabase/admin';
import { getSubscription, verifyWebhookSignature } from '@/lib/paypal';

interface WebhookEvent {
  id: string;
  event_type: string;
  resource?: {
    id?: string;
    billing_agreement_id?: string; // PAYMENT.SALE.* 事件里，订阅号在这里（resource.id 是销售单号）
    custom_id?: string;
    status?: string;
    plan_id?: string;
    billing_info?: { next_billing_time?: string };
  };
}

export async function POST(request: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.PAYPAL_WEBHOOK_ID) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  const raw = await request.text();
  let event: WebhookEvent;
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 });
  }

  const verified = await verifyWebhookSignature(
    {
      authAlgo: request.headers.get('paypal-auth-algo') ?? '',
      certUrl: request.headers.get('paypal-cert-url') ?? '',
      transmissionId: request.headers.get('paypal-transmission-id') ?? '',
      transmissionSig: request.headers.get('paypal-transmission-sig') ?? '',
      transmissionTime: request.headers.get('paypal-transmission-time') ?? '',
    },
    event
  ).catch(() => false);

  if (!verified) {
    return NextResponse.json({ error: 'invalid_signature' }, { status: 400 });
  }

  const admin = createAdminClient();

  // 幂等：只有 result=ok 才视为已处理。
  // processing 说明另一个请求仍在执行；error 允许删除旧占位后重新认领，供 PayPal/人工重放恢复。
  const { error: insErr } = await admin.from('webhook_events').insert({
    paypal_event_id: event.id,
    event_type: event.event_type,
    result: 'processing',
  });
  if (insErr) {
    if (insErr.code !== '23505') {
      console.error('PayPal webhook idempotency claim failed', insErr);
      return NextResponse.json({ error: 'idempotency_claim_failed' }, { status: 500 });
    }

    const { data: existing, error: readErr } = await admin
      .from('webhook_events')
      .select('result, processed_at')
      .eq('paypal_event_id', event.id)
      .maybeSingle();
    if (readErr) {
      return NextResponse.json({ error: 'idempotency_read_failed' }, { status: 500 });
    }
    if (existing?.result === 'ok') {
      return NextResponse.json({ received: true, duplicate: true });
    }
    const processingIsStale =
      existing?.result === 'processing' &&
      Date.now() - new Date(existing.processed_at).getTime() > 5 * 60_000;
    if (existing?.result === 'processing' && !processingIsStale) {
      return NextResponse.json({ error: 'event_processing' }, { status: 409 });
    }

    const { error: deleteErr } = await admin
      .from('webhook_events')
      .delete()
      .eq('paypal_event_id', event.id)
      .neq('result', 'ok');
    if (deleteErr) {
      return NextResponse.json({ error: 'idempotency_reset_failed' }, { status: 500 });
    }

    const { error: retryClaimErr } = await admin.from('webhook_events').insert({
      paypal_event_id: event.id,
      event_type: event.event_type,
      result: 'processing',
    });
    if (retryClaimErr) {
      return NextResponse.json({ error: 'event_retry_conflict' }, { status: 409 });
    }
  }

  try {
    await handleEvent(admin, event);
    const { error: doneErr } = await admin
      .from('webhook_events')
      .update({ result: 'ok' })
      .eq('paypal_event_id', event.id);
    if (doneErr) throw doneErr;
  } catch (e) {
    console.error('PayPal webhook processing failed', {
      eventId: event.id,
      eventType: event.event_type,
      error: e,
    });
    await admin
      .from('webhook_events')
      .update({ result: `error: ${String(e)}` })
      .eq('paypal_event_id', event.id);
    // 必须返回非 2xx，PayPal 才会重试；同一 event 重放时上面的 error 分支会重新认领。
    return NextResponse.json({ error: 'event_processing_failed' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function handleEvent(admin: SupabaseClient, event: WebhookEvent) {
  const type = event.event_type;
  const resource = event.resource ?? {};

  // 订阅号：订阅类事件（BILLING.SUBSCRIPTION.*）在 resource.id；
  // 支付类事件（PAYMENT.SALE.COMPLETED 续费到账）在 resource.billing_agreement_id。
  const subscriptionId = resource.billing_agreement_id ?? resource.id;
  if (!subscriptionId) throw new Error('missing_subscription_id');

  // 拉最新订阅详情（status + custom_id + 下次计费时间）——续费靠它拿到顺延后的到期时间
  let sub = resource;
  try {
    const fresh = await getSubscription(subscriptionId);
    sub = { ...resource, ...fresh };
  } catch {
    // 用 resource 里的字段兜底
  }

  const status = sub.status;
  const nextBilling = sub.billing_info?.next_billing_time ?? null;
  const nowIso = new Date().toISOString();

  // 用户映射：custom_id（创建订阅时写入，订阅事件带）→ 已存订阅行反查
  //（支付/续费事件 resource 无 custom_id，靠首次激活时写入的行反查 user_id）
  let uid: string | null = resource.custom_id ?? sub.custom_id ?? null;
  if (!uid) {
    const { data: existing } = await admin
      .from('subscriptions')
      .select('user_id')
      .eq('paypal_subscription_id', subscriptionId)
      .maybeSingle();
    uid = (existing?.user_id as string | undefined) ?? null;
  }
  if (!uid) throw new Error('missing_subscription_user');

  // 只写有值的字段，避免用兜底 null 覆盖已存的 plan_id / current_period_end
  const subRow: Record<string, unknown> = {
    user_id: uid,
    paypal_subscription_id: subscriptionId,
    status: status ?? null,
    updated_at: nowIso,
  };
  if (sub.plan_id) subRow.plan_id = sub.plan_id;
  if (nextBilling) subRow.current_period_end = nextBilling;
  const { error: subErr } = await admin
    .from('subscriptions')
    .upsert(subRow, { onConflict: 'paypal_subscription_id' });
  if (subErr) throw subErr;

  const activate =
    status === 'ACTIVE' ||
    type === 'BILLING.SUBSCRIPTION.ACTIVATED' ||
    type === 'PAYMENT.SALE.COMPLETED';
  const expired =
    status === 'EXPIRED' ||
    status === 'SUSPENDED' ||
    type === 'BILLING.SUBSCRIPTION.EXPIRED' ||
    type === 'BILLING.SUBSCRIPTION.SUSPENDED';
  const cancelled =
    status === 'CANCELLED' || type === 'BILLING.SUBSCRIPTION.CANCELLED';

  if (activate) {
    // 到下次计费时间前有效；续费事件带来新的 next_billing_time → plan_expires_at 顺延
    const patch: Record<string, unknown> = { plan: 'pro', updated_at: nowIso };
    if (nextBilling) patch.plan_expires_at = nextBilling; // 拿不到就不动已有到期，避免误降级付费用户
    const { error: profileErr } = await admin.from('profiles').update(patch).eq('id', uid);
    if (profileErr) throw profileErr;
  } else if (expired) {
    const { error: profileErr } = await admin
      .from('profiles')
      .update({ plan: 'free', updated_at: nowIso })
      .eq('id', uid);
    if (profileErr) throw profileErr;
  } else if (cancelled) {
    // 保留 Pro 到期末（plan_expires_at 不动），到期后 getEntitlements 自动降级
    const { error: cancelErr } = await admin
      .from('subscriptions')
      .update({ cancel_at_period_end: true })
      .eq('paypal_subscription_id', subscriptionId);
    if (cancelErr) throw cancelErr;
  }
}
