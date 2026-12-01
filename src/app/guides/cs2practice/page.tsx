import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';

const CANONICAL_URL = 'https://www.cs2practice.com/guides/cs2practice';

const faqs = [
  {
    question: 'Is CS2Practice free?',
    answer:
      'Yes. Every drill, routine, calculator, and guide on CS2 Practice is free to use. This page has no paywall, and its buttons only lead to free routines and free tools.',
  },
  {
    question: 'What do I need to install?',
    answer:
      'Nothing. The aim trainer and tools run in a standard desktop browser such as Chrome, Edge, or Firefox. Bring a mouse, allow Pointer Lock when a drill asks for it, and you are set — no download, no account, no login.',
  },
  {
    question: 'What skill level is CS2Practice for?',
    answer:
      'All levels. New players can start with the guided warm-up and learn their settings with the calculators. Experienced players use it for a fast pre-queue warm-up, sensitivity checks, and comparing a setup against dated pro snapshots. The tools describe configurations; they do not promise results.',
  },
];

const articleSchema = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'What Is CS2Practice? Your Free CS2 Practice Aim Trainer',
  description:
    'CS2Practice is a free CS2 Practice aim trainer in your browser — no download, no login. Warm-up routines, pro settings snapshots, tools, and command guides.',
  datePublished: '2026-12-01',
  dateModified: '2026-12-01',
  author: {
    '@type': 'Organization',
    name: 'CS2 Practice',
    url: 'https://www.cs2practice.com',
  },
  publisher: {
    '@type': 'Organization',
    name: 'CS2 Practice',
    url: 'https://www.cs2practice.com',
    logo: {
      '@type': 'ImageObject',
      url: 'https://www.cs2practice.com/logo-512.png',
    },
  },
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': CANONICAL_URL,
  },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.cs2practice.com/' },
    { '@type': 'ListItem', position: 2, name: 'Guides', item: 'https://www.cs2practice.com/guides' },
    { '@type': 'ListItem', position: 3, name: 'What Is CS2Practice?', item: CANONICAL_URL },
  ],
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: faq.answer },
  })),
};

export const metadata: Metadata = {
  title: 'What Is CS2Practice? Free CS2 Practice Aim Trainer',
  description:
    'CS2Practice is a free CS2 Practice aim trainer in your browser — no download, no login. Warm-up routines, pro settings snapshots, eDPI and sensitivity tools, and command guides.',
  keywords: [
    'cs2practice',
    'cs2practice.com',
    'what is cs2practice',
    'cs2 practice',
    'free cs2 aim trainer',
    'browser aim trainer',
    'cs2 warm-up routine',
  ],
  alternates: { canonical: '/guides/cs2practice' },
  openGraph: {
    title: 'What Is CS2Practice? Free CS2 Practice Aim Trainer',
    description:
      'A free CS2 Practice aim trainer that runs in your browser. No download, no login: warm-up routines, pro settings snapshots, tools, and command guides.',
    type: 'article',
    locale: 'en_US',
    url: CANONICAL_URL,
  },
};

export default function Cs2PracticeGuidePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Header />
      <main className="flex-1 py-12 px-4">
        <article className="container mx-auto max-w-3xl">
          {/* Hero — direct answer */}
          <header className="mb-12">
            <p className="text-sm font-medium text-blue-400 mb-3">Guide · What is CS2Practice?</p>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-5">
              What Is CS2Practice? Your Free CS2 Practice Aim Trainer
            </h1>
            <p className="text-lg text-gray-300 leading-relaxed mb-5">
              CS2Practice is a free online CS2 practice aim trainer at cs2practice.com. Everything
              runs in your browser: pick a routine, click start, and you are shooting within
              seconds — no download, no installation, and no account or login. Around the trainer,
              the site bundles 5-minute warm-up routines, dated CS2 pro settings snapshots,
              practical tools such as an eDPI calculator and a sensitivity converter, and a
              plain-English reference for console commands and binds.
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-300 mb-8">
              <li>
                <strong className="text-white">Free to use.</strong> Every drill, tool, and guide on
                CS2 Practice is free — there is no paywall anywhere on this page.
              </li>
              <li>
                <strong className="text-white">Plays in the browser.</strong> A desktop browser and
                a mouse are all you need; nothing to download or install.
              </li>
              <li>
                <strong className="text-white">No login required.</strong> Open a page and start —
                no account, no email, no setup wizard.
              </li>
              <li>
                <strong className="text-white">Built around CS2.</strong> CS2-style drills,
                cm/360-aware calibration, dated pro snapshots, and matchmaking-legal command
                guides.
              </li>
            </ul>
            <Link
              href="/play/warmup"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium text-white transition-colors"
            >
              Start practicing now
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <p className="mt-3 text-sm text-gray-500">
              Published December 1, 2026 · every section free to use
            </p>
          </header>

          {/* Four site sections */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-3">The four parts of CS2Practice</h2>
            <p className="text-gray-300 mb-6">
              The site is organized into four sections. Here is what each one is for, and where to
              click first.
            </p>
            <div className="space-y-4">
              <div className="bg-gray-800 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-2">1. Play — aim drills and routines</h3>
                <p className="text-gray-300">
                  Browser drills for click timing, crosshair control, and snap aim, plus guided
                  routines that combine them. The main training entry is the{' '}
                  <Link href="/play/warmup" className="text-blue-400 hover:underline">
                    5-minute warm-up routine
                  </Link>
                  , and the{' '}
                  <Link href="/play" className="text-blue-400 hover:underline">
                    Play hub
                  </Link>{' '}
                  lists every drill and routine in one place.
                </p>
              </div>
              <div className="bg-gray-800 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-2">2. Tools — settings calculators</h3>
                <p className="text-gray-300">
                  Free calculators for your setup. The{' '}
                  <Link href="/tools/edpi-calculator" className="text-blue-400 hover:underline">
                    eDPI calculator
                  </Link>{' '}
                  turns mouse DPI and CS2 sensitivity into one comparable number with an approximate
                  cm/360, and the{' '}
                  <Link href="/tools/sensitivity-converter" className="text-blue-400 hover:underline">
                    sensitivity converter
                  </Link>{' '}
                  matches your physical turn distance when moving between CS2 and other FPS games.
                  The full set lives on the{' '}
                  <Link href="/tools" className="text-blue-400 hover:underline">
                    Tools hub
                  </Link>
                  .
                </p>
              </div>
              <div className="bg-gray-800 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-2">3. Pro — dated settings snapshots</h3>
                <p className="text-gray-300">
                  Sensitivity, DPI, eDPI, crosshair, and gear snapshots with a review date on every
                  profile, so you can check freshness before copying anything. Start with an example
                  such as the{' '}
                  <Link href="/pro/donk" className="text-blue-400 hover:underline">
                    donk settings snapshot
                  </Link>
                  , or browse all{' '}
                  <Link href="/pro" className="text-blue-400 hover:underline">
                    pro player settings
                  </Link>
                  .
                </p>
              </div>
              <div className="bg-gray-800 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-2">4. Commands — console reference</h3>
                <p className="text-gray-300">
                  Plain-English explainers for CS2 console commands and keybinds — jumpthrow,
                  scroll-wheel jump, fps_max caps, and more — written with matchmaking-legal setups
                  in mind. The index is on the{' '}
                  <Link href="/commands" className="text-blue-400 hover:underline">
                    Commands hub
                  </Link>
                  .
                </p>
              </div>
            </div>
          </section>

          {/* Three-step start */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-3">Start your first practice in three steps</h2>
            <ol className="list-decimal pl-6 space-y-4 text-gray-300">
              <li>
                <strong className="text-white">Pick a routine.</strong> The{' '}
                <Link href="/play/warmup" className="text-blue-400 hover:underline">
                  5-minute CS2 warm-up
                </Link>{' '}
                is the recommended first stop: three short drills for click timing, tracking, and
                flicking, ending with a note on your weakest signal.
              </li>
              <li>
                <strong className="text-white">Practice in the browser.</strong> Click start — no
                download and no login. Use a mouse on a desktop browser and allow Pointer Lock when
                the drill asks, so your input stays accurate.
              </li>
              <li>
                <strong className="text-white">Calibrate your sensitivity.</strong> Enter your DPI
                and CS2 sensitivity into the{' '}
                <Link href="/tools/edpi-calculator" className="text-blue-400 hover:underline">
                  eDPI calculator
                </Link>{' '}
                for an eDPI and approximate cm/360. Moving over from Valorant, Apex, or another
                game? Match your turn distance with the{' '}
                <Link href="/tools/sensitivity-converter" className="text-blue-400 hover:underline">
                  sensitivity converter
                </Link>
                , then re-run the warm-up and compare.
              </li>
            </ol>
            <p className="mt-5 text-gray-400">
              Bookmark CS2 Practice and repeat the same routine across a few sessions — trends over
              several days say more about a sensitivity change than a single score.
            </p>
          </section>

          {/* FAQ */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-6">CS2Practice FAQ</h2>
            <div className="space-y-6">
              {faqs.map((faq) => (
                <div key={faq.question}>
                  <h3 className="text-xl font-semibold text-white mb-2">{faq.question}</h3>
                  <p className="text-gray-300">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Closing CTA */}
          <section className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl p-8 border border-blue-500/30 text-center">
            <h2 className="text-2xl font-bold text-white mb-3">Ready to try it?</h2>
            <p className="text-gray-300 mb-6">
              Open the warm-up, practice for five minutes, then calibrate your sensitivity with the
              free tools. Everything stays in your browser and stays free.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link
                href="/play/warmup"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium text-white transition-colors"
              >
                Start practicing now
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <Link
                href="/tools/edpi-calculator"
                className="inline-flex items-center justify-center px-6 py-3 border border-gray-600 hover:border-gray-400 rounded-lg font-medium text-gray-200 transition-colors"
              >
                Check your eDPI first
              </Link>
            </div>
          </section>
        </article>
      </main>
    </div>
  );
}
