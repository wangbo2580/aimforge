import { Metadata } from 'next';
import Link from 'next/link';
import PlayClient from '@/components/play/PlayClient';

export const metadata: Metadata = {
  title: 'Play — Free CS2 Aim Trainer: Warm-Up, Gridshot, Tracking & Flicking',
  description:
    'Pick your goal and play right away: a 5-minute CS2 warm-up, Gridshot clicks, Tracking control, or Flicking for the first shot. Free in the browser, no download, nothing to pay.',
  keywords: [
    'cs2 aim trainer online',
    'cs2 aim training online',
    'cs2 aim practice online',
    'free cs2 aim trainer',
    'online aim trainer',
    'gridshot',
    'tracking',
    'flicking',
    'valorant aim trainer',
  ],
  alternates: { canonical: '/play' },
  openGraph: {
    title: 'Play — Free CS2 Aim Trainer: Warm-Up, Gridshot, Tracking & Flicking',
    description:
      'Pick a goal, open a drill, start training. A 5-minute warm-up plus Gridshot, Tracking, and Flicking modes, free in the browser.',
    url: '/play',
    type: 'website',
  },
};

export default function PlayPage() {
  return (
    <>
      <PlayClient />

      {/* SEO content below the fold */}
      <article className="bg-gray-950 px-4 py-16 border-t border-gray-800">
        <div className="container mx-auto max-w-3xl text-gray-300 space-y-8">
          <header>
            <h2 className="text-3xl font-bold text-white mb-3">
              Pick your goal first, then open a drill
            </h2>
            <p className="text-gray-400">
              Everything on this page starts instantly in your browser — no download, no account.
              The fastest way to waste an aim trainer is to grind modes at random, so decide what
              you&apos;re fixing today and jump straight in:
            </p>
          </header>

          <section>
            <ul className="list-disc pl-6 space-y-3">
              <li>
                Don&apos;t know where to start, or just need warm hands before ranked? Run the{' '}
                <Link href="/play/warmup" className="text-blue-400 hover:underline font-medium">
                  5-minute CS2 warm-up
                </Link>
                .
              </li>
              <li>
                Heads appear and your click arrives late or wide? Train the click reflex in{' '}
                <Link href="/play/gridshot" className="text-blue-400 hover:underline font-medium">
                  Gridshot
                </Link>
                .
              </li>
              <li>
                You lose fights where the enemy keeps moving? Build smooth mouse control in{' '}
                <Link href="/play/tracking" className="text-blue-400 hover:underline font-medium">
                  Tracking
                </Link>
                .
              </li>
              <li>
                Enemies show up off-angle and your first shot misses? Work on target snaps in{' '}
                <Link href="/play/flicking" className="text-blue-400 hover:underline font-medium">
                  Flicking
                </Link>
                .
              </li>
            </ul>
            <p className="mt-4">
              Not sure which one is your weak spot? Watch two rounds of your own demos. The kind
              of fight you keep losing points straight at the drill you need.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">Only got 5 minutes? Warm up</h3>
            <p>
              Before a ranked session, the highest-ROI move is the{' '}
              <Link href="/play/warmup" className="text-blue-400 hover:underline font-medium">
                5-minute warm-up
              </Link>
              : two minutes of Gridshot, two minutes of Tracking, one minute of Flicking, ending
              with a weak-point diagnosis. Don&apos;t chase high scores — aim for warm hands. If
              the diagnosis calls out one drill, repeat that drill once and queue. If your scores
              get worse the longer you train, stop; tired practice trains bad habits.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">
              First shot of the fight — Flicking
            </h3>
            <p>
              Most opening duels are decided by the first shot: an enemy appears somewhere you
              didn&apos;t expect and you have one motion to get the crosshair there and click.
              That&apos;s exactly what{' '}
              <Link href="/play/flicking" className="text-blue-400 hover:underline font-medium">
                Flicking
              </Link>{' '}
              trains — sudden target spawns, one fast movement, an accurate stop. Prioritize
              accurate stops before speed, practice both directions, and hold the crosshair on
              target for a beat after each hit. It&apos;s also the closest browser stand-in for
              AWP snap practice.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">Spray control and tracking</h3>
            <p>
              A browser can&apos;t reproduce CS2 recoil patterns, but most spray fights are lost
              before the pattern matters — your crosshair never stays on the enemy long enough to
              use it.{' '}
              <Link href="/play/tracking" className="text-blue-400 hover:underline font-medium">
                Tracking
              </Link>{' '}
              trains the continuous mouse control behind spray transfers: hold the crosshair on a
              moving target, predict its path, correct without jerking. Start with the strafe
              pattern, since that&apos;s the peek you actually face in matches. If your raw click
              accuracy is also shaky, warm up with{' '}
              <Link href="/play/gridshot" className="text-blue-400 hover:underline font-medium">
                Gridshot
              </Link>{' '}
              first — one decisive click is the foundation everything else sits on.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">
              Beyond the basics: three fixed routines
            </h3>
            <p>
              When the individual drills feel easy, switch to a guided routine built around a
              specific in-game job. Each one is a fixed sequence — no picking, no tuning, just
              start:
            </p>
            <ul className="list-disc pl-6 space-y-3 mt-3">
              <li>
                <Link
                  href="/play/routines/rifle-entry"
                  className="text-blue-400 hover:underline font-medium"
                >
                  Rifle entry routine
                </Link>{' '}
                — first-bullet timing, strafe correction, and target reset for riflers who take
                the first contact.
              </li>
              <li>
                <Link
                  href="/play/routines/awp-flick"
                  className="text-blue-400 hover:underline font-medium"
                >
                  AWP flick routine
                </Link>{' '}
                — long-angle snaps, click discipline, and close-range reactions for AWPers.
              </li>
              <li>
                <Link
                  href="/play/routines/spray-transfer"
                  className="text-blue-400 hover:underline font-medium"
                >
                  Spray transfer routine
                </Link>{' '}
                — tracking control, target switching, and unstable correction for holding multi-kill
                  fights.
              </li>
            </ul>
            <p className="mt-4">
              All three are free, like every drill on this site. There&apos;s no paywall and no
              paid tier anywhere in the trainer.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">After the drills — where to go</h3>
            <p>
              Check{' '}
              <Link href="/stats" className="text-blue-400 hover:underline font-medium">
                your progress page
              </Link>{' '}
              after a few days: one run is a warm-up, several runs show whether accuracy, reaction
              time, or one drill keeps coming up weak. To turn the drills into a plan — goals,
              weekly progression, and the FAQ — read the{' '}
              <Link
                href="/guides/cs2-aim-training"
                className="text-blue-400 hover:underline font-medium"
              >
                cs2 aim training routine guide
              </Link>
              . And if you&apos;d rather start from a proven setup, copy a sensitivity and
              crosshair from the{' '}
              <Link href="/pro" className="text-blue-400 hover:underline font-medium">
                pro player database
              </Link>{' '}
              before your next run.
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
