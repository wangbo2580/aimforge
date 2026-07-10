'use client';

// 登录入口：未配置 Supabase 时不渲染（惰性）。已登录显示 Account，未登录显示 Google 登录。

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export default function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      setReady(true);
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
    return (
      <Link
        href="/account"
        className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-blue-300 transition-colors hover:bg-gray-800 hover:text-white md:px-4"
      >
        Account
      </Link>
    );
  }

  return (
    <button
      onClick={signIn}
      className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-gray-800 hover:text-white md:px-4"
    >
      Sign in
    </button>
  );
}
