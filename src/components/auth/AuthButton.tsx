'use client';

// 登录入口：未配置 Supabase 时不渲染（惰性）。已登录显示 Account，未登录显示 Google 登录。

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { useI18n } from '@/lib/i18n';
import { trackEvent, trackEventAwaitable } from '@/lib/analytics';
import {
  AuthIntent,
  createAuthFlowId,
  normalizeAuthSource,
  normalizeNextPath,
} from '@/lib/auth-flow';
import { getCommunityAttributionParams } from '@/lib/community-attribution';
import { useAuthSession } from '@/components/analytics/AuthSessionTracker';
import { useEntitlements } from '@/lib/entitlements/context';

interface AuthButtonProps {
  source?: string;
  intent?: AuthIntent;
  nextPath?: string;
  label?: { en: string; zh: string };
  className?: string;
}

export default function AuthButton({
  source = 'header',
  intent = 'account',
  nextPath = '/account',
  label,
  className,
}: AuthButtonProps = {}) {
  const { locale } = useI18n();
  const { user, ready } = useAuthSession();
  const { isPro } = useEntitlements();
  const [signingIn, setSigningIn] = useState(false);
  const [signInError, setSignInError] = useState(false);

  useEffect(() => {
    if (!ready || user) return;
    trackEvent('auth_prompt_view', { source, intent, provider: 'google' });
  }, [intent, ready, source, user]);

  if (!isSupabaseConfigured()) return null;

  const signIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    setSignInError(false);
    const authFlowId = createAuthFlowId();
    const authSource = normalizeAuthSource(source);
    trackEvent('auth_click', {
      source: authSource,
      intent,
      provider: 'google',
      auth_flow_id: authFlowId,
      ...getCommunityAttributionParams(),
    });

    const supabase = createClient();
    const callbackParams = new URLSearchParams({
      next: normalizeNextPath(nextPath),
      source: authSource,
      intent,
      auth_flow_id: authFlowId,
    });

    await trackEventAwaitable('oauth_started', {
      source: authSource,
      intent,
      provider: 'google',
      auth_flow_id: authFlowId,
      ...getCommunityAttributionParams(),
    }, 400);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?${callbackParams.toString()}`,
      },
    });

    if (error) {
      setSigningIn(false);
      setSignInError(true);
      trackEvent('oauth_start_error', {
        source: authSource,
        intent,
        provider: 'google',
        auth_flow_id: authFlowId,
        error_code: error.code ?? 'oauth_start_failed',
      });
    }
  };

  if (!ready) return null;

  if (user) {
    const avatarUrl = user.user_metadata?.avatar_url as string | undefined;
    const displayName = (user.user_metadata?.full_name as string | undefined) ?? user.email ?? 'Account';
    return (
      <Link
        href="/account"
        aria-label={`${displayName}${locale === 'zh' ? '的账号' : ' account'}${isPro ? ', Pro' : ''}`}
        className="flex shrink-0 items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-blue-200 transition-colors hover:bg-gray-800 hover:text-white"
      >
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 bg-cover bg-center text-xs font-bold text-white ring-2 ring-blue-400/40"
          style={avatarUrl ? { backgroundImage: `url(${avatarUrl})` } : undefined}
        >
          {!avatarUrl && displayName.slice(0, 1).toUpperCase()}
        </span>
        <span className="hidden max-w-28 truncate lg:inline">{displayName.split(' ')[0]}</span>
        {isPro && <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-blue-200">Pro</span>}
      </Link>
    );
  }

  return (
    <span className="inline-flex flex-col items-center">
      <button
        type="button"
        onClick={signIn}
        disabled={signingIn}
        className={className ?? 'shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-gray-800 hover:text-white disabled:cursor-wait disabled:opacity-60 md:px-4'}
      >
        {signingIn
          ? (locale === 'zh' ? '正在连接 Google…' : 'Connecting to Google…')
          : label
          ? (locale === 'zh' ? label.zh : label.en)
          : (locale === 'zh' ? '登录' : 'Sign in')}
      </button>
      {signInError && (
        <span className="mt-1 text-xs text-red-300">
          {locale === 'zh' ? '暂时无法打开 Google 登录，请重试。' : 'Could not open Google sign-in. Please try again.'}
        </span>
      )}
    </span>
  );
}
