import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/first-shot-accuracy.json';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { ReplayPanel } from '@/components/game/FlickReplay';
import FlickRetest from '@/components/game/FlickRetest';
import GameCanvas from '@/components/game/GameCanvas';

export const metadata = {
  title: 'CS2 First Shot Accuracy Test | Micro & Wide Flicks',
  description: 'Run a 60-second flick drill. Check first hits, time to first press and misses relative to the target radius in a local shot map.',
  alternates: { canonical: '/play/first-shot-accuracy' },
};

export default async function FirstShotAccuracy({ searchParams }: {
  searchParams: Promise<{ range?: string }>;
}) {
  const zh = (await cookies()).get('aimforge-locale')?.value === 'zh';
  const t = (en: string, cn: string) => zh ? cn : en;
  const range = (await searchParams).range === 'far' ? 'far' : 'close';
  return <main className="mx-auto max-w-6xl space-y-4 px-4 py-6 text-gray-200">
    <Link className="text-blue-300" href="/play/flicking">← {t('Flick trainer','甩枪训练')}</Link>
    <h1 className="text-3xl font-bold text-white">{t('CS2 first shot accuracy test','CS2 首击命中测试')}</h1>
    <p>{t('Use a desktop mouse. Aim for 20 different targets in 60 seconds. Only the first press on each counts for the map. Keep your sensitivity fixed.',
      '使用桌面鼠标，60 秒内尝试至少 20 个不同目标。偏差图只统计每个目标的首次点击。保持灵敏度不变。')}</p>
    <nav className="flex flex-wrap gap-3" aria-label={t('Drill distance','训练距离')}>
      {(['close','far'] as const).map(key =>
        <Link key={key} href={'/play/first-shot-accuracy?range=' + key} aria-current={key === range ? 'page' : undefined}
          className="rounded-lg bg-gray-800 px-4 py-2 aria-current:bg-violet-600 hover:bg-violet-500">
          {key === 'close' ? t('Micro flicks','近距微调') : t('Wide flicks','远距甩枪')}
        </Link>)}
    </nav>
    <div className="relative h-[68vh] min-h-96">
      <GameCanvas key={range} trainingType="flicking" flickPreset={range}/>
    </div>
    <ReplayPanel zh={zh}/>
    <FlickRetest zh={zh}/>
    <p>{t('For a local replay, check the box before starting and make 20 first presses. Select a target after the round.','开始前勾选本轮回看，累计 20 次首击后在结果中选择目标。')} <Link className="text-cyan-300 underline" href="/guides/read-flick-path">{t('Try an illustrated replay','体验模拟轨迹回看')} →</Link></p>
    <p>{t('After 20 first presses, choose a miss on the map to retry it six times and test on six new angles for free.','累计 20 次首击后，在偏差图选择一次失误，免费复练 6 次并复测 6 个新角度。')} <Link className="text-violet-300 underline" href="/guides/flick-overshoot">{t('Read the three miss patterns','辨别三类偏差')}</Link></p>
    <h2 className="text-xl font-semibold text-white">{t('Read your first shot separately from corrections','区分首击与补枪')}</h2>
    <p>{t('Both drills use a 1.7° radius and a two-second limit per target. Switching drills starts over. The map groups actual angles, so a wide preset can include a shorter movement.',
      '两档均为 1.7° 半径，每靶限时两秒。切换会重新开始。偏差图按实际角度分组，远距档也可能出现较短移动。')}</p>
    <p>{t('If your first press misses and your second hits, the map records a miss and the drill still awards the hit. Repeat the same range before changing settings. Check whether faster clicks also led to more misses or timeouts.',
      '首击失误后补枪命中，图中保留首击失误，训练仍计命中。调整设置前先同档复测，检查提速后是否增加失误或超时。')}</p>
  <Link className="my-4 block text-sky-300 underline" href="/guides/first-shot-sample-size">{t('Check how many first shots you still need','计算本轮还差几次首击')}</Link>
    <FieldNotes notes={notes}/>
    </main>;
}
