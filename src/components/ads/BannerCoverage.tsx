'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useEntitlements } from '@/lib/entitlements/context';
import { basicAllowed } from '@/lib/measurement';
import { reportSiteEvent } from '@/lib/site-events';
import { useAdChoice } from './AdChoice';

type Policy = {
  enabled: boolean;
  path: string;
  choice: ReturnType<typeof useAdChoice>;
  state: ReturnType<typeof useEntitlements>;
};

// A snapshot, not a lifetime verdict. The first later request records a
// transition separately. Never attach a visitor ID or a raw location.
function reason({ enabled, path, choice, state }: Policy, host: HTMLElement | null) {
  if (!enabled) return 'no_placement';
  if (process.env.NEXT_PUBLIC_NATIVE_ADS_PAUSED === '1') return 'paused';
  if (window.top !== window) return 'embedded';
  if (!state.loaded) return 'policy_pending';
  if (state.unavailable) return 'policy_unavailable';
  if (state.isPro) return 'pro';
  if (state.adMode === 'off') return 'off';
  if (choice === 'denied') return 'declined';
  if (!host) return path.startsWith('/play/') ? 'await_result' : 'not_mounted';
  const width = Math.min(host.clientWidth, host.getBoundingClientRect().width, document.documentElement.clientWidth);
  if (width < 728) return 'narrow';
  if (choice === 'pending') return 'policy_pending';
  if (state.adMode !== 'notice' && choice !== 'granted') return 'await_consent';
  if (navigator.onLine === false) return 'offline';
  if (document.hidden) return 'background';
  if (document.documentElement.hasAttribute('data-placement-existing')) return 'existing_tag';
  return 'not_started';
}

export default function BannerCoverage({ enabled }: { enabled: boolean }) {
  const path = usePathname();
  const state = useEntitlements();
  const choice = useAdChoice();
  const policy = useRef<Policy>({ enabled, path, state, choice });
  useEffect(() => {
    policy.current = { enabled, path, state, choice };
  }, [enabled, path, state, choice]);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production' || navigator.webdriver) return;
    let sampled = false;
    const inspect = (point: 'exit' | '2s') => {
      if (sampled || location.pathname !== path || !basicAllowed() || policy.current.choice === 'gpc') return;
      const doc = document.documentElement;
      if (doc.hasAttribute('data-placement-started')) return;
      const host = document.querySelector<HTMLElement>('[data-banner-host]');
      const why = reason(policy.current, host);
      sampled = true;
      if (enabled) doc.setAttribute('data-placement-delay', why);
      reportSiteEvent('ad_skip_' + why, {
        reason: why, checkpoint: point, ad_format: '728x90',
        slot_id: host?.dataset.bannerHost, flow_version: 2,
      });
    };
    const timer = window.setTimeout(() => inspect('2s'), 2000);
    const exit = () => inspect('exit');
    window.addEventListener('pagehide', exit);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pagehide', exit);
    };
  }, [path, enabled]);
  return null;
}
