'use client';

import { useEffect, useRef } from 'react';
import { useMeasurement } from './MeasurementSettings';
import * as siteConfig from '@/config/site-settings';

type GtagFn = (...args: unknown[]) => void;
type ClarityFn = GtagFn & { q?: unknown[] };

interface AnalyticsWindow extends Window {
  dataLayer?: unknown[];
  gtag?: GtagFn;
  clarity?: ClarityFn;
}

// Preview deployment hosts — the vendor tags never load there, even if a
// preview happened to be built with NEXT_PUBLIC_BUILD_ENV=production.
const SITE_ORIGIN = 'https://www.cs2practice.com';

// Loads the analytics vendor tags written once in
// src/config/site-settings.ts. It renders nothing: on mount, on the
// production build only, it reads analyticsTags and appends one script per
// present key to document.head, so a later id change needs no code change.
// Every vendor bootstrap is ordinary code here, never script text, and the
// only addresses in this file are the vendors' own loader URLs.
export default function AnalyticsTags() {
  const { enabled, loaded, ask } = useMeasurement();
  const started = useRef(false);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production') return;
    if (window.location.origin !== SITE_ORIGIN) return;

    const analyticsTags = siteConfig.analyticsTags;
    const w = window as AnalyticsWindow;
    const load = (src: string, attrs: Record<string, string> = {}) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      for (const [name, value] of Object.entries(attrs)) {
        script.setAttribute(name, value);
      }
      document.head.appendChild(script);
    };

    if (analyticsTags.cloudflare && !document.querySelector('script[data-cf-beacon]')) {
      load('https://static.cloudflareinsights.com/beacon.min.js', {
        'data-cf-beacon': JSON.stringify({ token: analyticsTags.cloudflare }),
      });
    }
    if (!loaded) return;
    if (!enabled) {
      window.__cs2AnalyticsQueue = [];
      if (started.current) {
        w.gtag?.('consent', 'update', { analytics_storage: 'denied' });
        w.clarity?.('consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' });
        // Stop already-running SDKs after a persisted withdrawal.
        try { if (localStorage.getItem('cs2_measurement_v1') === 'no') location.reload(); } catch { /* denied above */ }
      }
      return;
    }
    if (started.current) return;
    started.current = true;
    const ga = process.env.NEXT_PUBLIC_GA_ID || analyticsTags.ga4;
    w.dataLayer = w.dataLayer || [];
    // eslint-disable-next-line prefer-rest-params -- gtag queues the native Arguments object, not an array.
    w.gtag = function () { w.dataLayer!.push(arguments); };
    w.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied',
      ad_personalization: 'denied', ad_user_data: 'denied' });
    if (ga) {
      w.gtag('js', new Date());
      const identity = window.__cs2AnalyticsIdentity;
      if (identity) w.gtag('set', 'user_properties', { login_state: identity.loginState });
      w.gtag('config', ga, { user_id: identity?.userId ?? null, allow_google_signals: false });
      if (!ask) for (const [event, props] of window.__cs2AnalyticsQueue ?? []) w.gtag('event', event, props);
      window.__cs2AnalyticsQueue = [];
      load('https://www.googletagmanager.com/gtag/js?id=' + ga);
    }

    // Google Tag Manager — the gtm.start event, then the loader script.
    if (analyticsTags.gtm) {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      load(`https://www.googletagmanager.com/gtm.js?id=${analyticsTags.gtm}`);
    }

    // Microsoft Clarity — queueing stub first, then the tag script.
    if (analyticsTags.clarity) {
      w.clarity =
        w.clarity ||
        (function () {
          ((w.clarity as ClarityFn).q = (w.clarity as ClarityFn).q || []).push(
            // eslint-disable-next-line prefer-rest-params -- preserve the Clarity bootstrap queue format.
            arguments,
          );
        } as ClarityFn);
      w.clarity('consentv2', { analytics_Storage: 'granted', ad_Storage: 'denied' });
      load(`https://www.clarity.ms/tag/${analyticsTags.clarity}`);
    }

  }, [loaded, enabled, ask]);

  return null;
}
