import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Link from 'next/link';
import Cs2practiceContent from './Cs2practiceContent';

export const metadata: Metadata = {
  title: 'What Is cs2practice? Free Online CS2 Practice Aim Trainer & Guides',
  description:
    'CS2 Practice explained: cs2practice is a free online CS2 practice site — a browser aim trainer with warm-up routines, pro settings snapshots, sensitivity tools, and command guides. No download, no account.',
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
    title: 'What Is cs2practice? Free Online CS2 Practice Aim Trainer & Guides',
    description:
      'What CS2 Practice is: a free online aim trainer and practice tool collection — warm-up routines, sensitivity guides, pro settings, and input diagnostics. No account, no download.',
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
        text: 'Core drills and guides are free in your browser without signing in. An account is optional for saving results. Pro adds a personal program and more history.',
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
      name: 'Is cs2practice suitable for my skill level?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Beginners use it to build the core click, tracking, and flicking fundamentals; experienced players use the warm-up and weak-point diagnosis to sharpen one specific mechanic before ranked sessions.',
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
        <p className="max-w-3xl mx-auto text-gray-300 pb-8">
          Just getting started with structured practice? Read the{' '}
          <Link href="/guides/cs2-aim-training" className="text-blue-400 hover:underline">
            cs2 aim training guide
          </Link>{' '}
          for the three drills, a 5-minute daily routine, and FAQ.
        </p>
      </main>
    </div>
  );
}
