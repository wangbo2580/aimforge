import { Metadata } from 'next';
import CrosshairGeneratorClient from './CrosshairGeneratorClient';

export const metadata: Metadata = {
  title: 'CS2 Crosshair Generator - Current CS Codes & Pixel Settings | CS2 Practice',
  description:
    'Edit current CS2 current-format crosshair codes and pixel settings. Import current CS or legacy V3/V4, customize style, color and outline, and inspect historical V1 presets separately.',
  keywords: [
    'cs2 crosshair generator',
    'crosshair generator',
    'cs2 crosshair maker',
    'counter-strike 2 crosshair generator',
    'crosshair code generator',
    'cs2 crosshair editor',
    'create cs2 crosshair',
  ],
  alternates: {
    canonical: '/tools/crosshair-generator',
  },
  openGraph: {
    title: 'CS2 Crosshair Generator — Current CS Codes & Pixel Settings',
    description: 'Import V3/current-format crosshair codes, edit pixel settings and export current CS codes. Historical presets are kept in a separate legacy inspector.',
    type: 'website',
    url: 'https://www.cs2practice.com/tools/crosshair-generator',
  },
};

const webAppSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'CS2 Crosshair Generator',
  applicationCategory: 'GameApplication',
  operatingSystem: 'Web',
  url: 'https://www.cs2practice.com/tools/crosshair-generator',
  description:
    'Free in-browser CS2 current-format crosshair editor with pixel settings and a separate legacy inspector.',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What is a CS2 crosshair code?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Current CS codes use the September 30 container. CSGO- codes are historical; old V1 settings use different units.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I import a crosshair code in CS2?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Back up your current code. Open Settings → Crosshair/Scopes → Share or Import, paste a current code, then check its appearance at your playing resolution.',
      },
    },
    {
      '@type': 'Question',
      name: 'Are the codes generated here valid?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The current editor exports checksummed CS codes. Legacy V3/V4 pixel settings can migrate when within current bounds; new fields use explicit defaults. Codec round-trip tests do not certify the final in-game appearance. The legacy inspector exports V1 only.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I copy a pro player crosshair?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Historical pro presets are retained in the legacy inspector, not automatically converted. Import a current CS code, or inspect a historical code separately.',
      },
    },
  ],
};

export default function CrosshairGeneratorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <CrosshairGeneratorClient />
    </>
  );
}
