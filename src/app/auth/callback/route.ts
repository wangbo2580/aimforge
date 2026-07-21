// Supabase OAuth 回调：用 code 换 session，写 cookie，跳回目标页。

import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  appendQueryParams,
  normalizeAuthFlowId,
  normalizeAuthIntent,
  normalizeAuthSource,
  normalizeNextPath,
} from '@/lib/auth-flow';

function redirectOrigin(request: Request, origin: string) {
  if (process.env.NODE_ENV === 'development') return origin;
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  return forwardedHost ? `https://${forwardedHost}` : origin;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = normalizeNextPath(searchParams.get('next'));
  const source = normalizeAuthSource(searchParams.get('source'));
  const intent = normalizeAuthIntent(searchParams.get('intent'));
  const authFlowId = normalizeAuthFlowId(searchParams.get('auth_flow_id'));
  const destinationOrigin = redirectOrigin(request, origin);

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.redirect(`${destinationOrigin}${appendQueryParams(next, {
      auth_result: 'error',
      auth_error: 'not_configured',
      auth_source: source,
      auth_intent: intent,
      auth_flow_id: authFlowId,
    })}`);
  }

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const createdAt = data.user?.created_at ? Date.parse(data.user.created_at) : 0;
      const profileCreated = createdAt > 0 && Date.now() - createdAt < 2 * 60 * 1000;
      console.log(JSON.stringify({ level: 'info', message: 'OAuth callback succeeded', source, intent, profileCreated }));
      return NextResponse.redirect(`${destinationOrigin}${appendQueryParams(next, {
        auth_result: 'success',
        auth_source: source,
        auth_intent: intent,
        auth_flow_id: authFlowId,
        profile_created: profileCreated ? '1' : undefined,
      })}`);
    }

    console.error(JSON.stringify({ level: 'error', message: 'OAuth code exchange failed', source, intent, error: error.message }));
  }

  return NextResponse.redirect(`${destinationOrigin}${appendQueryParams(next, {
    auth_result: 'error',
    auth_error: code ? 'exchange_failed' : 'missing_code',
    auth_source: source,
    auth_intent: intent,
    auth_flow_id: authFlowId,
  })}`);
}
