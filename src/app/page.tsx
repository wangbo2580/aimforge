import { Metadata } from 'next';
import HomeClient from '@/components/HomeClient';

export const metadata: Metadata = {
  title: 'CS2 Aim Trainer — Free Online Aim Practice | CS2 Practice',
  description: 'CS2 Practice is a free online CS2 aim trainer. Practice aim in the browser with Gridshot, tracking, and flicking, then run a 90-second check or a 5-minute warm-up. Best with a mouse and desktop browser.',
  keywords: ['aim trainer', 'cs2 aim trainer', 'fps aim trainer', 'valorant aim trainer', 'cs2 aim practice', 'cs2 practice', 'free aim trainer', 'gridshot', 'crosshair codes cs2', 'pro settings cs2', 'cs2 aim training', 'aim training cs2'],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'CS2 Aim Trainer — Free Online Aim Practice | CS2 Practice',
    description: 'A free browser aim trainer for CS2: Gridshot, tracking, and flicking, plus a 90-second check and a 5-minute warm-up.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CS2 Aim Trainer — Free Online Aim Practice | CS2 Practice',
    description: 'Free online aim practice for CS2. Check your click, tracking, and flicks in the browser before you queue.',
  },
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'CS2 Practice',
  url: 'https://www.cs2practice.com',
  description: 'CS2 Practice is a free online CS2 aim trainer with browser aim practice, pro player settings, and a crosshair code library.',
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
  description: 'Free online CS2 aim trainer. Practice Gridshot, tracking, and flicking in the browser, then continue with a 90-second check or a 5-minute warm-up. Mouse and desktop browser recommended.',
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
