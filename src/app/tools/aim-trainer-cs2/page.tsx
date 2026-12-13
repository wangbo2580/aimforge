import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';

const title = 'Free Online Aim Trainer for CS2 — No Login or Download';
const description =
  'Start free CS2 aim training in your browser. No login or installation required. Play Gridshot, Flicking, or Tracking with your own mouse sensitivity.';

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'aim trainer cs2',
    'free cs2 aim trainer',
    'online aim trainer for cs2',
    'cs2 aim practice no download',
    'browser aim trainer',
  ],
  alternates: { canonical: '/tools/aim-trainer-cs2' },
  openGraph: {
    title,
    description,
    url: '/tools/aim-trainer-cs2',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title, description },
};

const cardClass = 'group flex flex-col rounded-2xl border border-gray-800 bg-gray-900/70 p-6 transition-colors hover:border-blue-500/60 hover:bg-gray-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400';
const cardTitle = 'mt-2 text-xl font-bold text-white group-hover:text-blue-300';
const cardAction = 'mt-auto pt-5 font-semibold text-blue-300';
const resourceLink = 'text-blue-400 hover:underline';

export default function AimTrainerCs2Page() {
  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <main className="px-4 py-12 md:py-16">
        <div className="container mx-auto max-w-5xl">
          <header className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">Free browser practice</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-white md:text-5xl">
              Online Aim Trainer for CS2
            </h1>
            <p className="mt-5 text-lg leading-8 text-gray-300">
              Practice clicks, flicks, and tracking for free in your browser. No login, no download,
              and no need to install or launch CS2.
            </p>
            <Link href="/play" className="mt-7 inline-flex rounded-lg bg-blue-600 px-7 py-3 font-semibold text-white transition-colors hover:bg-blue-500">
              Start practicing for free →
            </Link>
            <p className="mt-4 text-sm text-gray-400">Best with a mouse and a desktop browser.</p>
          </header>

          <section className="mt-14" aria-labelledby="choose-drill">
            <h2 id="choose-drill" className="text-2xl font-bold text-white">Choose a drill and start now</h2>
            <p className="mt-2 leading-7 text-gray-400">Each mode opens directly in your browser. New to aim training? Start with Gridshot.</p>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              <Link href="/play/gridshot" className={cardClass}>
                <span className="text-xs font-semibold uppercase tracking-wide text-blue-300">Click timing</span>
                <h3 className={cardTitle}>Gridshot</h3>
                <p className="mt-3 leading-6 text-gray-300">Click stationary targets at a steady pace. Start with the default 30-second round and focus on accuracy.</p>
                <span className={cardAction}>Start Gridshot →</span>
              </Link>
              <Link href="/play/flicking" className={cardClass}>
                <span className="text-xs font-semibold uppercase tracking-wide text-blue-300">Quick reactions</span>
                <h3 className={cardTitle}>Flicking</h3>
                <p className="mt-3 leading-6 text-gray-300">Move to targets that appear at random angles. Notice whether you stop on the target or move past it.</p>
                <span className={cardAction}>Start Flicking →</span>
              </Link>
              <Link href="/play/tracking" className={cardClass}>
                <span className="text-xs font-semibold uppercase tracking-wide text-blue-300">Smooth mouse control</span>
                <h3 className={cardTitle}>Tracking</h3>
                <p className="mt-3 leading-6 text-gray-300">Follow a moving target as it changes direction. Start with linear movement before trying less predictable patterns.</p>
                <span className={cardAction}>Start Tracking →</span>
              </Link>
            </div>
          </section>

          <section className="mt-12 rounded-3xl border border-gray-800 bg-gray-900/60 p-6 md:p-8" aria-labelledby="first-session">
            <h2 id="first-session" className="text-2xl font-bold text-white">Set up your first session</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 leading-7 text-gray-300">
              <li>Open a drill and enter your usual CS2 sensitivity and mouse DPI in the settings panel.</li>
              <li>Play one short round at a comfortable pace and note your accuracy.</li>
              <li>Repeat with the same settings to see how consistently you can perform the drill.</li>
            </ol>
            <p className="mt-5 leading-7 text-gray-400">
              Browser drills isolate mouse control. They do not reproduce CS2 movement, recoil, or map geometry.
            </p>
          </section>

          <section className="mt-12 rounded-3xl border border-blue-500/25 bg-gradient-to-r from-blue-600/15 to-purple-600/15 p-7 text-center" aria-labelledby="more-practice">
            <h2 id="more-practice" className="text-2xl font-bold text-white">Want a daily practice routine?</h2>
            <p className="mx-auto mt-3 max-w-2xl leading-7 text-gray-300">
              Follow the <Link href="/guides/cs2-aim-training" className={resourceLink}>15-minute CS2 aim training guide</Link>{' '}
              for a repeatable weekly plan, or visit the <Link href="/" className={resourceLink}>free CS2 aim trainer</Link>{' '}
              to explore more warm-up options.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
