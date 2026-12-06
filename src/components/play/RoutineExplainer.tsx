import Link from 'next/link';
import type { ReactNode } from 'react';
import type { TrainingType } from '@/types/game';
import {
  AWP_FLICK_ROUTINE_ID,
  RIFLE_ENTRY_ROUTINE_ID,
  SPRAY_TRANSFER_ROUTINE_ID,
  getRoutineById,
  getRoutineDuration,
} from '@/lib/training-routines';

type RoutineExplainerProps = {
  routineId: string;
};

type RoutineCopy = {
  heading: string;
  intro: string;
  whyTitle: string;
  why: ReactNode;
  run: ReactNode;
  read: ReactNode;
  limits: ReactNode;
  next: ReactNode;
};

const LINK_CLASS = 'text-blue-400 hover:underline';

const MODE_LABEL: Record<TrainingType, string> = {
  gridshot: 'Gridshot',
  tracking: 'Tracking',
  flicking: 'Flicking',
};

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

// Static explanatory copy for the three guided routine pages. The step list is read
// from training-routines.ts so it can never drift from what the routine actually runs.
const COPY: Record<string, RoutineCopy> = {
  [SPRAY_TRANSFER_ROUTINE_ID]: {
    heading: 'How the spray transfer routine works',
    intro:
      'A four-minute routine for the moment a spray has to leave one target and land on another. It pairs smooth tracking with short click switches, so the hand practices staying attached to a moving target and then resetting to a new one.',
    whyTitle: 'Why tracking comes first',
    why: 'Spray control is mostly correction. The crosshair drifts off a moving target and small mouse movements bring it back. Tracking makes that correction continuous, so you can feel whether the crosshair stays attached when the target changes direction. The routine opens with two minutes of it so the hand is already making small corrections before the click switches begin.',
    run: 'Open the settings inside the routine and enter the CS2 sensitivity and mouse DPI you actually play with, so the trainer matches your real cm/360. Hold the crosshair on the strafing target, click through the five-target reset, then keep control as the movement pattern becomes random. Finish all three steps to see the coach summary.',
    read: 'The Tracking steps report accuracy as the share of active time the crosshair spent on the target, so a low number means the crosshair lagged behind direction changes. The Gridshot step reports hits divided by clicks, which shows whether each reset ended in a clean click. Score units differ between the three steps, so the summary names the weakest step by accuracy rather than by score.',
    limits:
      'This is browser practice, not a CS2 benchmark. A browser routine cannot reproduce recoil patterns, first-shot inaccuracy while moving, or the way a real opponent accelerates and stops. The summary reports how many steps ran with raw input. If raw input is unavailable, treat results as browser practice rather than a CS2 benchmark.',
    next: (
      <>
        For the in-game side, read the{' '}
        <Link href="/guides/cs2-spray-control" className={LINK_CLASS}>CS2 spray control guide</Link>. To work on
        tracking on its own, open the{' '}
        <Link href="/play/tracking" className={LINK_CLASS}>tracking trainer</Link> or the{' '}
        <Link href="/guides/tracking-aim-guide" className={LINK_CLASS}>tracking aim guide</Link>; for the click side,
        use <Link href="/play/gridshot" className={LINK_CLASS}>Gridshot</Link> or the{' '}
        <Link href="/guides/gridshot-guide" className={LINK_CLASS}>Gridshot guide</Link>. If you are coming from
        another game, the <Link href="/tools/sensitivity-converter" className={LINK_CLASS}>sensitivity converter</Link>{' '}
        gives you a CS2 value to enter in the settings.
      </>
    ),
  },
  [AWP_FLICK_ROUTINE_ID]: {
    heading: 'How the AWP flick routine works',
    intro:
      'A three-and-a-half-minute routine for players who want to trust the first shot with the AWP. It starts with long, deliberate snaps, pauses for click timing on small targets, and finishes with short close-range reactions.',
    whyTitle: 'Why the long flick comes first',
    why: 'A long flick is one movement with a stop at the end. Doing it first, while the hand is fresh, lets you feel where the stop lands before speed becomes the goal. Accuracy in this step counts hits, not speed, so a fast flick that lands short scores nothing. The short hold step that follows resets click timing so the routine does not turn into panic shooting.',
    run: 'Open the settings inside the routine and enter the CS2 sensitivity and mouse DPI you actually play with, so the trainer matches your real cm/360. Flick to the far angles at a deliberate pace, click the small stationary targets in the hold step, then finish with close-range snaps. Finish all three steps to see the coach summary.',
    read: 'Both Flicking steps and the Gridshot step score accuracy as hits divided by clicks, so a flick that lands short and a click that fires before the crosshair arrives count the same way. The Flicking steps also record average and best reaction time. If one flick step is clearly weaker than the other, repeat the routine and let the difficulty adjust before concluding that the sensitivity is wrong.',
    limits:
      'This is browser practice, not a CS2 benchmark. The trainer uses simple targets rather than player models, has no scope or zoomed sensitivity, and does not apply movement inaccuracy, so a clean flick here does not guarantee the same result in a match. The summary reports how many steps ran with raw input. If raw input is unavailable, treat results as browser practice rather than a CS2 benchmark.',
    next: (
      <>
        For open-ended practice, use the{' '}
        <Link href="/play/flicking" className={LINK_CLASS}>flicking trainer</Link>, where target size and target
        angle can be changed separately. To compare with players known for the AWP, look at the reported setups of{' '}
        <Link href="/pro/zywoo" className={LINK_CLASS}>ZywOo</Link> and{' '}
        <Link href="/pro/m0nesy" className={LINK_CLASS}>m0NESY</Link>. The{' '}
        <Link href="/guides/sensitivity-guide" className={LINK_CLASS}>sensitivity guide</Link> covers how to choose a
        mouse sensitivity.
      </>
    ),
  },
  [RIFLE_ENTRY_ROUTINE_ID]: {
    heading: 'How the rifle entry routine works',
    intro:
      'A three-and-a-half-minute routine built around the first two seconds of an entry: a clean first bullet, a crosshair that stays attached to a target that is peeking, and a quick reset to the second player.',
    whyTitle: 'Why the first step is stationary',
    why: 'The first step removes movement on purpose. Clicking small stationary targets shows whether the first bullet lands where you expect before anything else moves. If those clicks are already inconsistent, the tracking and flick steps will be noisy for the same reason. The tracking step then adds a target that moves like a peeking player, and the last step practices the transfer to a second target after the first duel.',
    run: 'Open the settings inside the routine and enter the CS2 sensitivity and mouse DPI you actually play with, so the trainer matches your real cm/360. Click the small stationary targets, keep the crosshair attached to the fast strafing target, then reset to medium-distance flicks. Finish all three steps to see the coach summary.',
    read: 'The Gridshot and Flicking steps report accuracy as hits divided by clicks. The Tracking step reports the share of active time the crosshair spent on target. The summary names the weakest step by accuracy within this session; it does not rank you against other players, and one low step is a prompt to repeat the routine, not a verdict.',
    limits:
      "This is browser practice, not a CS2 benchmark. The trainer cannot reproduce peeker's advantage, server tick rate, the slowdown from being hit, or a real opponent's timing, and its targets do not hold angles the way players do. The summary reports how many steps ran with raw input. If raw input is unavailable, treat results as browser practice rather than a CS2 benchmark.",
    next: (
      <>
        If three and a half minutes is too long before a queue, the{' '}
        <Link href="/play/quick-warmup" className={LINK_CLASS}>90-second quick warm-up</Link> covers click timing,
        tracking, and flicking in shorter blocks. For rifle-focused settings from established players, compare the
        reported setups of <Link href="/pro/niko" className={LINK_CLASS}>NiKo</Link> and{' '}
        <Link href="/pro/rain" className={LINK_CLASS}>rain</Link>. The{' '}
        <Link href="/guides/improve-aim-cs2" className={LINK_CLASS}>aim improvement guide</Link> covers the wider set
        of aiming fundamentals.
      </>
    ),
  },
};

export default function RoutineExplainer({ routineId }: RoutineExplainerProps) {
  const copy = COPY[routineId];
  if (!copy) return null;

  const routine = getRoutineById(routineId);

  return (
    <article className="border-t border-gray-800 bg-gray-950 px-4 py-16">
      <div className="container mx-auto max-w-3xl space-y-8 text-gray-300">
        <header>
          <h2 className="mb-3 text-3xl font-bold text-white">{copy.heading}</h2>
          <p className="text-gray-400">{copy.intro}</p>
          <p className="mt-2 text-sm text-gray-500">
            Total time {formatDuration(getRoutineDuration(routine.steps))} · {routine.steps.length} steps · A mouse
            and a desktop browser are required.
          </p>
        </header>

        <section>
          <h3 className="mb-3 text-xl font-semibold text-white">What each step asks for</h3>
          <ol className="space-y-4">
            {routine.steps.map((step, index) => (
              <li key={step.id}>
                <p className="font-semibold text-white">
                  {index + 1}. {step.name}
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    {MODE_LABEL[step.type]} · {formatDuration(step.duration)} · {step.focus}
                  </span>
                </p>
                <p className="mt-1">{step.reason}</p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h3 className="mb-3 text-xl font-semibold text-white">{copy.whyTitle}</h3>
          <p>{copy.why}</p>
        </section>

        <section>
          <h3 className="mb-3 text-xl font-semibold text-white">How to run it</h3>
          <p>{copy.run}</p>
        </section>

        <section>
          <h3 className="mb-3 text-xl font-semibold text-white">Reading the result</h3>
          <p>{copy.read}</p>
        </section>

        <section>
          <h3 className="mb-3 text-xl font-semibold text-white">How the routine adjusts on a repeat run</h3>
          <p>
            On a repeat run, each step looks at your most recent result in the same mode. If that result was at least
            90% accurate with few misses, the step gets harder: smaller targets, and depending on the mode faster
            tracking, longer flicks, or five targets. If it was below 70% accuracy, or misses were more than half of
            hits, the step gets easier: larger targets, and depending on the mode slower tracking, shorter flicks, or
            a single target. A result from another mode never changes a step.
          </p>
        </section>

        <section>
          <h3 className="mb-3 text-xl font-semibold text-white">What this routine cannot tell you</h3>
          <p>{copy.limits}</p>
        </section>

        <section>
          <h3 className="mb-3 text-xl font-semibold text-white">After the routine</h3>
          <p>
            When you finish all three steps, the summary page shows average accuracy, average score, the weakest step
            of this session, and a next-drill suggestion. You can request one AI analysis per run; signed-in users can
            continue with follow-up questions. Progress and streak are stored in your browser, and training results
            stay on the device unless you sign in and choose to save them to your account.
          </p>
          <p className="mt-3">{copy.next}</p>
        </section>
      </div>
    </article>
  );
}
