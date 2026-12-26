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
    'play',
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
const sectionHeading = 'mb-3 text-xl font-semibold text-white';

interface DrillRow {
  href: string;
  name: string;
  trains: string;
  minutes: string;
  preset: string;
}

const drills: DrillRow[] = [
  {
    href: '/play/gridshot',
    name: 'Gridshot',
    trains: 'first-bullet click timing on static targets',
    minutes: '3–5 minutes',
    preset: 'medium targets, 3 at a time, 30-second runs',
  },
  {
    href: '/play/tracking',
    name: 'Tracking',
    trains: 'keeping the crosshair on a moving target',
    minutes: '3–5 minutes',
    preset: 'strafe pattern, medium size, medium speed',
  },
  {
    href: '/play/flicking',
    name: 'Flicking',
    trains: 'snapping to a target that appears off your crosshair',
    minutes: '3 minutes',
    preset: 'medium targets at medium distance',
  },
  {
    href: '/play/warmup',
    name: '5-minute warm-up',
    trains: 'a guided flow of gridshot, tracking, then flicking',
    minutes: '5 minutes',
    preset: 'the full cs2-5-minute-warmup routine',
  },
  {
    href: '/play/quick-warmup',
    name: 'Quick warm-up',
    trains: 'a 90-second check across all three core drills',
    minutes: '2 minutes',
    preset: 'three 30-second steps (gridshot, tracking, flicking)',
  },
  {
    href: '/play/routines/rifle-entry',
    name: 'Rifle entry routine',
    trains: 'first-bullet confidence, strafe correction, second-target reset',
    minutes: '4 minutes',
    preset: 'small-target head check → fast strafe tracking → medium flick reset',
  },
  {
    href: '/play/routines/awp-flick',
    name: 'AWP flick routine',
    trains: 'long-angle snaps, click discipline, close-range reactions',
    minutes: '4 minutes',
    preset: 'far flicks → small-target hold → close reaction snaps',
  },
  {
    href: '/play/routines/spray-transfer',
    name: 'Spray transfer routine',
    trains: 'target switching after the first spray duel',
    minutes: '4 minutes',
    preset: 'strafe tracking → 5-target transfer reset → random control',
  },
];

export default function PlayPage() {
  return (
    <>
      <PlayClient />

      <article className="border-t border-gray-800 bg-gray-950 px-4 py-16">
        <div className="container mx-auto max-w-3xl space-y-10 text-gray-300">
          <nav className="flex flex-wrap gap-6 text-blue-300 underline"><Link href="/play/aim-assessment">Six-skill aim assessment</Link><Link href="/tools/sensitivity-finder">Compare sensitivities</Link></nav>
<nav className="my-5 flex flex-wrap gap-4 text-blue-300 underline"><Link href="/tools/demo-analyzer">CS2 Demo Header & Round Review</Link><Link href="/maps/utility">CS2 Utility Practice Log</Link><Link href="/play/counter-strafe">CS2 Counter-Strafe Timing Check</Link><Link href="/play/spray-control">CS2 Spray Control Practice</Link></nav>
          {/* Answers sit below the trainer and warm-up card on purpose. */}
          <section aria-labelledby="pick-weakness">
            <h2 id="pick-weakness" className="mb-3 text-3xl font-bold text-white">
              Pick by weakness: what flicking, tracking, spray control and counter-strafing each train
            </h2>
            <p>
              Choose the problem you noticed in your last match, then open one drill. Each skill
              needs a different exercise:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>
                <strong className="text-white">Flicking (甩枪)</strong> — you undershoot or click
                before the crosshair settles when a target appears off-angle. Practice short snaps
                with a clean stop before the click.
              </li>
              <li>
                <strong className="text-white">Tracking (跟枪)</strong> — your crosshair drifts
                off during sprays or when a strafing target reverses. Practice following a moving
                target at its speed, not chasing it.
              </li>
              <li>
                <strong className="text-white">Spray control (压枪)</strong> — the spray leaves
                the target after the first few bullets. Practice the actual pattern in CS2, then use
                the spray transfer routine for the switching part.
              </li>
              <li>
                <strong className="text-white">Counter-strafing (急停)</strong> — first bullets
                miss while you are still moving. The browser cannot reproduce this movement, so
                practice it in a private CS2 match; use gridshot here for the clicking half.
              </li>
            </ul>
          </section>

          <section aria-labelledby="drill-lines">
            <h2 id="drill-lines" className={sectionHeading}>
              Every drill in one line: what it trains, how long, and which preset to start from
            </h2>
            <ul className="space-y-3">
              {drills.map((drill) => (
                <li key={drill.href} className="rounded-lg bg-gray-800 p-4">
                  <Link href={drill.href} className={startLink}>{drill.name}</Link>
                  <p className="mt-1 text-sm">
                    <span className="text-gray-100">Trains:</span> {drill.trains}.{' '}
                    <span className="text-gray-100">Suggested time:</span> {drill.minutes}.{' '}
                    <span className="text-gray-100">Start from:</span> {drill.preset}.
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-gray-400">
              Play with a mouse on a desktop browser, and set your CS2 sensitivity and DPI in the
              drill settings before the first run so the presets run at your real cm/360.
            </p>
          </section>

          <section aria-labelledby="two-week-order">
            <h2 id="two-week-order" className={sectionHeading}>A two-week order for beginners</h2>
            <p>Run one short session a day, in this order. Rest on days 7 and 14.</p>
            <ol className="mt-3 list-decimal space-y-2 pl-6">
              <li>Days 1–3 — the <Link href="/play/quick-warmup" className={startLink}>quick warm-up</Link> daily. Learn the inputs, ignore the score.</li>
              <li>Days 4–6 — the <Link href="/play/warmup" className={startLink}>5-minute warm-up</Link>, then repeat whichever drill felt worst once.</li>
              <li>Days 8–10 — alternate <Link href="/play/gridshot" className={startLink}>gridshot</Link> and <Link href="/play/tracking" className={startLink}>tracking</Link>, 3 minutes each, accuracy before speed.</li>
              <li>Days 11–13 — add the <Link href="/play/routines/rifle-entry" className={startLink}>rifle entry routine</Link> on two days and <Link href="/play/flicking" className={startLink}>flicking</Link> on the third.</li>
            </ol>
            <p className="mt-3">
              After two weeks, check <Link href="/stats" className={startLink}>your progress</Link> and
              keep only the drills that match your current weakness.
            </p>
          </section>

          <section aria-labelledby="browser-limits">
            <h2 id="browser-limits" className={sectionHeading}>Limits of browser training</h2>
            <p>
              These drills train the mouse-control half of aim: click timing, smooth following, and
              snapping. They do not reproduce recoil patterns, movement inaccuracy, or
              counter-strafe timing, and browser input adds a small layer between your hand and the
              crosshair. Treat scores as a practice signal for the drill itself, not a verdict on
              your in-game aim. Practice recoil and急停 in CS2; come back here for the mechanics.
            </p>
          </section>

          <section aria-labelledby="play-faq">
            <h2 id="play-faq" className={sectionHeading}>Common questions</h2>
            <div className="space-y-4">
              <div>
                <p className="font-semibold text-white">How many drills should I do in one day?</p>
                <p className="mt-1">
                  Two to three, about 10 minutes total. One warm-up plus one focused drill on your
                  current weakness is enough. Past 20 minutes you are training fatigue.
                </p>
              </div>
              <div>
                <p className="font-semibold text-white">How often should I re-test?</p>
                <p className="mt-1">
                  Re-run the same drill with identical settings every 3–4 days, and re-check your
                  sensitivity setup before each comparison. Judge a change over two weeks, not one run.
                </p>
              </div>
            </div>
          </section>
        </div>
      </article>
    </>
  );
}
