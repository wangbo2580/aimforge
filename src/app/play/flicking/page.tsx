import { Metadata } from 'next';
import Link from 'next/link';
import FlickingClient from '@/components/play/FlickingClient';
import { cookies } from 'next/headers';
import TrackedLink from '@/components/ui/TrackedLink';

export const metadata: Metadata = {
  title: 'CS2 Flick Trainer Online — Free AWP Aim Practice',
  description:
    'Practice CS2 flick aim and AWP snap shots in a free browser trainer. No download, with random-angle targets, raw input, and cm/360 calibration.',
  keywords: [
    'flick trainer',
    'flicking trainer online',
    'flicking aim',
    'cs2 awp practice',
    'cs2 flick practice',
    'valorant operator practice',
    'snap aim trainer',
    'free aim trainer',
  ],
  alternates: { canonical: '/play/flicking' },
  openGraph: {
    title: 'Flicking Trainer Online — Free CS2 Flick Practice',
    description:
      'Snap to random-angle targets to build AWP-style flick accuracy. Browser-based, no download, with CS2-style cm/360 calibration.',
    url: '/play/flicking',
    type: 'website',
  },
};

export default async function FlickingPage() {
  const zh = (await cookies()).get('aimforge-locale')?.value === 'zh';
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How long should I practice flicking for CS2?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Use short focused blocks of about 3 to 5 minutes, prioritizing accurate stops on the target before increasing speed.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does this CS2 flick trainer require a download?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. The trainer runs in a desktop browser and supports sensitivity and cm/360 calibration.',
        },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <FlickingClient />
      <div className="bg-gray-950 px-4 pt-6 text-center"><Link className="text-violet-300 underline" href="/play/first-shot-accuracy">{zh ? "60 秒首击命中测试 · 近距微调与远距甩枪" : "60-second first shot accuracy test · Micro and wide flicks"}</Link> · <Link className="text-blue-300 underline" href="/guides/flick-overshoot">{zh ? '甩过头还是侧偏？' : 'Overshoot or sideways miss?'}</Link> · <Link className="text-cyan-300 underline" href="/guides/read-flick-path">{zh?'慢放甩枪轨迹':'Read a flick replay'}</Link></div>

      {/* SEO content below the fold */}
      {zh ? <article className="border-t border-gray-800 bg-gray-950 px-4 py-16"><div className="container mx-auto max-w-3xl space-y-6 text-gray-300"><h2 className="text-3xl font-bold text-white">CS2 Flicking 甩枪训练</h2><p>Flicking 训练从当前准星位置快速移动到新目标并完成确认点击，适合练习突然出现的目标和大角度转移。</p><h3 className="text-xl font-semibold text-white">准确优先于速度</h3><p>甩枪不是越快越好。先把准星稳定落在目标上再点击；如果经常冲过目标，降低第一段移动速度并减少手腕紧张。只有准确率稳定后才提高节奏。</p><p>将 Flicking 与 Gridshot 的点击节奏、Tracking 的平滑控制搭配，才能形成更完整的赛前热身。</p></div></article> : <article className="bg-gray-950 px-4 py-16 border-t border-gray-800">
        <div className="container mx-auto max-w-3xl text-gray-300 space-y-8">
          <header>
            <h2 className="text-3xl font-bold text-white mb-3">CS2 Flick Training Online</h2>
            <p className="text-gray-400">
              Practice fast target acquisition for AWP shots, off-angle clears, and sudden target switches.
            </p>
          </header>

          <section>
            <p>
              A flick is a single fast mouse motion to a target that wasn&apos;t where you were
              aiming. It&apos;s how AWP one-taps happen. It&apos;s how you turn around and get
              the guy behind you. It&apos;s the most satisfying thing in FPS and also the easiest
              to do badly.
            </p>
            <p className="mt-3">
              Treat target acquisition, the stopping point and the click as separate things to observe.
              An early click, an overshoot and an expired target call for different adjustments;
              a summary score alone cannot identify which happened.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">Using this trainer</h3>
            <p>
              Targets spawn at random spots around the screen. You have a short window to get
              there and click. Calibrate your sensitivity in the side panel before you start,
              so your starting setup is recorded. Changing sensitivity creates a different
              comparison condition; it does not mean previous practice has been destroyed.
            </p>
            <p className="mt-3">
              Keep the baseline configuration available. If you explore another sensitivity,
              compare repeated runs under each condition rather than choosing from one high score.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">Things that help</h3>
            <p>
              Use a comfortable range of movement and enough mouse-pad space. Do not force
              a particular wrist or arm technique from a browser score. Rest if movement becomes uncomfortable.
            </p>
            <p className="mt-3">
              Practice both directions. If one direction feels harder, treat that as an observation
              to test, not a weakness already established by this report.
            </p>
            <p className="mt-3">
              After you hit the flick, hold the crosshair on target for a beat. This is
              follow-through. Without it, you over-flick past targets even when your initial
              movement was right.
            </p>
            <p className="mt-3">
              A smaller target increases precision demands in this drill. It does not reproduce
              the AWP scope, weapon timing or another game&apos;s hitboxes. Change target size separately from target angle.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">After this</h3>
            <p>
              Combine with{' '}
              <Link href="/play/gridshot" className="text-blue-400 hover:underline">
                gridshot
              </Link>{' '}
              and{' '}
              <Link href="/play/tracking" className="text-blue-400 hover:underline">
                tracking
              </Link>{' '}
              for a full warm-up. Curious what sens AWPers actually use? The{' '}
              <Link href="/pro" className="text-blue-400 hover:underline">
                pro database
              </Link>{' '}
              contains selected player-setting snapshots, not a complete or live record of every champion.
              For a full daily practice plan, see the{' '}
              <Link href="/guides/cs2-aim-training" className="text-blue-400 hover:underline">
                cs2 aim trainer
              </Link>{' '}
              guide.
            </p>
            <TrackedLink
              href="/play/quick-warmup"
              eventName="content_to_training_click"
              eventParams={{ source_page: 'flicking', destination: 'quick_warmup' }}
              className="mt-5 inline-flex rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-blue-500"
            >
              Add flicking to a 90-second warm-up
            </TrackedLink>
          </section>
        </div>
      </article>}
    </>
  );
}
