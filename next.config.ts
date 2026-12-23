import type { NextConfig } from "next";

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

const PRODUCTION_CSP = [
  // Inline + blob are needed by Next.js hydration and in-page workers; the
  // publisher script is restricted to the current Adsterra banner endpoint.
  `script-src 'self' 'unsafe-inline' blob: ${ANALYTICS_HOSTS.join(' ')} https://www.highperformanceformat.com/990c69b703b175d4e350f1db4e92eb59/invoke.js https://www.highperformanceformat.com/e88a96a414fbf4b7b15b2bf3f783b5b3/invoke.js`,
  // connect-src keeps the analytics endpoints explicit; the trailing https:
  // scheme source preserves the existing open HTTPS connect behavior (e.g. Supabase).
  `connect-src 'self' ${ANALYTICS_HOSTS.join(' ')} https:`,
  `frame-src ${ANALYTICS_HOSTS.join(' ')} https:`,
].join('; ');

const nextConfig: NextConfig = {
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

    // Production only (never preview): allow the analytics vendor hosts.
    if (process.env.NEXT_PUBLIC_BUILD_ENV === 'production') {
      headers.push({
        source: '/:path*',
        headers: [{ key: 'Content-Security-Policy', value: PRODUCTION_CSP }],
      });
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
