'use client';

// /api/me uses server-side configuration even when a build lacks the browser SDK settings.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AdMode } from '@/lib/ad-policy';

interface EntState {
  adMode?: AdMode;
  measurementMode?: 'automatic' | 'ask' | 'off';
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
    loaded: false,
  }));

  useEffect(() => {
    let active = true;
    fetch('/api/me', { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) throw new Error('Account lookup unavailable');
        const data = await r.json();
        if (typeof data?.isPro !== 'boolean' || typeof data.signedIn !== 'boolean'
          || !['ask', 'off', 'notice'].includes(data.adMode)) {
          throw new Error('Invalid entitlements');
        }
        return data;
      })
      .then((d) => {
        if (active) setState({
          adMode: d.adMode,
          measurementMode: d.measurementMode === 'off' ? 'off' : d.measurementMode === 'automatic' ? 'automatic' : 'ask',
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
