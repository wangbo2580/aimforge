import type { Metadata } from 'next';
import Link from 'next/link';
import GameCanvas from '@/components/game/GameCanvas';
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
const cardTitle = 'text-xl font-bold text-white group-hover:text-blue-300';
const cardAction = 'mt-auto pt-5 font-semibold text-blue-300';
const resourceLink = 'text-blue-400 hover:underline';
const sectionTitle = 'text-2xl font-bold text-white';

export default function AimTrainerCs2Page() {
  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <main className="px-4 pb-16 pt-4 md:pt-6">
        <div className="container mx-auto max-w-5xl">
          <section aria-labelledby="trainer-title">
            <h1 id="trainer-title" className="mb-3 text-3xl font-bold tracking-tight text-white md:text-4xl">
              CS2 Browser Aim Trainer
            </h1>
            <div className="h-[clamp(360px,58svh,620px)] rounded-2xl border border-gray-800 bg-gray-900">
              <GameCanvas trainingType="gridshot" />
            </div>
            <p className="mt-3 text-sm leading-6 text-gray-400">
              Gridshot is ready above. For more drills and settings, open the <Link href="/play" className={resourceLink}>no-login browser aim trainer</Link>.
              No download or CS2 launch required. Best with a mouse and a desktop browser.
            </p>
          </section>

          <section className="mt-12" aria-labelledby="choose-drill">
            <h2 id="choose-drill" className={sectionTitle}>Which drill fits your miss: reaction, tracking, or flicking?</h2>
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              <Link href="/play/gridshot" className={cardClass}>
                <h3 className={cardTitle}>React and click: Gridshot</h3>
                <p className="mt-3 leading-6 text-gray-300">Choose static targets if you rush the click. Start with the default 30-second round and aim for a steady rhythm rather than clicking faster.</p>
                <span className={cardAction}>Start Gridshot →</span>
              </Link>
              <Link href="/play/tracking" className={cardClass}>
                <h3 className={cardTitle}>Follow the target: Tracking</h3>
                <p className="mt-3 leading-6 text-gray-300">Choose a moving target if your crosshair drifts off it. Start with linear movement, then try less predictable patterns once your corrections are smooth.</p>
                <span className={cardAction}>Start Tracking →</span>
              </Link>
              <Link href="/play/flicking" className={cardClass}>
                <h3 className={cardTitle}>Snap and stop: Flicking</h3>
                <p className="mt-3 leading-6 text-gray-300">Choose targets that appear away from your crosshair if your first click tends to miss. Notice whether you stop on the target or overshoot it.</p>
                <span className={cardAction}>Start Flicking →</span>
              </Link>
            </div>
          </section>

          <section className="mt-12 rounded-3xl border border-gray-800 bg-gray-900/60 p-6 md:p-8" aria-labelledby="warmup-results">
            <h2 id="warmup-results" className={sectionTitle}>How to read one five-minute warm-up</h2>
            <p className="mt-3 leading-7 text-gray-300">
              The <Link href="/play/warmup" className={resourceLink}>guided warm-up</Link> runs two minutes of Gridshot, two minutes of Tracking, and one minute of Flicking. Here is an illustrative log, not a recorded session or a benchmark:
            </p>
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-gray-800 p-4">
                <dt className="text-sm text-gray-300">Gridshot · 2 min</dt>
                <dd className="mt-1 font-semibold text-white">90% click accuracy</dd>
              </div>
              <div className="rounded-xl bg-gray-800 p-4">
                <dt className="text-sm text-gray-300">Tracking · 2 min</dt>
                <dd className="mt-1 font-semibold text-white">62% time on target</dd>
              </div>
              <div className="rounded-xl bg-gray-800 p-4">
                <dt className="text-sm text-gray-300">Flicking · 1 min</dt>
                <dd className="mt-1 font-semibold text-white">78% click accuracy</dd>
              </div>
            </dl>
            <p className="mt-4 leading-7 text-gray-400">
              These percentages measure different things. If you noticed repeated overshoots in Flicking, take one cue into the next run: stop the crosshair on the target before clicking. Run the guided warm-up to get your own measured results.
            </p>
          </section>

          <section className="mt-12" aria-labelledby="daily-warmup">
            <h2 id="daily-warmup" className={sectionTitle}>Make this page your pre-match starting point</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 leading-7 text-gray-300">
              <li>Bookmark this page. On your first visit, open the drill settings from <Link href="/play" className={resourceLink}>the trainer hub</Link> and enter your usual CS2 sensitivity and mouse DPI.</li>
              <li>Before you queue, use the Gridshot canvas above for a short round, or run the guided five-minute warm-up once if you have time for all three modes.</li>
              <li>Note one thing you felt or saw, such as an early click. When you compare results, use the same drill, duration, settings, and input mode.</li>
            </ol>
            <p className="mt-4 leading-7 text-gray-400">
              For a longer weekly plan, follow the <Link href="/guides/cs2-aim-training" className={resourceLink}>15-minute CS2 aim training guide</Link> or visit the <Link href="/" className={resourceLink}>CS2 Practice homepage</Link> for more warm-up options.
            </p>
          </section>

          <section className="mt-12" aria-labelledby="browser-vs-cs2">
            <h2 id="browser-vs-cs2" className={sectionTitle}>What browser drills leave out of CS2</h2>
            <p className="mt-3 leading-7 text-gray-300">
              Browser drills isolate mouse control: you can work on click timing, smooth corrections, and stopping a flick without launching the game. They do not reproduce CS2 movement, weapon recoil, or map geometry. Use the game itself to practice stopping before firing, controlling a spray, and clearing real angles.
            </p>
            <p className="mt-3 leading-7 text-gray-300">
              Even with matching sensitivity and DPI, browser input can feel different. Check the trainer’s input indicator and do not compare a browser-fallback run with a raw-input run as if they used the same setup.
            </p>
          </section>

          <section className="mt-12" aria-labelledby="trainer-faq">
            <h2 id="trainer-faq" className={sectionTitle}>Before your first browser round: FAQ</h2>
            <div className="mt-4 divide-y divide-gray-800 rounded-2xl border border-gray-800 bg-gray-900/60 px-5">
              <details className="py-4">
                <summary className="cursor-pointer font-semibold text-white">Do I need a CS2 install or an account?</summary>
                <p className="mt-2 leading-7 text-gray-300">No. Start Gridshot above or choose any drill from <Link href="/play" className={resourceLink}>the browser aim trainer</Link> without signing in or installing CS2.</p>
              </details>
              <details className="py-4">
                <summary className="cursor-pointer font-semibold text-white">Why is the browser asking to capture my mouse?</summary>
                <p className="mt-2 leading-7 text-gray-300">Mouse capture lets the trainer keep reading movement after the cursor would normally hit the edge of the window. Press Esc to release it. If capture fails, you can retry or use the browser fallback, which does not feel like CS2 input.</p>
              </details>
              <details className="py-4">
                <summary className="cursor-pointer font-semibold text-white">What should I compare from one day to the next?</summary>
                <p className="mt-2 leading-7 text-gray-300">Compare the same metric in the same mode with matching settings and input. A Tracking result and a Gridshot result are not interchangeable, even when both are shown as percentages.</p>
              </details>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
