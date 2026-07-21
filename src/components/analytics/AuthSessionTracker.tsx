'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { trackEvent, setAnalyticsUser } from '@/lib/analytics';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

let lastResolvedIdentityKey: string | null = null;

interface AuthSessionState {
  user: User | null;
  ready: boolean;
}

const AuthSessionContext = createContext<AuthSessionState>({
  user: null,
  ready: false,
});

export default function AuthSessionTracker({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthSessionState>(() => ({
    user: null,
    ready: !isSupabaseConfigured(),
  }));

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      if (lastResolvedIdentityKey !== 'anonymous') {
        lastResolvedIdentityKey = 'anonymous';
        setAnalyticsUser(null, 'anonymous');
        trackEvent('auth_session_resolved', {
          login_state: 'anonymous',
          auth_event: 'not_configured',
          page_path: window.location.pathname,
        });
      }
      return;
    }

    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const userId = session?.user.id ?? null;
      const loginState = userId ? 'signed_in' : 'anonymous';
      const identityKey = userId ? `signed_in:${userId}` : 'anonymous';

      setState({ user: session?.user ?? null, ready: true });
      if (lastResolvedIdentityKey === identityKey) return;

      lastResolvedIdentityKey = identityKey;
      setAnalyticsUser(userId, loginState);
      trackEvent('auth_session_resolved', {
        login_state: loginState,
        auth_event: event.toLowerCase(),
        page_path: window.location.pathname,
      });
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthSessionContext.Provider value={state}>
      {children}
    </AuthSessionContext.Provider>
  );
}

export const useAuthSession = () => useContext(AuthSessionContext);
