import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Cs2practiceContent from './Cs2practiceContent';

export const metadata: Metadata = {
  title: 'What Is cs2practice? Free Online CS2 Aim Trainer & Guides',
  description:
    'cs2practice is a free online CS2 practice site: a browser aim trainer with warm-up modes, sensitivity guides (including donk settings), and input tools. Learn what it is and how to train with it.',
  keywords: [
    'cs2practice',
    'cs2 practice',
    'free cs2 aim trainer',
    'online aim trainer',
    'cs2 warm-up',
    'cs2 sensitivity guide',
  ],
  alternates: { canonical: '/guides/cs2practice' },
  openGraph: {
    title: 'What Is cs2practice? Free Online CS2 Aim Trainer & Guides',
    description:
      'A free online CS2 practice tool collection: aim trainer, sensitivity guides, and input diagnostics. No account, no download.',
    type: 'article',
  },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Is cs2practice free?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Every tool and guide on cs2practice is free. There is no account, no paywall, and no download — everything runs in your browser.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do I need to install anything to use cs2practice?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. The aim trainer and all diagnostic tools run directly in a desktop browser. A mouse is strongly recommended for the most accurate input.',
      },
    },
    {
      '@type': 'Question',
      name: 'How long should I practice on cs2practice?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'A 5-minute warm-up before queueing is enough for most players. Longer sessions are for fixing a specific weak mechanic, not for grinding scores.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does cs2practice work for games other than CS2?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. The trainer calibrates to your cm/360, and the sensitivity converter handles CS2, Valorant, Apex, Overwatch 2 and other FPS games.',
      },
    },
  ],
};

export default function Cs2practicePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Header />
      <main className="flex-1 py-12 px-4">
        <Cs2practiceContent />
      </main>
    </div>
  );
}
