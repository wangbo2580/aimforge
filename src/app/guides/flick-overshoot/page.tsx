import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/flick-overshoot.json';
import Link from 'next/link';
import { cookies } from 'next/headers';

export const metadata = {
  title: 'CS2 Flick Overshoot or Undershoot? Three First-Shot Examples',
  description: 'Read three illustrated CS2 flick misses, pick a short or wide drill, then retry one of your own misses and check six new angles for free.',
  alternates: { canonical: '/guides/flick-overshoot' },
};

export default async function FlickGuide() {
  const zh = (await cookies()).get('aimforge-locale')?.value === 'zh';
  const t = (en:string, cn:string) => zh ? cn : en;
  const cases = [
    { name:t('Overshoot','越过'), x:188, y:65, far:true,
      read:t('The first press lands beyond the far edge. The correction back can hide it in your final hit rate.','首击落在目标远端外侧，往回补枪可能让最终命中率看不出这次越过。'),
      next:t('Try a wide flick. Ease off just before the center, then click. Keep your sensitivity fixed.','选远甩。到达中心前开始减速，再点击。保持灵敏度不变。') },
    { name:t('Undershoot','不到位'), x:88, y:65, far:false,
      read:t('The press falls short of the near edge. If you click while still moving, the next shot may look perfect.','首击停在近端边缘之前。移动还未结束就点击，补枪却可能正中。'),
      next:t('Try a short flick. Finish the motion before clicking. Check whether the extra time costs you targets.','选近距。先完成动作再点击，同时看放慢后是否增加超时。') },
    { name:t('Sideways miss','侧偏'), x:138, y:16, far:false,
      read:t('You covered the distance along the arrow, but landed above the target. Speed alone cannot describe this miss.','沿箭头的距离已经足够，但首击落在靶心上方。只看速度解释不了这种偏差。'),
      next:t('Try the close drill. Follow the line to the target, then check whether the miss rotates with a fresh angle.','选近距。沿目标方向移动，再换新角度检查偏差方向是否也跟着旋转。') },
  ];
  return <main className="mx-auto max-w-6xl space-y-7 px-5 py-10 text-slate-200">
    <Link className="text-violet-300" href="/play/flicking">← {t('Flick trainer','甩枪训练')}</Link>
    <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl">{t('Why do my CS2 flicks overshoot?','CS2 甩枪为什么总是甩过头？')}</h1>
    <p className="max-w-3xl leading-7">{t('Compare your first click with the direction of the flick. In these examples you move right. The ring is the target and the amber dot is the first press. Reverse the direction and the near and far edges swap.',
      '对照甩枪方向看首击。以下三例都向右甩，圆圈是目标，黄点是首击。若向左甩，近端与远端也随之交换。')}</p>
    <div className="grid gap-4 md:grid-cols-3">
      {cases.map(c=><section key={c.name} className="flex flex-col gap-4 rounded-2xl border border-slate-700 bg-slate-900 p-5">
        <h2 className="text-xl font-bold text-white">{c.name}</h2>
        <svg viewBox="0 0 240 130" role="img" aria-label={c.read} className="w-full rounded-xl bg-slate-950">
          <circle cx="138" cy="65" r="30" stroke="#c4b5fd" strokeWidth="2" fill="#312e81"/>
          <path d="M18 65H218" stroke="#64748b" strokeDasharray="4 5"/>
          <path d="M18 65H138m-12 -8 12 8-12 8" stroke="#c4b5fd" strokeWidth="3" fill="none"/>
          <circle cx={c.x} cy={c.y} r="7" fill="#fbbf24"/>
        </svg>
        <p>{c.read}</p>
        <p className="text-sm text-slate-300">{c.next}</p>
        <Link className="mt-auto rounded-lg bg-violet-600 px-4 py-3 text-center font-semibold text-white hover:bg-violet-500"
          href={'/play/first-shot-accuracy?range='+(c.far?'far':'close')}>
          {c.far?t('Try wide flicks','练习远甩'):t('Try micro flicks','练习近距')} · 60 s →
        </Link>
      </section>)}
    </div>
    <section className="max-w-3xl space-y-3 leading-7">
      <h2 className="text-2xl font-bold text-white">{t('Check the next six angles','换六个角度检验')}</h2>
      <p>{t('On a desktop mouse, make at least 20 first presses in one round. Select a miss on your map and practice it six times. The next six targets change the angle while keeping distance, size and time limit fixed.',
        '使用桌面鼠标，在同一轮完成至少 20 次首击。选中偏差图里的一次失误，复练六次。接下来六靶只换角度，保持距离、大小和时限。')}</p>
      <p>{t('Suppose you hit 5/6 in practice and 2/6 on new angles with two timeouts. A faster median can be misleading because those timeouts had no click. Repeat with new angles before changing sensitivity.',
        '例如熟题命中 5/6，换角度后只中 2/6 且有两次超时。即使中位用时缩短也可能误导，因为超时没有点击用时。先换题再测，再决定是否调整灵敏度。')}</p>
      <p>{t('Slight misses within 10% of a radius outside the ring count as edge misses. A diagonal error may be mixed. One miss cannot diagnose a setting or predict match results.',
        '刚好打在圈外、距离边缘不超过半径 10% 的记为边缘失误，斜向偏差可能是混合型。单次失误无法诊断设置，也不能预测比赛表现。')}</p>
      <Link href="/play/first-shot-accuracy" className="inline-block text-violet-300 underline">{t('Open the free first shot test','打开免费首击测试')} →</Link>
      <Link href="/guides/read-flick-path" className="block text-cyan-300 underline">{t('Slow down the first press and correction','慢放首击和回拉过程')} →</Link>
    </section>
  <FieldNotes notes={notes}/>
    </main>;
}
