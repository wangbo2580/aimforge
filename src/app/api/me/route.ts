// 给客户端读当前用户权益（是否登录 / 是否 Pro）。用于隐藏广告、切 Pro UI。
// 真正的权益校验仍在各 Pro API 服务端做，这里只用于 UI。

import { adModeForRequest, type EdgeLocation } from '@/lib/ad-policy';
import { NextResponse } from 'next/server';
import { getEntitlements } from '@/lib/entitlements';

function accountEmailHint(value: string | null): string | null {
  if (!value) return null;
  const [local, domain] = value.split('@');
  if (!local || !domain) return null;
  return `${local.slice(0, 1)}***@${domain}`;
}

export async function GET(request: Request) {
  const ent = await getEntitlements();
  // OpenNext exposes the current Worker's request.cf through request-local context.
  const context = (globalThis as unknown as Record<symbol, { cf?: EdgeLocation } | undefined>)[Symbol.for('__cloudflare-context__')];
  const account = ent.lookupFailed ? 'unknown' : ent.isPro ? 'pro' : ent.userId ? 'signed-in' : 'guest';
  return NextResponse.json({
    adMode: adModeForRequest(request.headers, context?.cf, account, process.env.CS2_DISABLE_NOTICE_ADS === '1'),
    isPro: ent.isPro,
    signedIn: Boolean(ent.userId),
    emailHint: accountEmailHint(ent.email),
  }, { headers: { 'Cache-Control': 'private, no-store, max-age=0', Vary: 'Cookie, Sec-GPC, DNT' } });
}
