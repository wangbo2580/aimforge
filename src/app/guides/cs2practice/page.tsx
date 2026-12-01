import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'What Is CS2Practice? Free Online CS2 Aim Practice Explained | CS2 Practice',
  description:
    'CS2Practice is a free online CS2 Practice site: browser aim trainer drills, guided warm-up routines, pro settings snapshots, and tools like the eDPI calculator. No download, no login, no paywall.',
  keywords: ['cs2practice', 'cs2 practice', 'what is cs2practice', 'free cs2 aim practice', 'online cs2 aim trainer'],
  alternates: { canonical: '/guides/cs2practice' },
  openGraph: {
    title: 'What Is CS2Practice? Free Online CS2 Aim Practice | CS2 Practice',
    description:
      'A free browser-based CS2 aim practice site: aim trainer drills, warm-up routines, pro settings snapshots, commands, and tools. No download or login required.',
    type: 'article',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'What Is CS2Practice? Free Online CS2 Aim Practice | CS2 Practice',
    description:
      'Free browser CS2 aim practice: drills, warm-up routines, pro settings snapshots, and tools. Start practicing in seconds.',
  },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Is CS2Practice free?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Every section of CS2Practice is free: aim trainer drills, warm-up routines, pro settings snapshots, commands, and tools. There is no paywall and no account required.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do I need to install anything to use CS2Practice?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. CS2Practice runs entirely in a desktop web browser. A mouse and a desktop browser are recommended for the aim trainer; there is no download, no account, and no plugin to install.',
      },
    },
    {
      '@type': 'Question',
      name: 'What skill level is CS2Practice for?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'All levels. Beginners can start with short warm-up routines to build fundamentals, while experienced players use CS2Practice as a fast pre-match warm-up and to keep sensitivity consistent with the eDPI calculator.',
      },
    },
  ],
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'CS2 Practice', item: 'https://www.cs2practice.com/' },
    { '@type': 'ListItem', position: 2, name: 'Guides', item: 'https://www.cs2practice.com/guides' },
    { '@type': 'ListItem', position: 3, name: 'What Is CS2Practice', item: 'https://www.cs2practice.com/guides/cs2practice' },
  ],
};

export default function Cs2PracticeGuidePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <article className="max-w-4xl mx-auto px-4 py-10">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          <Link href="/" className="hover:underline">CS2 Practice</Link>
          <span className="mx-2">/</span>
          <Link href="/guides" className="hover:underline">Guides</Link>
          <span className="mx-2">/</span>
          <span>What Is CS2Practice</span>
        </nav>

        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          What Is CS2Practice? The Free Online CS2 Practice Site
        </h1>

        <p className="text-lg text-gray-700 dark:text-gray-300 mb-6">
          CS2Practice is a free online CS2 aim practice site. Open it in your browser and start
          training right away — no download, no account, no paywall. It bundles everything around
          the game itself: browser aim trainer drills, guided warm-up routines, pro player settings
          snapshots, a console command reference, and practical tools such as the eDPI calculator
          and the sensitivity converter.
        </p>

        <ul className="list-disc pl-6 space-y-2 mb-8 text-gray-700 dark:text-gray-300">
          <li>
            <strong>Free</strong> — every drill, routine, tool, and guide on the site is open; there is no paywall.
          </li>
          <li>
            <strong>No download or login</strong> — everything runs in a desktop browser, including the aim trainer.
          </li>
          <li>
            <strong>Aim trainer drills</strong> — click timing like{' '}
            <Link href="/play/gridshot" className="text-blue-600 hover:underline dark:text-blue-400">Gridshot</Link>, plus tracking and flicking practice.
          </li>
          <li>
            <strong>Warm-up routines</strong> — short guided sessions like the{' '}
            <Link href="/play/warmup" className="text-blue-600 hover:underline dark:text-blue-400">warm-up routine</Link> before you queue.
          </li>
          <li>
            <strong>Pro settings and commands</strong> — setup snapshots like{' '}
            <Link href="/pro/donk" className="text-blue-600 hover:underline dark:text-blue-400">donk&apos;s settings</Link>, plus a command reference.
          </li>
        </ul>

        <div className="mb-12">
          <Link
            href="/play/warmup"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg"
          >
            Start practicing now
          </Link>
        </div>

        <h2 className="text-2xl font-bold mt-12 mb-4">What is on CS2Practice — the four sections</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-6">
          The site is organized into four sections. Each one is free and works directly in the browser.
        </p>

        <div className="grid gap-4 md:grid-cols-2 mb-12">
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-2">Play — aim practice and routines</h3>
            <p className="text-gray-700 dark:text-gray-300 mb-3">
              In-browser drills and guided routines: click timing, tracking, and flicking, plus
              warm-up routines you can run before every session.
            </p>
            <p className="text-sm">
              <Link href="/play" className="text-blue-600 hover:underline dark:text-blue-400">Play hub</Link>
              <span className="mx-2">·</span>
              <Link href="/play/warmup" className="text-blue-600 hover:underline dark:text-blue-400">Warm-up routine</Link>
              <span className="mx-2">·</span>
              <Link href="/play/gridshot" className="text-blue-600 hover:underline dark:text-blue-400">Gridshot</Link>
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-2">Tools — calculators and testers</h3>
            <p className="text-gray-700 dark:text-gray-300 mb-3">
              Practical utilities for setting up and sanity-checking your gear: eDPI calculator,
              sensitivity converter, DPI and polling rate tests, and more.
            </p>
            <p className="text-sm">
              <Link href="/tools" className="text-blue-600 hover:underline dark:text-blue-400">Tools hub</Link>
              <span className="mx-2">·</span>
              <Link href="/tools/edpi-calculator" className="text-blue-600 hover:underline dark:text-blue-400">eDPI calculator</Link>
              <span className="mx-2">·</span>
              <Link href="/tools/sensitivity-converter" className="text-blue-600 hover:underline dark:text-blue-400">Sensitivity converter</Link>
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-2">Pro Settings — setup snapshots</h3>
            <p className="text-gray-700 dark:text-gray-300 mb-3">
              What professional players actually use: sensitivity, crosshair, and gear snapshots you
              can use as a starting point.
            </p>
            <p className="text-sm">
              <Link href="/pro" className="text-blue-600 hover:underline dark:text-blue-400">Pro hub</Link>
              <span className="mx-2">·</span>
              <Link href="/pro/donk" className="text-blue-600 hover:underline dark:text-blue-400">donk&apos;s settings</Link>
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-2">Commands — console reference</h3>
            <p className="text-gray-700 dark:text-gray-300 mb-3">
              Useful console commands explained in plain language, from net and practice settings to
              binds worth knowing.
            </p>
            <p className="text-sm">
              <Link href="/commands" className="text-blue-600 hover:underline dark:text-blue-400">Commands hub</Link>
            </p>
          </div>
        </div>

        <h2 className="text-2xl font-bold mt-12 mb-4">Start your first practice in three steps</h2>
        <ol className="list-decimal pl-6 space-y-4 mb-12 text-gray-700 dark:text-gray-300">
          <li>
            <strong>Pick a routine.</strong> First time here? Open the{' '}
            <Link href="/play/warmup" className="text-blue-600 hover:underline dark:text-blue-400">warm-up routine</Link>{' '}
            — it is the main training entry point and only takes a few minutes.
          </li>
          <li>
            <strong>Practice in your browser.</strong> Hit start and train immediately. Nothing to
            install and no account — you can stop any time.
          </li>
          <li>
            <strong>Calibrate your sensitivity.</strong> Check your effective DPI with the{' '}
            <Link href="/tools/edpi-calculator" className="text-blue-600 hover:underline dark:text-blue-400">eDPI calculator</Link>
            , and if you are coming from another FPS, match your old feel with the{' '}
            <Link href="/tools/sensitivity-converter" className="text-blue-600 hover:underline dark:text-blue-400">sensitivity converter</Link>.
          </li>
        </ol>

        <h2 className="text-2xl font-bold mt-12 mb-4">Frequently asked questions</h2>

        <h3 className="text-lg font-semibold mt-6 mb-2">Is CS2Practice free?</h3>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          Yes. Every section is free: aim trainer drills, warm-up routines, pro settings snapshots,
          commands, and tools. There is no paywall and no subscription on this page.
        </p>

        <h3 className="text-lg font-semibold mt-6 mb-2">Do I need to install anything?</h3>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          No. CS2Practice runs entirely in your browser. A desktop browser and a mouse are
          recommended for the aim trainer; there is no download and no login.
        </p>

        <h3 className="text-lg font-semibold mt-6 mb-2">What skill level is it for?</h3>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          All levels. Beginners can use short warm-up routines to build fundamentals, while
          experienced players use CS2Practice as a fast pre-match warm-up and to keep sensitivity
          consistent with the eDPI calculator.
        </p>

        <p className="text-sm text-gray-600 dark:text-gray-400 mt-12">
          Bookmark this page and run the warm-up routine before every session — it is the fastest
          habit to build on CS2Practice.
        </p>
      </article>
    </>
  );
}
