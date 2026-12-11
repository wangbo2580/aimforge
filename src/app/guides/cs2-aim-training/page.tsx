import type { Metadata } from 'next';
import Header from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'cs2 aim training routine: daily plan, 5-minute warm-up & weekly progression',
  description:
    'A cs2 aim training routine you can actually keep: pick one goal, run a 5-minute daily warm-up, follow a one-week progression plan, and track three metrics. Free browser trainer, no install.',
  keywords: [
    'cs2 aim training routine',
    'cs2 aim training',
    'cs2 aim trainer',
    'aim training cs2',
    'cs2 daily aim routine',
    'cs2 warm-up routine',
    'cs2 aim practice plan',
  ],
  alternates: { canonical: '/guides/cs2-aim-training' },
  openGraph: {
    title: 'cs2 aim training routine: daily plan, 5-minute warm-up & weekly progression',
    description:
      'Build a cs2 aim training routine that sticks: one goal, a 5-minute daily warm-up, a one-week progression plan, and three metrics that tell you it is working. Free browser trainer, no install.',
    type: 'article',
  },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How long should a cs2 aim training routine be each day?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Five minutes is enough for a daily routine, and 15 minutes is the ceiling before fatigue starts training the wrong thing. Short and daily beats long and occasional — consistency is what moves accuracy over 2-4 weeks.',
      },
    },
    {
      '@type': 'Question',
      name: 'What should I train first: flicking, tracking or Gridshot?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Start with the drill that matches your goal: Gridshot for click timing, Tracking for spray-transfer control, Flicking for first-bullet duels. If you do not know your weak point yet, run the structured 5-minute warm-up, which rotates all three.',
      },
    },
    {
      '@type': 'Question',
      name: 'How long until a cs2 aim training routine shows results?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Warm-up effects are immediate — your first rounds stop being cold. Measurable accuracy improvement from deliberate daily practice typically shows within 2-4 weeks of consistent sessions.',
      },
    },
    {
      '@type': 'Question',
      name: 'Should I change sensitivity while following an aim training routine?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Train at the same sensitivity you use in CS2 — practicing at a different sensitivity builds muscle memory you cannot carry into matches. Lock one setting for at least two weeks before judging it.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is browser aim training enough, or do I need in-game practice too?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'A browser trainer covers the mechanical part — flicks, tracking and click timing — with no download. It does not teach map positioning or utility, so pair the routine with real CS2 play.',
      },
    },
  ],
};

export default function Cs2AimTrainingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Header />
      <main className="flex-1 py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-6">
            The cs2 aim training routine: a daily plan you can actually keep
          </h1>

          <p className="text-lg text-gray-200 mb-4">
            <strong>
              A cs2 aim training routine only works if you run it every day — so this page is a
              plan, not a list of drills.
            </strong>{' '}
            Pick one goal, warm up for five minutes, follow a one-week progression, and check
            three numbers to know it is working. Every step links straight into the free browser
            trainer, so you can go from reading to training in one click. No install, no paywall.
          </p>

          <div className="my-8 text-center">
            <a
              href="/play/warmup"
              className="inline-block bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-4 rounded-lg text-lg transition-colors"
            >
              Start today&rsquo;s routine now — free, no install →
            </a>
          </div>

          <h2 className="text-2xl font-bold mt-12 mb-4">Step 1: pick one goal before you train</h2>
          <p className="text-gray-300 mb-4">
            Most aim training fails because it has no target. Before your first session, choose
            the one thing that loses you the most rounds and make it the goal of the whole week:
          </p>
          <ul className="list-disc list-inside text-gray-300 space-y-2 mb-4">
            <li>
              <strong>Losing first-bullet duels?</strong> Your goal is flicking — sharp, accurate
              snaps to sudden targets.
            </li>
            <li>
              <strong>Losing spray fights against strafing enemies?</strong> Your goal is
              tracking — smooth crosshair control on moving targets.
            </li>
            <li>
              <strong>First rounds of the day feel cold?</strong> Your goal is warming up — a
              short structured session before you queue.
            </li>
          </ul>
          <p className="text-gray-300 mb-4">
            One goal, one week, one drill to lean on. You can rotate goals next week — but do not
            chase all three in a single session.
          </p>

          <h2 className="text-2xl font-bold mt-12 mb-4">Step 2: the 5-minute daily warm-up</h2>
          <p className="text-gray-300 mb-4">
            This is the core of the routine and the part you should never skip. Run it once
            before your first ranked queue, at the same sensitivity you play with:
          </p>
          <ul className="list-disc list-inside text-gray-300 space-y-2 mb-4">
            <li>
              <strong>2 minutes — Gridshot</strong> (medium targets): clean click timing before
              adding movement or long flicks.
            </li>
            <li>
              <strong>2 minutes — Tracking</strong> (medium targets, strafe pattern, medium
              speed): smooth correction for spray-transfer control.
            </li>
            <li>
              <strong>1 minute — Flicking</strong> (medium targets, medium distance): short,
              sharp snaps so the first duel does not feel cold.
            </li>
          </ul>
          <p className="text-gray-300 mb-4">
            The{' '}
            <a href="/play/warmup" className="text-blue-400 hover:underline">
              5-minute warm-up routine
            </a>{' '}
            runs all three in one structured session with a diagnosis at the end, so you do not
            have to watch the clock. Short on time? The 90-second quick warm-up (30 seconds per
            drill) is still better than queueing cold. Longer than 15 minutes and you start
            training fatigue rather than aim — keep sessions short and daily.
          </p>

          <div className="my-8 text-center">
            <a
              href="/play/warmup"
              className="inline-block bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-4 rounded-lg text-lg transition-colors"
            >
              Run the 5-minute warm-up →
            </a>
          </div>

          <h2 className="text-2xl font-bold mt-12 mb-4">Step 3: a one-week progression plan</h2>
          <p className="text-gray-300 mb-4">
            Once the daily warm-up is a habit, add one focused block per day on top of it. This
            is the progression for your first week:
          </p>
          <ul className="list-disc list-inside text-gray-300 space-y-2 mb-4">
            <li>
              <strong>Days 1-2 — baseline:</strong> warm-up only. Write down your accuracy and
              score on each drill. This is the number you compare against, not your best run.
            </li>
            <li>
              <strong>Days 3-4 — goal block:</strong> add 3 minutes on the drill that matches
              your Step 1 goal, at a pace where accuracy stays above 80%. Speed up only when the
              accuracy holds.
            </li>
            <li>
              <strong>Day 5 — weakest link:</strong> the warm-up diagnosis points at your lowest
              drill. Repeat that drill once instead of the goal block.
            </li>
            <li>
              <strong>Day 6 — pressure test:</strong> run the warm-up, then queue immediately.
              The only question is whether the first rounds feel awake.
            </li>
            <li>
              <strong>Day 7 — re-measure:</strong> repeat the Day 1 baseline run and compare.
              Same settings, same time of day if possible.
            </li>
          </ul>
          <p className="text-gray-300 mb-4">
            At the end of the week, either the numbers moved — keep the plan and pick a new goal
            — or they did not, and the next section tells you which number to trust.
          </p>

          <h2 className="text-2xl font-bold mt-12 mb-4">Step 4: what to train with</h2>
          <p className="text-gray-300 mb-4">
            The routine runs on three free browser drills. Open the one that matches your goal
            and start clicking — every page trains directly in the browser, no download:
          </p>
          <ul className="list-disc list-inside text-gray-300 space-y-2 mb-4">
            <li>
              <strong>Click timing:</strong>{' '}
              <a href="/play/gridshot" className="text-blue-400 hover:underline">
                the Gridshot drill
              </a>{' '}
              — static targets, clean clicks. The foundation everything else sits on.
            </li>
            <li>
              <strong>Tracking:</strong>{' '}
              <a href="/play/tracking" className="text-blue-400 hover:underline">
                the tracking drill
              </a>{' '}
              — use the strafe pattern for the most CS2-relevant practice.
            </li>
            <li>
              <strong>Flicking:</strong>{' '}
              <a href="/play/flicking" className="text-blue-400 hover:underline">
                the flicking drill
              </a>{' '}
              — 60-90 second sets, accuracy before speed.
            </li>
            <li>
              <strong>All three in one go:</strong>{' '}
              <a href="/play/warmup" className="text-blue-400 hover:underline">
                the 5-minute warm-up routine
              </a>
              .
            </li>
          </ul>
          <p className="text-gray-300 mb-4">
            Set your in-game sensitivity and DPI in the side panel before you start, so every run
            is recorded under the same setup. Two rules keep the training honest: always practice
            at the sensitivity you actually use in CS2, and stop the session while your accuracy
            is still stable — grinding tired runs trains the wrong habits.
          </p>

          <h2 className="text-2xl font-bold mt-12 mb-4">Step 5: three metrics that show progress</h2>
          <p className="text-gray-300 mb-4">
            Scores go up and down day to day. Track these three instead, and compare week over
            week rather than run over run:
          </p>
          <ul className="list-disc list-inside text-gray-300 space-y-2 mb-4">
            <li>
              <strong>Accuracy at fixed settings:</strong> the percentage on your goal drill at
              the same target size and speed. If accuracy holds while you raise the pace, that is
              real progress.
            </li>
            <li>
              <strong>Consistency across days:</strong> how close your Day 7 baseline is to your
              Day 1 baseline. A tighter spread means the skill is settling, not spiking.
            </li>
            <li>
              <strong>First-round feel in matches:</strong> the whole reason the routine exists.
              If your opening duels stop feeling cold within a week, the warm-up is doing its job
              — even on days the trainer score dips.
            </li>
          </ul>
          <p className="text-gray-300 mb-4">
            Warm-up effects show immediately; measurable accuracy gains from deliberate daily
            practice typically show within 2-4 weeks. Give the plan that long before changing
            anything.
          </p>

          <h2 className="text-2xl font-bold mt-12 mb-4">FAQ</h2>

          <h3 className="text-xl font-semibold mt-8 mb-2">
            How long should a cs2 aim training routine be each day?
          </h3>
          <p className="text-gray-300 mb-4">
            Five minutes is enough for a daily routine, and 15 minutes is the ceiling before
            fatigue starts training the wrong thing. Short and daily beats long and occasional —
            consistency is what moves accuracy over 2-4 weeks.
          </p>

          <h3 className="text-xl font-semibold mt-8 mb-2">
            What should I train first: flicking, tracking or Gridshot?
          </h3>
          <p className="text-gray-300 mb-4">
            Start with the drill that matches your goal: Gridshot for click timing, Tracking for
            spray-transfer control, Flicking for first-bullet duels. If you do not know your weak
            point yet, run the structured{' '}
            <a href="/play/warmup" className="text-blue-400 hover:underline">
              5-minute warm-up
            </a>
            , which rotates all three and tells you which one lagged.
          </p>

          <h3 className="text-xl font-semibold mt-8 mb-2">
            How long until a cs2 aim training routine shows results?
          </h3>
          <p className="text-gray-300 mb-4">
            Warm-up effects are immediate — your first rounds stop being cold. Measurable
            accuracy improvement from deliberate daily practice typically shows within 2-4 weeks
            of consistent sessions.
          </p>

          <h3 className="text-xl font-semibold mt-8 mb-2">
            Should I change sensitivity while following an aim training routine?
          </h3>
          <p className="text-gray-300 mb-4">
            No. Train at the same sensitivity you use in CS2 — practicing at a different
            sensitivity builds muscle memory you cannot carry into matches. Most pros sit between
            400 and 1200 eDPI; pick one and keep it for at least two weeks before judging it.
          </p>

          <h3 className="text-xl font-semibold mt-8 mb-2">
            Is browser aim training enough, or do I need in-game practice too?
          </h3>
          <p className="text-gray-300 mb-8">
            A browser trainer covers the mechanical part — flicks, tracking and click timing —
            with no download. It does not teach map-specific positioning or utility, so pair the
            routine with real CS2 play. Everything on this page is free; there is no paywall or
            paid tier on the trainer.
          </p>

          <h2 className="text-2xl font-bold mt-12 mb-4">Step 6: run one live session now</h2>
          <p className="text-gray-300 mb-4">
            Reading a plan does not warm up your hands. Close the loop in the next five minutes:
            run{' '}
            <a href="/play/warmup" className="text-blue-400 hover:underline">
              the 5-minute warm-up
            </a>
            , note which of the three drills scored lowest, then open that drill directly —{' '}
            <a href="/play/gridshot" className="text-blue-400 hover:underline">
              Gridshot
            </a>
            ,{' '}
            <a href="/play/tracking" className="text-blue-400 hover:underline">
              tracking
            </a>{' '}
            or{' '}
            <a href="/play/flicking" className="text-blue-400 hover:underline">
              flicking
            </a>{' '}
            — and repeat it once. That single session is Day 1 of the plan above.
          </p>

          <div className="text-center pb-8">
            <a
              href="/play/warmup"
              className="inline-block bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-4 rounded-lg text-lg transition-colors"
            >
              Start Day 1 — free, no install →
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
