import LocaleSection from '@/components/LocaleSection';
import { Metadata } from 'next';
import guide from './guide.json';
import CrosshairGeneratorClient from './CrosshairGeneratorClient';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';

export const metadata: Metadata = {
  title: 'CS2 Crosshair Generator – Import Codes & Inspect CS:GO Presets',
  description: 'Paste a crosshair code or commands, open the compatible editor, preview changes on two backgrounds and copy your CS2 setup. Inspect legacy V1 settings separately.',
  alternates: {
    canonical: '/tools/crosshair-generator',
  },
  openGraph: {
    title: 'CS2 Crosshair Generator and Legacy CS:GO Inspector',
    description: 'Import a code or command block, compare previews and copy your CS2 setup. Open historical CS:GO settings in a separate inspector.',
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

function Guide({ lang }: { lang: 'en' | 'zh' }) {
  return (
    <article lang={lang} className="mx-auto mt-10 max-w-3xl space-y-9 leading-7 text-gray-300 [overflow-wrap:anywhere]">
      {guide[lang].map(([heading, ...paragraphs], index) => (
        <section key={heading} className="space-y-3">
          <h2 className="text-xl font-semibold text-white">{heading}</h2>
          {paragraphs.map(text => <p key={text}>{text}</p>)}
          {index === 2 && (
          <CommandCodeBlock
            code={'cl_crosshairstyle 4\ncl_crosshairsize 2\ncl_crosshairthickness 1\ncl_crosshairgap -2\ncl_crosshairdot 0\ncl_crosshair_drawoutline 1\ncl_crosshair_outlinethickness 1\ncl_crosshaircolor 1'}
            label="Example CS:GO crosshair console commands"
            commandSlug="crosshair_generator_example"
          />
          )}
        </section>
      ))}
    </article>
  );
}

export default function CrosshairGeneratorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <CrosshairGeneratorClient>
        <LocaleSection zh={<Guide lang="zh" />}><Guide lang="en" /></LocaleSection>
      </CrosshairGeneratorClient>
    </>
  );
}
