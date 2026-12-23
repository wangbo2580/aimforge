'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { basicAllowed, isPublicPath, pageDetails } from '@/lib/measurement';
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

function clearCookies(match: RegExp) {
  for (const item of document.cookie.split(';')) {
    const name = item.trim().split('=')[0];
    if (!match.test(name)) continue;
    for (const domain of ['', '; Domain=cs2practice.com', '; Domain=www.cs2practice.com']) {
      document.cookie = name + '=; Max-Age=0; Path=/' + domain;
    }
  }
}

export default function AnalyticsTags() {
  const { enabled, loaded, ask, recording, blocked, choice } = useMeasurement();
  const path = usePathname();
  const started = useRef(false);
  const replayStarted = useRef(false);
  const previous = useRef<string | null>(null);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production' || window.location.origin !== SITE_ORIGIN) return;
    const tags = siteConfig.analyticsTags;
    const ga = process.env.NEXT_PUBLIC_GA_ID || tags.ga4;
    const w = window as AnalyticsWindow;
    const load = (src: string, attrs: Record<string, string> = {}) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      for (const [name, value] of Object.entries(attrs)) script.setAttribute(name, value);
      document.head.appendChild(script);
    };
    if (tags.cloudflare && basicAllowed() && !document.querySelector('script[data-cf-beacon]')) {
      load('https://static.cloudflareinsights.com/beacon.min.js', {
        'data-cf-beacon': JSON.stringify({ token: tags.cloudflare }),
      });
    }
    if (!loaded) return;
    const publicPage = isPublicPath(path);
    const disabled = !enabled || !publicPage;
    const stopReplay = !recording || !publicPage;
    if (disabled) {
      window.__cs2AnalyticsQueue = [];
      previous.current = null;
      if (started.current) w.gtag?.('consent', 'update', { analytics_storage: 'denied' });
      if (blocked || choice === 'no') clearCookies(/^_ga($|_)|^_gid$|^_gat/);
    }
    if (stopReplay) {
      if (replayStarted.current) w.clarity?.('consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' });
      if (!recording) clearCookies(/^_cl(ck|sk)$/);
    }
    // Stop running SDKs on withdrawal or entry to a private route.
    if ((disabled && started.current) || (stopReplay && replayStarted.current)) {
      try {
        if (!publicPage || localStorage.getItem('cs2_measurement_v1') === 'no' ||
          localStorage.getItem('cs2_replay_v1') === 'no') location.reload();
      } catch { /* Cookie storage unavailable. */ }
      return;
    }
    if (recording && publicPage && tags.clarity && !replayStarted.current) {
      replayStarted.current = true;
      w.clarity = w.clarity || function () {
        // eslint-disable-next-line prefer-rest-params -- Clarity consumes an Arguments queue.
        ((w.clarity as ClarityFn).q = (w.clarity as ClarityFn).q || []).push(arguments);
      };
      w.clarity('consentv2', { analytics_Storage: 'granted', ad_Storage: 'denied' });
      load('https://www.clarity.ms/tag/' + tags.clarity);
    }
    if (disabled || !ga) return;
    const details = pageDetails(path, location.search, document.referrer);
    if (!started.current) {
      started.current = true;
      w.dataLayer = w.dataLayer || [];
      // eslint-disable-next-line prefer-rest-params -- gtag.js distinguishes Arguments from data objects.
      w.gtag = function () { w.dataLayer!.push(arguments); };
      w.gtag('set', { send_page_view: false, ...details });
      w.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied',
        ad_personalization: 'denied', ad_user_data: 'denied' });
      w.gtag('js', new Date());
      w.gtag('config', ga, { ...details, send_page_view: false, allow_google_signals: false,
        allow_ad_personalization_signals: false, cookie_expires: 60 * 60 * 24 * 365 });
      load('https://www.googletagmanager.com/gtag/js?id=' + ga);
      if (tags.gtm) {
        w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        load('https://www.googletagmanager.com/gtm.js?id=' + tags.gtm);
      }
      if (!ask) for (const [event, props] of window.__cs2AnalyticsQueue ?? []) {
        if (event !== 'page_view') w.gtag('event', event, props);
      }
      window.__cs2AnalyticsQueue = [];
    }
    if (previous.current !== path) {
      const params = { ...details, page_title: document.title, send_to: ga };
      w.gtag?.('set', details);
      w.gtag?.('event', 'page_view', params);
      previous.current = path;
    }
  }, [loaded, enabled, ask, recording, blocked, choice, path]);

  return null;
}
