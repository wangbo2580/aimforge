'use client';

import { useEffect } from 'react';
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
const PREVIEW_HOST_PATTERN = /\.vercel\.app$|\.netlify\.app$|\.pages\.dev$/;

// Loads the analytics vendor tags written once in
// src/config/site-settings.ts. It renders nothing: on mount, on the
// production build only, it reads analyticsTags and appends one script per
// present key to document.head, so a later id change needs no code change.
// Every vendor bootstrap is ordinary code here, never script text, and the
// only addresses in this file are the vendors' own loader URLs.
export default function AnalyticsTags() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production') return;
    if (PREVIEW_HOST_PATTERN.test(window.location.hostname)) return;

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

    // GA4 — gtag.js: bootstrap first, then the loader script.
    // GoogleAnalytics already configures a matching public ID and drains the event queue.
    if (analyticsTags.ga4 && analyticsTags.ga4 !== process.env.NEXT_PUBLIC_GA_ID) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () {
        w.dataLayer!.push(arguments);
      };
      w.gtag?.('js', new Date());
      w.gtag?.('config', analyticsTags.ga4);
      load(`https://www.googletagmanager.com/gtag/js?id=${analyticsTags.ga4}`);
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
            arguments,
          );
        } as ClarityFn);
      load(`https://www.clarity.ms/tag/${analyticsTags.clarity}`);
    }

    // Cloudflare Web Analytics — the beacon with its token attribute.
    if (analyticsTags.cloudflare) {
      load('https://static.cloudflareinsights.com/beacon.min.js', {
        'data-cf-beacon': JSON.stringify({ token: analyticsTags.cloudflare }),
      });
    }

    // Plausible — src and data-domain come from the settings, never written here.
    if (analyticsTags.plausible?.src && analyticsTags.plausible.domain) {
      load(analyticsTags.plausible.src, {
        'data-domain': analyticsTags.plausible.domain,
      });
    }
  }, []);

  return null;
}
