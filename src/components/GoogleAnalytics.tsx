'use client';

import Script from 'next/script';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

// Consent Mode defaults. Google requires `gtag('consent', 'default', ...)` to run
// before any command that sends measurement data (`config`, `event`). A command with
// `region` applies only to visitors from those regions, the command without `region`
// covers everyone else, and the region-specific value wins over the global one.
// https://developers.google.com/tag-platform/security/guides/consent
//
// EEA (EU 27 + Iceland, Liechtenstein, Norway) + UK + Switzerland: ad and analytics
// storage start denied, so Google Analytics sends cookieless pings until a consent
// signal grants storage. Everywhere else keeps the previous behaviour (granted).
//
// This file only sets DEFAULTS. It never grants consent itself: the update must come
// from a Google-certified CMP (AdSense "Privacy & messaging") once that is enabled.
const CONSENT_REQUIRED_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
  'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU',
  'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'GB', 'CH',
];

export default function GoogleAnalytics() {
  if (!GA_ID) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;

          // 1) Regions that require prior consent: start with storage denied.
          gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'denied',
            functionality_storage: 'granted',
            security_storage: 'granted',
            region: ${JSON.stringify(CONSENT_REQUIRED_REGIONS)},
          });
          // 2) Everywhere else: storage granted, which is the behaviour before Consent Mode.
          gtag('consent', 'default', {
            ad_storage: 'granted',
            ad_user_data: 'granted',
            ad_personalization: 'granted',
            analytics_storage: 'granted',
            functionality_storage: 'granted',
            security_storage: 'granted',
          });

          gtag('js', new Date());
          var identity = window.__cs2AnalyticsIdentity;
          if (identity) {
            gtag('set', 'user_properties', { login_state: identity.loginState });
            gtag('config', '${GA_ID}', { user_id: identity.userId });
          } else {
            gtag('config', '${GA_ID}');
          }
          (window.__cs2AnalyticsQueue || []).forEach(function(item) {
            gtag('event', item[0], item[1]);
          });
          window.__cs2AnalyticsQueue = [];
        `}
      </Script>
    </>
  );
}
