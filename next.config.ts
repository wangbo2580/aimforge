import type { NextConfig } from "next";
import bannerPages from './src/config/banner-pages.json';

// Analytics vendor hosts the live page loads from src/config/site-settings.ts.
// The CSP is only attached on production builds (NEXT_PUBLIC_BUILD_ENV=production),
// so preview deployments are unaffected.
const ANALYTICS_HOSTS = [
  'https://www.googletagmanager.com',
  'https://www.google-analytics.com',
  'https://*.google-analytics.com',
  'https://*.clarity.ms',
  'https://static.cloudflareinsights.com',
  'https://cloudflareinsights.com',
  'https://plausible.shipsolo.io',
];

// Only documents with a banner omit script-src. Keep connect/frame policy
// identical on both sides. There is no default-src fallback for scripts.
const BANNER_CSP = [
  // connect-src keeps the analytics endpoints explicit; the trailing https:
  // scheme source preserves the existing open HTTPS connect behavior (e.g. Supabase).
  `connect-src 'self' ${ANALYTICS_HOSTS.join(' ')} https:`,
  `frame-src ${ANALYTICS_HOSTS.join(' ')} https:`,
].join('; ');

const PRODUCTION_CSP = [
  `script-src 'self' 'unsafe-inline' blob: ${ANALYTICS_HOSTS.join(' ')}`,
  BANNER_CSP,
].join('; ');

const nextConfig: NextConfig = {
  // Keep the existing deployment switch server-side.
  env: { NEXT_PUBLIC_NATIVE_ADS_PAUSED: process.env.NEXT_PUBLIC_ADSTERRA_PAUSED === '1' ? '1' : '0' },
  async headers() {
    const feedbackInboxHeaders = [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
      { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
    ];

    const headers = [
      { source: '/admin/feedback', headers: feedbackInboxHeaders },
      { source: '/api/admin/feedback', headers: feedbackInboxHeaders },
      { source: '/account/experiments', headers: feedbackInboxHeaders },
      { source: '/api/sensitivity-experiment', headers: feedbackInboxHeaders },
    ];

    // Next and OpenNext use the last matching value for a header. Unknown
    // routes, APIs and sensitive pages keep the restricted default.
    if (process.env.NEXT_PUBLIC_BUILD_ENV === 'production') {
      headers.push({
        source: '/:path*',
        headers: [{ key: 'Content-Security-Policy', value: PRODUCTION_CSP }],
      });
      // Only the local replay worker may compile WebAssembly. No external scripts or requests.
      headers.push({
        source: '/replay/review.js',
        headers: [{ key: 'Content-Security-Policy', value: "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'" }],
      });
      for (const source of bannerPages) {
        headers.push({
          source,
          headers: [{ key: 'Content-Security-Policy', value: BANNER_CSP }],
        });
      }
    }

    return headers;
  },
  async redirects() {
    return [
      {
        source: '/play/reflex',
        destination: '/play/flicking',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'cs2practice.com' }],
        destination: 'https://www.cs2practice.com/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
