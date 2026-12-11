import { Metadata } from 'next';
import Link from 'next/link';
import CrosshairGeneratorClient from './CrosshairGeneratorClient';

export const metadata: Metadata = {
  title: 'CSGO Crosshair Generator - CS2 & CS:GO Crosshair Codes, Pro Presets | CS2 Practice',
  description:
    'Free csgo crosshair generator for CS2 and CS:GO. Build a crosshair on screen, load pro presets in one click, tune thickness, gap, center dot and outline, then copy the code into the game.',
  keywords: [
    'csgo crosshair generator',
    'cs crosshair generator',
    'cs go crosshair generator',
    'crosshair cs go generator',
    'csgo crosshair creator',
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
    title: 'CSGO Crosshair Generator — CS2 & CS:GO Codes, Pro Presets, Pixel Settings',
    description: 'Free csgo crosshair generator: load pro presets in one click, edit pixel settings and copy the code into CS2 or CS:GO. Historical presets are kept in a separate legacy inspector.',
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
        text: 'Yes. Verified pro presets load into the preview with one click above the content sections; the legacy inspector retains historical codes separately.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is this a CSGO crosshair creator for both games?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The generator, presets and exports are free and unlimited. Current-format codes target CS2; for CS:GO use the console command output, since legacy codes use different units.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is the difference between CSGO and CS2 crosshair codes?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Current CS codes use the newer September 30 container; CSGO- codes are historical V1 with different pixel units. Settings are not converted one-for-one between the two systems.',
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
      <p className="container mx-auto max-w-3xl px-4 py-6 text-gray-300">
        Want the code straight away? Read the{' '}
        <Link href="/guides/cs2-dot-crosshair-code" className="text-blue-400 hover:underline">
          CS2 dot crosshair code guide
        </Link>{' '}
        for a copy-paste dot crosshair via console commands.
      </p>
    </>
  );
}
