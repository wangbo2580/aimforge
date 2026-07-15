import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'About | CS2 Practice',
  description: 'About CS2 Practice - a free browser-based aim trainer built for CS2 and FPS players who just want to practice without the bloat.',
  alternates: { canonical: '/about' },
};

const faqs = [
  {
    q: 'Is it really free?',
    a: 'Yes. Core drills, warm-up routines, local stats, an initial AI summary, and one follow-up are free. A free account can optionally keep the latest three runs as a cloud baseline. Pro adds complete cross-device history, longer-term trends, personal plans, weekly reports, unlimited follow-ups, and an ad-free site.',
  },
  {
    q: 'How is this different from Aim Lab or Kovaak\'s?',
    a: 'They\'re proper desktop apps with way more features. Kovaak\'s has hundreds of community scenarios. Aim Lab has detailed analytics and a whole leveling system. This site has neither. It\'s just three drills you can run from your browser without installing anything. If you\'re grinding two hours a day, those tools are better. If you want a 5-minute warm-up, this is faster.',
  },
  {
    q: 'Do I need an account?',
    a: 'No. Core training, settings, and local stats work without an account. If you choose “Save result and build baseline,” a free account keeps your latest three runs in the cloud. Pro keeps complete cross-device history for trends, plans, and weekly reports. You can turn saving off or delete account history at any time.',
  },
  {
    q: 'Does my CS2 sensitivity transfer correctly?',
    a: 'Put your in-game sens and DPI in the settings panel. The trainer uses CS2-style cm/360° calibration and shows the active browser input mode. A browser cannot perfectly replicate CS2, so there is also a calibration helper for small corrections.',
  },
  {
    q: 'Where do the pro settings come from?',
    a: 'Official team pages, player streams, prosettings.net, Liquipedia. I update when players publicly change configs, but pros tweak constantly. If something looks wrong, ping me via the contact page and I\'ll fix it.',
  },
  {
    q: 'Why no mobile app?',
    a: 'Aim training needs a mouse. Touchscreen muscle memory has zero overlap with FPS muscle memory, so a mobile version would actively make people worse. Pass.',
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: f.a,
    },
  })),
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 px-4">
        <div className="container mx-auto max-w-3xl">
          <h1 className="text-3xl font-bold mb-8">About CS2 Practice</h1>

          <div className="prose prose-invert prose-gray max-w-none space-y-6">

            <section>
              <h2 className="text-xl font-semibold mb-3">Why this exists</h2>
              <p className="text-gray-300">
                I play CS2. A lot. And like most people trying to get better, I went through the usual
                aim trainer options &mdash; Aim Lab, Kovaak&apos;s, 3D Aim Trainer, you name it.
              </p>
              <p className="text-gray-300 mt-3">
                Aim Lab wanted me to create an account, pick a &quot;journey&quot;, watch a tutorial, customize my
                profile, and wade through a bunch of menus before I could click a single target. Kovaak&apos;s
                costs money and lives on Steam. 3D Aim Trainer is decent but feels kind of dated.
              </p>
              <p className="text-gray-300 mt-3">
                All I wanted was to open a page, set my sensitivity, and start shooting targets. So I built that.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">What CS2 Practice is</h2>
              <p className="text-gray-300">
                A free, browser-based aim trainer with no download required.
                Core settings and stats stay in your browser. An account is optional. If you choose to save a baseline, a free account keeps the latest three runs; Pro keeps complete cross-device history for longer-term analysis.
              </p>
              <p className="text-gray-300 mt-3">
                Current features:
              </p>
              <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
                <li>5-minute and 90-second warm-up routines</li>
                <li>Three training modes: Gridshot, Tracking, and Flicking</li>
                <li>CS2-style sensitivity calibration with input confidence</li>
                <li>AI Aim Coach diagnosis after warm-up</li>
                <li>A sensitivity converter if you switch between games</li>
                <li>Pro player settings database &mdash; s1mple, ZywOo, donk, NiKo, m0NESY, and more</li>
                <li>CS2 crosshair code library with one-click copy</li>
                <li>Local stats tracking so you can see if you&apos;re actually improving</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">How it&apos;s built</h2>
              <p className="text-gray-300">
                CS2 Practice runs on Next.js and uses the HTML Canvas API for rendering the training modes.
                The drills and click processing run in your browser. Optional account features use Supabase for authentication and the training history you explicitly choose to save; PayPal handles Pro subscriptions, and the AI Coach uses a server endpoint for generated analysis. The site is hosted on Vercel for fast worldwide delivery.
              </p>
              <p className="text-gray-300 mt-3">
                It&apos;s a side project. I work on it when I have time, which usually means after a frustrating
                session of getting one-tapped on Mirage.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">What it&apos;s not</h2>
              <p className="text-gray-300">
                This isn&apos;t trying to replace Aim Lab or Kovaak&apos;s. Those are full-featured desktop
                applications with years of development behind them. CS2 Practice is a lightweight alternative for
                people who want quick, focused practice sessions without the overhead.
              </p>
              <p className="text-gray-300 mt-3">
                A browser will never match the input latency of a native desktop app. If you&apos;re a semi-pro
                grinding 2 hours of aim training daily, a dedicated tool is probably the better choice.
                But if you want a 5-minute warm-up before hopping into ranked, this does the job.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Pro settings &amp; crosshairs</h2>
              <p className="text-gray-300">
                The pro player settings are sourced from official team pages, player streams, and community
                databases like prosettings.net and liquipedia. I try to keep them up to date, but players change
                their configs all the time. If you spot something outdated,{' '}
                <Link href="/contact" className="text-blue-400 hover:underline">let me know</Link>.
              </p>
              <p className="text-gray-300 mt-3">
                The crosshair codes are collected from pro players, community favorites, and popular presets
                shared on Reddit and Steam forums. Every code is tested in CS2 before being added.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Privacy</h2>
              <p className="text-gray-300">
                Training stays on your device unless you explicitly enable baseline or full-history saving. A free account keeps the latest three runs; Pro can keep complete history. Google Analytics measures page and product usage, and training metrics are sent to the AI provider only when you request AI analysis. I do not sell your training data or use dark patterns.
                Full details on the{' '}
                <Link href="/privacy" className="text-blue-400 hover:underline">privacy policy</Link> page.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Feedback</h2>
              <p className="text-gray-300">
                If you run into a bug, have a feature idea, or just want to tell me my crosshair
                collection is missing your favorite pro &mdash; hit the feedback button in the bottom-right
                corner or head to the{' '}
                <Link href="/contact" className="text-blue-400 hover:underline">contact page</Link>.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Frequently asked questions</h2>
              <div className="space-y-5">
                {faqs.map((faq) => (
                  <div key={faq.q}>
                    <h3 className="text-base font-semibold text-white mb-2">{faq.q}</h3>
                    <p className="text-gray-300">{faq.a}</p>
                  </div>
                ))}
              </div>
            </section>

          </div>

        </div>
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}
