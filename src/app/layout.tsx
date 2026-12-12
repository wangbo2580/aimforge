import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import Providers from '@/components/Providers';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import PlausibleAnalytics from '@/components/PlausibleAnalytics';
import FeedbackButton from '@/components/FeedbackButton';
import RetentionTracker from '@/components/RetentionTracker';
import AnalyticsTags from '@/components/analytics/AnalyticsTags';
import SiteEventsReporter from '@/components/analytics/SiteEventsReporter';
import SiteFooter from '@/components/layout/SiteFooter';

const inter = Inter({ subsets: ['latin'] });
const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

export const metadata: Metadata = {
  metadataBase: new URL('https://www.cs2practice.com'),
  title: 'CS2 Practice - Free Online FPS Aim Trainer',
  description: 'Run a free 90-second pre-queue CS2 aim check, then continue with a 5-minute warm-up or focused drill. Best with a mouse and desktop browser.',
  keywords: ['aim trainer', 'CS2', 'Valorant', 'FPS', 'gridshot', 'tracking', 'flicking', 'sensitivity', 'free', 'online'],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'CS2 Practice - Free Online FPS Aim Trainer',
    description: 'Run a 90-second CS2 aim check with Gridshot, Tracking, and Flicking, then follow up with a focused warm-up.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CS2 Practice - Free Online FPS Aim Trainer',
    description: 'A free 90-second pre-queue CS2 aim check with a focused warm-up path.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-950 text-white antialiased`}>
        {adsenseClientId && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
        <AnalyticsTags />
        <PlausibleAnalytics />
        <GoogleAnalytics />
        <Providers>
          <RetentionTracker />
          <SiteEventsReporter />
          {children}
          <SiteFooter />
          <FeedbackButton />
        </Providers>
      </body>
    </html>
  );
}
