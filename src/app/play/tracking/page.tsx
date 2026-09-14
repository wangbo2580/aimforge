import { Metadata } from 'next';
import Link from 'next/link';
import TrackingClient from '@/components/play/TrackingClient';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
  title: 'Tracking Trainer Online — Free CS2 / Valorant Aim Practice',
  description:
    'Free online tracking trainer for CS2 and Valorant — strafe, linear, curve, and random patterns. Browser-based, no download, with CS2-style cm/360 calibration.',
  keywords: [
    'tracking trainer online',
    'tracking practice',
    'tracking aim',
    'cs2 tracking training',
    'cs2 spray transfer',
    'valorant tracking',
    'mouse smoothness',
    'free aim trainer',
  ],
  alternates: { canonical: '/play/tracking' },
  openGraph: {
    title: 'Tracking Trainer Online — Free CS2 / Valorant',
    description:
      'Track moving targets across strafe, linear, curve and random patterns. Browser-based, no download, with CS2-style cm/360 calibration.',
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
              Practice continuous mouse control against a moving target, with clear limits on
              what a browser result can tell you about CS2.
            </p>
          </header>

          <section>
            <p>
              Tracking asks you to maintain aim on a moving target. This isolates mouse control;
              it does not simulate recoil, movement accuracy, map angles or character abilities.
            </p>
            <p className="mt-3">
              The mechanic is different from gridshot. Gridshot is one decisive click. Tracking
              is a continuous loop: predict where the target&apos;s heading, adjust, predict
              again, adjust again. You&apos;re never &quot;done&quot;, you&apos;re always
              correcting.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">Using this trainer</h3>
            <p>
              Set your in-game sensitivity in the side panel. Click the canvas to start. The
              target moves; hold the primary mouse button while keeping the crosshair on it.
              Only held-input time contributes to tracking accuracy. Four movement patterns:
            </p>
            <ul className="list-disc list-inside space-y-2 mt-3">
              <li>
                <strong>Strafe</strong> &ndash; left/right peeking, the most common scenario in
                CS2 and Valorant
              </li>
              <li>
                <strong>Linear</strong> &ndash; predictable, useful for warm-up
              </li>
              <li>
                <strong>Curve</strong> &ndash; smooth direction changes, harder
              </li>
              <li>
                <strong>Random</strong> &ndash; changing direction unpredictably; not a simulation of a player peeking
              </li>
            </ul>
            <p className="mt-3">
              Start with strafe, get used to the feel, then move to curve and random when you
              stop missing.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">
              Sensitivity matters more here than for clicks
            </h3>
            <p>
              Overshooting alone does not prove that your sensitivity is too high.
              First repeat the same drill with unchanged settings and input mode.
              If you test a sensitivity change, change only one variable in a small step,
              keep a baseline, and compare repeated runs across days. Browser results do
              not by themselves establish your ideal in-game sensitivity.
            </p>
            <p className="mt-3">
              Anticipation beats reaction. If you wait until the target moves to react,
              you&apos;re already behind. Watch the target&apos;s pattern, predict where
              it&apos;s going, move there a beat early.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">Pairs well with</h3>
            <p>
              <Link href="/play/gridshot" className="text-blue-400 hover:underline">
                Gridshot
              </Link>{' '}
              for the click side,{' '}
              <Link href="/play/flicking" className="text-blue-400 hover:underline">
                flicking
              </Link>{' '}
              for snap aim. You can combine them in a short routine, but the drill scores
              are not directly comparable and do not establish match readiness.
            </p>
          </section>
        </div>
      </article>}
    </>
  );
}
