'use client';

// 客户端权益上下文：整站 fetch 一次 /api/me。
// ⚠️ 未配置 Supabase 时完全不 fetch，默认 isPro=false → 现有广告/UI 行为零变化。

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isSupabaseConfigured } from '@/lib/supabase/client';

import type { AdMode } from '@/lib/ad-policy';

interface EntState {
  adMode?: AdMode;
  isPro: boolean;
  signedIn: boolean;
  emailHint: string | null;
  loaded: boolean;
  unavailable?: boolean;
}

const Ctx = createContext<EntState>({ isPro: false, signedIn: false, emailHint: null, loaded: false });

export function EntitlementsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<EntState>(() => ({
    isPro: false,
    signedIn: false,
    emailHint: null,
    loaded: !isSupabaseConfigured(),
    unavailable: !isSupabaseConfigured(),
  }));

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    fetch('/api/me', { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) throw new Error('Account lookup unavailable');
        const data = await r.json();
        if (typeof data?.isPro !== 'boolean') throw new Error('Invalid entitlements');
        return data;
      })
      .then((d) => {
        if (active) setState({
          adMode: d.adMode === 'off' ? 'off' : d.signedIn === false && d.adMode === 'notice' ? 'notice' : 'ask',
          isPro: !!d.isPro,
          signedIn: !!d.signedIn,
          emailHint: typeof d.emailHint === 'string' ? d.emailHint : null,
          loaded: true,
        });
      })
      .catch(() => {
        if (active) setState({ isPro: false, signedIn: false, emailHint: null, unavailable: true, loaded: true });
      });
    return () => {
      active = false;
    };
  }, []);

  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export const useEntitlements = () => useContext(Ctx);
