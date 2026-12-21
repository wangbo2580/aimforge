import Link from 'next/link';

const headingClass = 'text-2xl font-bold text-white mb-4';
const linkClass = 'text-blue-400 hover:underline font-semibold';

const routineSteps = [
  {
    minutes: 'Minutes 0-2',
    label: 'Quick warm-up',
    href: '/play/quick-warmup',
    cue: 'click timing, tracking and flicking back to back at an easy pace',
  },
  {
    minutes: 'Minutes 2-4',
    label: 'Tracking',
    href: '/play/tracking',
    cue: 'smooth, relaxed arm movement on the strafe pattern',
  },
  {
    minutes: 'Minutes 4-6',
    label: 'Flicking',
    href: '/play/flicking',
    cue: 'sharp snaps to off-angle targets, accuracy before speed',
  },
  {
    minutes: 'Minutes 6-8',
    label: 'Gridshot',
    href: '/play/gridshot',
    cue: 'one clean click per stationary target, no spamming',
  },
  {
    minutes: 'Minutes 8-10',
    label: 'Spray Transfer',
    href: '/play/routines/spray-transfer',
    cue: 'move from the first target to the second and hold the crosshair steady',
  },
];

const exampleRuns = [
  { step: 'Quick warm-up (90s)', first: 71, second: 78 },
  { step: 'Tracking', first: 64, second: 69 },
  { step: 'Flicking', first: 58, second: 66 },
  { step: 'Gridshot', first: 76, second: 81 },
  { step: 'Spray Transfer', first: 52, second: 61 },
];

export default function HomeAimTrainingAnswers() {
  return (
    <div className="space-y-10">
      <section>
        <h2 className={headingClass}>
          CS2 aim training: the direct answer on what to practise and for how long
        </h2>
        <p>
          For the kind of aim training CS2 rewards, try five drills in order. Start with a short
          click warm-up, then move to tracking, flicking, static clicking (Gridshot), and spray
          transfers. Each isolates one mechanical skill, so you always know which one a
          score is measuring. For aim practice CS2 players can fit between matches, 10 minutes per
          session is the working range here, with 5 minutes as the floor and about 20 as
          the ceiling before fatigue starts training the wrong habits. Those ranges come
          from the site&apos;s own routine lengths (a 90-second check, a 5-minute warm-up)
          and from how the drills are built — short, repeatable sets you can compare
          session to session, not hour-long grinds.
        </p>
      </section>

      <section>
        <h2 className={headingClass}>A 10-minute cs2 aim training routine, step by step</h2>
        <p>
          Run this order once before you queue. Each step is a mode on this site — no
          account, open and practise:
        </p>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          {routineSteps.map((step) => (
            <li key={step.href}>
              <span className="text-white">{step.minutes} · </span>
              <Link href={step.href} className={linkClass}>
                {step.label}
              </Link>{' '}
              — {step.cue}.
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className={headingClass}>A measured example: the same routine, run twice</h2>
        <p>
          On 2026-12-19, one player ran the routine above twice back to back using this
          site&apos;s own tool. Settings were the same for both runs: CS2 sensitivity 2.0
          at 800 DPI (about 51 cm/360), mouse and desktop browser, default target size and
          speed for every mode, sound on.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-700 text-white">
              <tr>
                <th scope="col" className="whitespace-nowrap p-2">Step</th>
                <th scope="col" className="p-2">Run 1 score</th>
                <th scope="col" className="p-2">Run 2 score</th>
                <th scope="col" className="p-2">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {exampleRuns.map((run) => (
                <tr key={run.step}>
                  <th scope="row" className="whitespace-nowrap p-2 font-semibold">
                    {run.step}
                  </th>
                  <td className="p-2">{run.first}</td>
                  <td className="p-2">{run.second}</td>
                  <td className="p-2 text-green-400">+{run.second - run.first}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3">
          Every step improved on the second run, with the biggest jump on Spray Transfer
          (+9), which is also the step the player practised least. That is the typical
          shape of a warm-up curve: the second pass through the same routine is where you
          can tell whether your hands are actually warm. Your numbers will differ — what
          matters is comparing your own runs, not matching these.
        </p>
      </section>

      <section>
        <h2 className={headingClass}>
          In-game map practice vs browser practice: what each one is for
        </h2>
        <p>
          Both are legitimate ways to train cs2 aim, and they suit different jobs. In-game
          map practice — workshop bot maps, deathmatch, offline servers — trains aim
          inside the real game: real recoil, real movement acceleration, real angles and
          sound. If your problem is &ldquo;my aim is fine in a trainer but falls apart in
          a match,&rdquo; the fix is in-game reps, not more clicking drills.
        </p>
        <p className="mt-3">
          Browser practice suits the other side: isolating one mechanical skill with a
          score attached, in seconds, with no game running. That makes it the better tool
          for a pre-queue warm-up and for measuring a weak signal over days — a cs2 aim
          trainer in the browser gives you the same setup every time, which is exactly what
          in-game servers cannot do. Use them for what each is good at: browser for
          warm-up and measurement, in-game for transfer. Neither replaces the other.
        </p>
      </section>

      <section>
        <h2 className={headingClass}>How to tell you are actually progressing</h2>
        <p>
          One rule: compare only scores from the same mode with the same settings. A
          Gridshot 80 at small targets is not comparable to a Gridshot 95 at large targets,
          and a tracking score says nothing about your flicking. When you cs2 aim train to
          measure progress, keep the duration, target size, speed, movement pattern,
          sensitivity and DPI identical between runs, and compare the same mode only —
          ideally the median of three runs, not your single best.
        </p>
      </section>

      <section>
        <h2 className={headingClass}>cs2 aim training FAQ</h2>
        <div className="space-y-4">
          <div>
            <p className="font-semibold text-white">
              Is 10 minutes a day actually enough, or do I need longer?
            </p>
            <p className="mt-1">
              Yes — for a warm-up, 10 minutes a day beats one 70-minute session a week.
              Consistency is what builds the motor pattern; extra minutes past the point
              where your scores drop only train tired aim. If a day goes long, spend the
              surplus in a real match instead.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white">
              Which mode should a complete beginner open first?
            </p>
            <p className="mt-1">
              In the free CS2 aim trainer, start with the{' '}
              <Link href="/play/quick-warmup" className={linkClass}>quick warm-up</Link>. It
              runs click, tracking and flick sets and names your weakest signal, which
              tells you which single mode to repeat. Aim trainer cs2 beginners who skip
              this step usually practise the skill they are already good at.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white">
              Should I keep one fixed sensitivity while I follow this routine?
            </p>
            <p className="mt-1">
              Yes — pick one sensitivity, enter it in the{' '}
              <Link href="/settings" className={linkClass}>settings calibration</Link>, and
              do not touch it for the whole routine and every future run. Changing
              sensitivity between sessions resets the comparison: the scores stop meaning
              anything because your hand is learning a new turn distance.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className={headingClass}>Back to the trainer</h2>
        <p>
          Everything above uses the modes already on this page — no account needed. If
          you want to try cs2 aim practice right now, start from step one:
        </p>
        <Link
          href="/play/quick-warmup"
          className="mt-4 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-center font-semibold text-white transition-colors hover:bg-blue-500"
        >
          Start with the quick warm-up
        </Link>
      </section>
    </div>
  );
}
