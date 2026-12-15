import { Metadata } from 'next';
import Link from 'next/link';
import PlayClient from '@/components/play/PlayClient';

const title = 'Play CS2 Aim Drills — Free Warm-Up, Gridshot, Tracking & Flicking';
const description =
  'Pick a CS2 aim goal and start free in your browser: a 5-minute warm-up, Gridshot, Tracking, Flicking, or a guided rifle entry, AWP flick, or spray transfer routine.';

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'play cs2 aim trainer',
    'free cs2 aim drills',
    '5 minute cs2 warmup',
    'gridshot',
    'tracking',
    'flicking',
    'cs2 aim routines',
  ],
  alternates: { canonical: '/play' },
  openGraph: { title, description, url: '/play', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

const startLink = 'font-semibold text-blue-300 hover:underline';
const resourceLink = 'text-blue-400 hover:underline';
const sectionHeading = 'mb-3 text-xl font-semibold text-white';

export default function PlayPage() {
  return (
    <>
      <PlayClient />

      <article className="border-t border-gray-800 bg-gray-950 px-4 py-16">
        <div className="container mx-auto max-w-3xl space-y-8 text-gray-300">
          <section aria-labelledby="choose-goal">
            <h2 id="choose-goal" className="mb-3 text-3xl font-bold text-white">Choose what to practice</h2>
            <p>Pick the issue you noticed in your last match. Each link below opens a free browser drill you can start on that page.</p>
            <p className="mt-3">
              Prefer to switch between modes on one page? Open the browser{' '}
              <Link href="/tools/aim-trainer-cs2" className={resourceLink}>aim trainer</Link>.
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              <li className="rounded-lg bg-gray-800 p-4">
                <Link href="/play/warmup" className={startLink}>Warm up before a match</Link>
                <p className="mt-1 text-sm">Use the guided five-minute routine if you don&apos;t have a specific weakness to work on.</p>
              </li>
              <li className="rounded-lg bg-gray-800 p-4">
                <Link href="/play/gridshot" className={startLink}>Clean up click timing with Gridshot</Link>
                <p className="mt-1 text-sm">Choose static targets if you reach the right spot but click before the crosshair settles.</p>
              </li>
              <li className="rounded-lg bg-gray-800 p-4">
                <Link href="/play/flicking" className={startLink}>Land the first shot with Flicking</Link>
                <p className="mt-1 text-sm">Choose sudden targets if you miss when the target appears away from your crosshair.</p>
              </li>
              <li className="rounded-lg bg-gray-800 p-4">
                <Link href="/play/tracking" className={startLink}>Stay on moving targets with Tracking</Link>
                <p className="mt-1 text-sm">Choose moving targets if your crosshair drifts off when a target changes direction.</p>
              </li>
            </ul>
          </section>

          <section>
            <h3 className={sectionHeading}>Only have five minutes?</h3>
            <p>
              Run the guided warm-up once before you queue. It gives you two minutes of Gridshot,
              two minutes of Tracking, and one minute of Flicking. Use the recap to pick one drill
              for next time rather than repeating the whole warm-up for a higher score.
            </p>
            <p className="mt-3"><Link href="/play/warmup" className={startLink}>Start the five-minute warm-up</Link></p>
          </section>

          <section>
            <h3 className={sectionHeading}>Fix your first shot with Flicking</h3>
            <p>
              If you rush the first click on an unexpected target, do one short Flicking run and
              notice whether you click early or move past the target. Slow down until you can stop
              on the target before clicking. If the click is still inconsistent when the target
              isn&apos;t moving, switch to Gridshot to practice that timing on its own.
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              <li><Link href="/play/flicking" className={startLink}>Start Flicking</Link></li>
              <li><Link href="/play/gridshot" className={startLink}>Start Gridshot</Link></li>
            </ul>
          </section>

          <section>
            <h3 className={sectionHeading}>Spray control and tracking: practice them separately</h3>
            <p>
              Use Tracking to practice staying on a moving target. Start with the Strafe pattern
              and aim for smooth corrections when the target reverses. Tracking isolates mouse
              control; it doesn&apos;t simulate weapon recoil. Practice the actual spray pattern
              in CS2, then use the guided spray transfer routine below to work on switching targets.
            </p>
            <p className="mt-3"><Link href="/play/tracking" className={startLink}>Start Tracking</Link></p>
          </section>

          <section>
            <h3 className={sectionHeading}>Three fixed routines for focused practice</h3>
            <p>When a single drill isn&apos;t enough, pick one of these free guided routines and follow its preset sequence:</p>
            <ul className="mt-3 list-disc space-y-3 pl-6">
              <li><Link href="/play/routines/rifle-entry" className={startLink}>Rifle Entry</Link> — first-bullet timing, strafe correction, and resetting to a second target.</li>
              <li><Link href="/play/routines/awp-flick" className={startLink}>AWP Flick</Link> — long-angle snaps, deliberate clicks, and close-range reactions.</li>
              <li><Link href="/play/routines/spray-transfer" className={startLink}>Spray Transfer</Link> — staying on a moving target, then switching and settling on the next one.</li>
            </ul>
          </section>

          <section>
            <h3 className={sectionHeading}>Where to go after practice</h3>
            <p>
              Take one cue from the drill into your next CS2 match. For example, after a Flicking run,
              notice whether you still click before your crosshair settles. Check{' '}
              <Link href="/stats" className={resourceLink}>your training progress</Link>{' '}
              across several runs with the same settings. For a repeatable practice schedule, use the{' '}
              <Link href="/guides/cs2-aim-training" className={resourceLink}>CS2 aim training guide</Link>.
            </p>
            <p className="mt-3">
              If the browser feels different from CS2, check the sensitivity, DPI, and active mouse input mode in
              the drill settings before comparing results. Use the{' '}
              <Link href="/tools/sensitivity-converter" className={resourceLink}>sensitivity converter</Link>{' '}
              if you&apos;re bringing settings from another game.
            </p>
            <p className="mt-3">
              If you&apos;re testing a new setup, use the{' '}
              <Link href="/pro" className={resourceLink}>pro settings database</Link>{' '}
              or the <Link href="/crosshairs" className={resourceLink}>crosshair library</Link>{' '}
              as a starting point. Compare setups one change at a time, and use the{' '}
              <Link href="/tools/crosshair-generator" className={resourceLink}>crosshair generator</Link>{' '}
              if you want to adjust a code.
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
