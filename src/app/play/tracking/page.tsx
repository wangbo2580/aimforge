import { Metadata } from 'next';
import Link from 'next/link';
import TrackingClient from '@/components/play/TrackingClient';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
  title: 'Aim Trace Trainer — Free Valorant & CS2 Tracking, No Download',
  description:
    'Free aim trace trainer in your browser for Valorant and CS2: strafe, linear, curve and random paths, on-target time scoring and sensitivity. No download.',
  keywords: [
    'aim trace',
    'aim trace trainer',
    'valorant aim trace',
    'valo aim trace',
    'valorant aimtrace',
    'tracking trainer online',
    'tracking practice',
    'cs2 tracking training',
    'valorant tracking',
    'mouse smoothness',
  ],
  alternates: { canonical: '/play/tracking' },
  openGraph: {
    title: 'Aim Trace Trainer — Free CS2 & Valorant Tracking',
    description:
      'Trace moving targets across strafe, linear, curve and random paths with on-target time scoring. Free aim trace practice in the browser.',
    url: '/play/tracking',
    type: 'website',
  },
};

export default async function TrackingPage() {
  const zh = (await cookies()).get('aimforge-locale')?.value === 'zh';
  return (
    <>
      <TrackingClient />

      {/* SEO content below the fold */}
      {zh ? <article className="border-t border-gray-800 bg-gray-950 px-4 py-16"><div className="container mx-auto max-w-3xl space-y-6 text-gray-300"><h2 className="text-3xl font-bold text-white">CS2 Tracking 跟枪训练</h2><p>Tracking 训练准星持续跟随移动目标的能力，对扫射转火、近距离移动目标和鼠标控制稳定性更有帮助。</p><h3 className="text-xl font-semibold text-white">训练重点</h3><p>不要预测目标后猛拉鼠标，而要尽量保持目标处于准星中心。先用较慢速度建立平滑控制，再逐渐增加移动速度。准确率下降明显时，应降低速度而不是用更大的修正动作追分。</p><p>跟枪训练不能替代点击和甩枪。建议在完整热身中搭配 Gridshot 和 Flicking，每项练习 60–90 秒。</p></div></article> : <article className="bg-gray-950 px-4 py-16 border-t border-gray-800">
        <div className="container mx-auto max-w-3xl text-gray-300 space-y-8">
          <header>
            <h2 className="text-3xl font-bold text-white mb-3">About Tracking</h2>
            <p className="text-gray-400">
              An aim trace trainer for CS2 and Valorant: trace moving targets in your browser,
              with clear limits on what a browser result can tell you about in-game aim.
            </p>
          </header>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">
              What aim trace means (trace, not chase)
            </h3>
            <p>
              An aim trace is a tracking drill: instead of flicking to a target and clicking once,
              you keep your crosshair continuously on a target that never stops moving. The rule
              is trace, not chase. You move with the target at its speed, staying a beat ahead by
              predicting its heading, rather than waiting for it to move and dragging after it.
              Whether you search &quot;valorant aim trace&quot;, &quot;valo aim trace&quot;,
              &quot;valor aim trace&quot;, &quot;valorant aimtrace&quot; or
              &quot;valoaimtrace&quot;, you are looking for this same drill; the spellings differ,
              the skill does not.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">
              Run it here: Strafe first, two runs
            </h3>
            <p>
              The trainer is embedded at the top of this page: scroll up, pick your settings and
              click the canvas to start. It runs four movement paths &mdash; strafe, linear,
              curve and random &mdash; and scores your on-target time, with a sensitivity panel
              that converts your CS2 or Valorant in-game sensitivity to cm/360. Start with
              strafe and run it twice: the first run is a feel check, the second tells you
              whether you can hold the target without chasing it.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">
              Picking patterns and difficulty
            </h3>
            <p>
              Strafe mirrors the left/right peeking you do in CS2 and Valorant, so treat it as
              the default. Linear is predictable and works best as a warm-up. Curve forces
              smooth direction changes and is harder. Random changes direction unpredictably;
              it is a reaction and correction test, not a simulation of a player peeking.
            </p>
            <p className="mt-3">
              For difficulty, change one variable at a time. Once a pattern feels easy and your
              on-target time stops dropping, raise the speed or shrink the target size &mdash;
              not both in the same run, or the comparison is meaningless.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">Reading on-target time</h3>
            <p>
              This trainer scores on-target time: only the moments your crosshair is held on the
              moving target count. Read the two strafe runs against each other with identical
              settings, and look at where you lost the target &mdash; direction changes usually
              cost more than steady movement. If the second run is worse than the first, you are
              chasing instead of tracing; slow the pattern down before adding difficulty.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">
              Sensitivity for tracing vs flicking
            </h3>
            <p>
              Tracing usually tolerates a slightly lower sensitivity than flicking, because
              smooth following benefits from more mouse travel per turn. Use the cm/360 readout
              in the side panel to compare settings instead of guessing. When you test a change,
              move one variable in a small step, keep a baseline, and compare repeated runs
              across days. Browser results alone do not establish your ideal in-game
              sensitivity.
            </p>
            <p className="mt-3">
              Anticipation beats reaction here too. If you wait until the target moves to react,
              you are already behind. Watch the pattern, predict where the target is going, and
              arrive a beat early.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">Limits of a browser tracer</h3>
            <p>
              A browser aim trace does not simulate recoil, movement inaccuracy, map angles,
              character abilities, or your game&apos;s netcode and input latency. Use it to
              train the transferable part &mdash; smooth mouse control and predicting a
              target&apos;s heading &mdash; and treat the numbers as a practice signal, not a
              match-readiness verdict.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">
              Next drills: gridshot and flicking
            </h3>
            <p>
              <Link href="/play/gridshot" className="text-blue-400 hover:underline">
                Gridshot
              </Link>{' '}
              trains the decisive click side, and{' '}
              <Link href="/play/flicking" className="text-blue-400 hover:underline">
                flicking
              </Link>{' '}
              trains snap aim. A short routine of tracing, gridshot and flicking covers
              following, click timing and first-bullet accuracy. Drill scores are not directly
              comparable and do not establish match readiness.
            </p>
          </section>
        </div>
      </article>}
    </>
  );
}
