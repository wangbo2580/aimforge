'use client';

// 客户端权益上下文：整站 fetch 一次 /api/me。
// ⚠️ 未配置 Supabase 时完全不 fetch，默认 isPro=false → 现有广告/UI 行为零变化。

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isSupabaseConfigured } from '@/lib/supabase/client';

interface EntState {
  isPro: boolean;
  signedIn: boolean;
  loaded: boolean;
}

const Ctx = createContext<EntState>({ isPro: false, signedIn: false, loaded: false });

export function EntitlementsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<EntState>({ isPro: false, signedIn: false, loaded: false });

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setState({ isPro: false, signedIn: false, loaded: true });
      return;
    }
    let active = true;
    fetch('/api/me')
      .then((r) => (r.ok ? r.json() : { isPro: false, signedIn: false }))
      .then((d) => {
        if (active) setState({ isPro: !!d.isPro, signedIn: !!d.signedIn, loaded: true });
      })
      .catch(() => {
        if (active) setState({ isPro: false, signedIn: false, loaded: true });
      });
    return () => {
      active = false;
    };
  }, []);

  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export const useEntitlements = () => useContext(Ctx);
