// The site's own settings — the one place this site keeps the ids the
// platform's site config would otherwise carry. Shipsite manages no
// lib/site-config.json for this site, so the ids are written once here and
// every module loads them from this file instead of a platform-managed file.

// analyticsTags: the analytics vendor tags (GA4, Google Tag Manager,
// Microsoft Clarity, Cloudflare Web Analytics, Plausible). Written exactly once, below;
// src/components/analytics/AnalyticsTags.tsx loads them and injects each tag
// on the production build only, only when its key is present, so a later id
// change needs no code change. Never restate them elsewhere.
export interface AnalyticsTagsConfig {
  ga4?: string;
  gtm?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { src: string; domain: string };
}

export const analyticsTags: AnalyticsTagsConfig = {
  ga4: 'G-NLLBF3X02X',
  gtm: 'GTM-PVDVPWKX',
  clarity: 'zl0zxf6dfl',
  cloudflare: '816065c3de56421195f3ab24eaba7b0d',
  plausible: {
    src: 'https://plausible.shipsolo.io/js/script.js',
    domain: 'cs2practice.com',
  },
};

// The measurement plan's key events (read_plan("owner-accounts.md"),
// "Events") plus page_view. They are stamped onto every shipsite_events row
// so the owner's data view can segment the record. Written exactly once, in
// the array below; import them, never restate them.
export const trackedEvents: readonly string[] = [
  'page_view',
  'task_start',
  'task_complete',
  'task_error',
  'export',
  'tool_job',
  'paywall_shown',
  'cta_click',
  'checkout_started',
  'checkout_completed',
  'purchase',
  'refund',
];

// Typed loader other modules import to read the tags from settings (the
// site-events helper loads them here); the ids stay written exactly once,
// in the array above. Never restate them elsewhere.
export function getAnalyticsTags(): readonly string[] {
  return trackedEvents;
}
