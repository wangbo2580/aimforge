import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/read-flick-path.json';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { PathPlayer } from '@/components/game/FlickReplay';
import type { Clip } from '@/lib/game/flick-path';

export const metadata = {
  title: 'How to Read a CS2 Flick Path | Interactive Slow Motion',
  description: 'Pause a simulated flick at the first shot. Compare the correction with the final hit, then check your own aim path at quarter speed in a free browser drill.',
  alternates: { canonical: '/guides/read-flick-path' },
};

const example: Clip = {
  version:1, number:1, savedAt:0, mode:'simulation', engine:'demo', scoring:'demo', end:'hit',
  drill:{version:1,dx:10,dy:0,radius:1.7,limit:2000,factor:0.044},
  samples:[[0,0,0,false],[90,0.4,0,false],[125,2,0.2,false],[150,4,0.4,false],
    [170,7,0.6,false],[190,9,0.6,false],[205,10.5,0.5,false],[220,11.7,0.2,false],
    [240,12.55,0,true],[270,12.6,0,false],[305,12,0,false],[330,11.1,-0.2,false],
    [365,10.6,-0.1,false],[390,10.2,0,true]],
};

export default async function FlickPathGuide(){
  const zh=(await cookies()).get('aimforge-locale')?.value==='zh';
  const t=(en:string,cn:string)=>zh?cn:en;
  return <main className="mx-auto max-w-5xl space-y-6 px-5 py-10 leading-7 text-slate-200">
    <Link className="text-cyan-300" href="/play/flicking">← {t('Flick trainer','甩枪训练')}</Link>
    <h1 className="text-3xl font-bold text-white sm:text-5xl">{t('How to read a CS2 flick path','如何看懂 CS2 甩枪轨迹')}</h1>
    <p>{t('The final shot hit. Did the first shot hit too? Set the player to 0.25× and pause on the amber dot. This example is simulated. It uses no player data.','最后一枪命中了，第一枪也命中了吗？用 0.25 倍速播放，在黄点处暂停。这是模拟示例，不含玩家数据。')}</p>
    <div className="grid items-start gap-5 lg:grid-cols-[3fr_2fr]">
      <PathPlayer clip={example} zh={zh} demo/>
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white">{t('Two presses, one target','同一个靶，两次点击')}</h2>
        <p><strong className="text-amber-300">240 ms · </strong>{t('Jump to First press. The target sits 10° right of the start. The click is at 12.55°. The gap is 2.55°, or 1.50 target radii. The first shot missed.','跳到首击。目标在起点右方 10°，点击落在 12.55°，相差 2.55°，即 1.50 个靶半径。首击打偏。')}</p>
        <p><strong className="text-green-400">390 ms · </strong>{t('Jump to Last sample. The return motion puts the second press just 0.20° off center. It took 150 ms to recover. The final hit hides that extra motion.','跳到末次采样。回拉后第二枪距靶心仅 0.20°，从首击到补中用了 150 毫秒。只看命中会漏掉这段调整。')}</p>
      </section>
    </div>
    <section className="space-y-3">
      <h2 className="text-xl font-bold text-white">{t('Test the same movement yourself','用自己的动作验证')}</h2>
      <p>{t('On desktop, enable replay before the round. Make at least 20 first presses on different targets in 60 seconds. Select a miss on the map, compare the first press with the last sample, then retry six times. Check six fresh angles for timeouts as well as accuracy.','在桌面端开始前开启本轮回看，60 秒内对至少 20 个不同目标完成首击。在偏差图选一次打偏，对照首击和末次采样，复练 6 次，再用 6 个新角度同时检查超时和命中率。')}</p>
      <p>{t('Keep sensitivity fixed. A straighter line can still end outside the circle. One path cannot tell you whether to lower sensitivity. Paused targets are discarded. Older summaries cannot be replayed.','保持灵敏度不变。直线也可能落在圈外。单条轨迹无法确定是否应该调低灵敏度。暂停时丢弃当前靶轨迹，历史摘要无法回放。')}</p>
      <Link className="inline-block rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white" href="/play/first-shot-accuracy">{t('Try a free local replay','免费体验本机回看')} →</Link>
      <p>{t('Unsaved paths disappear on exit or restart. Pro can save up to eight selected targets in this browser. Storage blocked? Replay this round before leaving.','离开或再练时清除未保存轨迹。Pro 可在此浏览器保存最多 8 条自选目标。存储受限时请在退出前回看本轮。')}</p>
      <Link className="text-violet-300 underline" href="/guides/flick-overshoot">{t('Compare overshoot, undershoot and sideways misses','对照越过、不到位和侧偏')}</Link>
    </section>
  <FieldNotes notes={notes}/>
    </main>;
}
