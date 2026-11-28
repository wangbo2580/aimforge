import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Keep Next/OpenNext builds viable on the low-memory Windows build host.
    cpus: 1,
  },
  async headers() {
    const feedbackInboxHeaders = [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
      { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
    ];

    return [
      { source: '/admin/feedback', headers: feedbackInboxHeaders },
      { source: '/api/admin/feedback', headers: feedbackInboxHeaders },
      { source: '/account/experiments', headers: feedbackInboxHeaders },
      { source: '/api/sensitivity-experiment', headers: feedbackInboxHeaders },
    ];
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
