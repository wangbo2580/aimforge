// 给客户端读当前用户权益（是否登录 / 是否 Pro）。用于隐藏广告、切 Pro UI。
// 真正的权益校验仍在各 Pro API 服务端做，这里只用于 UI。

import { NextResponse } from 'next/server';
import { getEntitlements } from '@/lib/entitlements';
import { getBillingProvider } from '@/lib/billing/repository';

function accountEmailHint(value: string | null): string | null {
  if (!value) return null;
  const [local, domain] = value.split('@');
  if (!local || !domain) return null;
  return `${local.slice(0, 1)}***@${domain}`;
}

export async function GET() {
  const ent = await getEntitlements();
  // Only Pro users have a billing record worth looking up; a lookup failure must never
  // break the entitlement response the whole UI depends on.
  let billingProvider: 'creem' | 'paypal' | null = null;
  if (ent.isPro && ent.userId) {
    try {
      billingProvider = await getBillingProvider(ent.userId);
    } catch {
      billingProvider = null;
    }
  }
  return NextResponse.json({
    isPro: ent.isPro,
    signedIn: Boolean(ent.userId),
    emailHint: accountEmailHint(ent.email),
    billingProvider,
  });
}
