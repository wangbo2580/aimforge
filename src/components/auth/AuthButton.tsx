'use client';

// 登录入口：未配置 Supabase 时不渲染（惰性）。已登录显示 Account，未登录显示 Google 登录。

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { useI18n } from '@/lib/i18n';

export default function AuthButton() {
  const { locale } = useI18n();
  const [user, setUser] = useState<User | null>(null);
  const [isPro, setIsPro] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      setReady(true);
      if (data.user) {
        fetch('/api/me').then((response) => response.json()).then((result) => setIsPro(Boolean(result.isPro))).catch(() => undefined);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (!isSupabaseConfigured()) return null;

  const signIn = async () => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/account` },
    });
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
    <button
      onClick={signIn}
      className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-gray-800 hover:text-white md:px-4"
    >
      {locale === 'zh' ? '登录' : 'Sign in'}
    </button>
  );
}
