import { Metadata } from 'next';
import HomeClient from '@/components/HomeClient';

export const metadata: Metadata = {
  title: '90-Second Pre-Queue CS2 Aim Check | CS2 Practice',
  description: 'Run a free 90-second pre-queue CS2 aim check with Gridshot, Tracking, Flicking, and an AI weak-point diagnosis. Continue with the 5-minute warm-up when you need more practice. Best with a mouse and desktop browser.',
  keywords: ['aim trainer', 'cs2 aim trainer', 'fps aim trainer', 'valorant aim trainer', 'aim training online', 'cs2 practice', 'free aim trainer', 'gridshot', 'crosshair codes cs2', 'pro settings cs2'],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: '90-Second Pre-Queue CS2 Aim Check',
    description: 'Check click rhythm, tracking control, and flick confidence in 90 seconds, then continue with a focused 5-minute warm-up if needed.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: '90-Second Pre-Queue CS2 Aim Check',
    description: 'A fast browser-based CS2 aim check with a 5-minute follow-up path. Best with a mouse and desktop browser.',
  },
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'CS2 Practice',
  url: 'https://www.cs2practice.com',
  description: 'A free 90-second pre-queue CS2 aim check with a 5-minute warm-up path, pro player settings, and a crosshair code library.',
  publisher: {
    '@type': 'Organization',
    name: 'CS2 Practice',
    logo: {
      '@type': 'ImageObject',
      url: 'https://www.cs2practice.com/logo-512.png',
    },
  },
};

const softwareSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'CS2 Practice',
  applicationCategory: 'GameApplication',
  operatingSystem: 'Web Browser',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  description: 'Run a 90-second pre-queue CS2 aim check with AI diagnosis, then continue with a 5-minute warm-up or an individual drill. Mouse and desktop browser recommended.',
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <HomeClient />
    </>
  );
}
