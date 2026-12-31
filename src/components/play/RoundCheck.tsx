'use client';

import {useState} from 'react';
import Link from 'next/link';
import {pairedChange,sampleGap} from '@/lib/round-check';

const box='mt-1 block w-full min-w-0 rounded-lg border border-slate-500 bg-gray-950 px-2 py-2 text-base text-white';
const secondary='rounded-lg border border-slate-500 px-3 py-2 hover:border-sky-300';
const primary='rounded-lg bg-sky-300 px-4 py-2 font-semibold text-slate-950';
const signed=(n:number)=>(n>0?'+':'')+n.toFixed(1);

export default function RoundCheck({zh,sample}:{zh:boolean;sample:boolean}){
  const t=(en:string,cn:string)=>zh?cn:en;
  const [values,write]=useState<string[]>(()=>sample?['','0','']:Array(6).fill(''));
  const [fixed,confirm]=useState([false,false,false]);
  const [finished,mark]=useState(true);
  const [checked,show]=useState(false);
  const gap=sampleGap(values[0],values[1],values[2]);
  const pair=pairedChange(values.slice(0,3),values.slice(3));
  const ready=fixed.every(Boolean);
  const match=pair&&!pair.durationMismatch&&ready;
  function fill(example:boolean){
    write(example?(sample?['26','7','13']:['15','20','30','18','25','30']):sample?['','0','']:Array(6).fill(''));
    confirm([false,false,false]);mark(true);show(false);
  }
  function input(i:number,text:string,scope=''){
    return <label className="min-w-0 text-sm text-slate-200" key={i}>{text}
      <input className={box} aria-label={scope+text} value={values[i]} inputMode="numeric" autoComplete="off"
        onChange={e=>{write(values.map((s,j)=>j===i?e.target.value:s));show(false)}}/>
    </label>;
  }
  const rowLabels=[t('Hits','命中'),t('Clicks','点击'),t('Seconds','秒数')];
  const checks=[t('Same drill, targets and scoring','项目、目标参数与计分一致'),
    t('Same mouse, DPI, sensitivity and input mode','鼠标、DPI、灵敏度和输入模式一致'),
    t('Same display and zoom, no interruptions.','显示与缩放相同，两轮均完整、未中断')];
  return <section className="my-3 sm:my-5 rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-6">
    <h2 className="text-lg sm:text-xl font-semibold">{sample?t('One round • First-shot map','单轮首击图计数'):t('Click drills only','热身前后对照 · 点击项目')}</h2>
    <p className="mt-1 text-sm leading-6 text-slate-300">{sample?
      t('Have a map count? Enter it in the first box and leave repeats at zero. Otherwise use eligible presses and subtract repeats.','已有偏差图计数就填第一栏，重复按下填零。也可用有效按下总数减掉同靶重复次数。'):
      t('Two full rounds. Skip tracking and averages.','输入同一项目的两次完整结果。持续跟枪和整套热身均分不适用。')}</p>
    <form className="mt-3 space-y-2 sm:space-y-4" onSubmit={e=>{e.preventDefault();show(true)}}>
      {sample?<><div className="grid gap-3 sm:grid-cols-3">
        {input(0,t('Map count or eligible presses','图中首击数或有效按下总数'))}
        {input(1,t('Repeat presses on the same targets','同一目标上额外按下的次数'))}
        {input(2,t('First hits only (optional)','首击命中数（可选）'))}
      </div>
      <label className="flex items-center gap-3"><input className="size-5" type="checkbox" checked={finished} onChange={()=>{mark(!finished);show(false)}}/>{t('Round has ended','本轮已经结束')}</label></>:
      <>
        {[t('Before','热身前'),t('After','热身后')].map((s,i)=><fieldset key={s}>
          <legend className="mb-1 font-bold text-sky-300">{s}</legend>
          <div className="grid grid-cols-3 gap-3">{rowLabels.map((label,j)=>input(3*i+j,label,s+' '))}</div>
        </fieldset>)}
        <div className="space-y-2">{checks.map((text,i)=><label key={text} className="flex items-start gap-3 text-sm leading-5">
          <input className="size-5 shrink-0" type="checkbox" checked={fixed[i]} onChange={()=>{confirm(fixed.map((v,j)=>i===j?!v:v));show(false)}}/>{text}
        </label>)}</div>
      </>}
      <div className="flex flex-wrap gap-2">
        <button className={primary} type="submit">{sample?t('Check count','计算缺口'):t('Compare','对照')}</button>
        <button className={secondary} type="button" onClick={()=>fill(true)}>{t('Example','算例')}</button>
        <button className={secondary} type="button" onClick={()=>fill(false)}>{t('Clear','清空')}</button>
      </div>
    </form>
    <div role="status" className="mt-3 space-y-2 text-sm leading-6 text-sky-100">
      {checked&&(sample?(gap?<div className="space-y-2">
        <p className="text-lg font-bold">{t('First presses','首击数')} {gap.first} · {t('Short of 20 by','距门槛还差')} {gap.missing}</p>
        <p>{gap.missing?(finished?t('Start fresh. Collect 20 in one new round. Counts do not carry over.','重开一轮，单轮重新收集 20 次，旧数量不累加。'):
          t('Try that many more distinct targets before this round ends.','在本轮结束前再尝试所缺数量的不同目标。')):
          t('Count reached. Check the actual map after finishing the round.','数量已达标，结束后以实际偏差图为准。')}</p>
        {gap.rate!==null&&<p>{t('First-hit rate','首击命中率')} {gap.rate}%</p>}
        {gap.hit!==null&&<p>{t('If the next first press hits','假设再首击一次，命中后')} {gap.hit}% · {t('If it misses','失误后')} {gap.miss}%</p>}
      </div>:t('Check whole counts (0–999999). Repeats need a first press. First hits cannot exceed first presses.','核对 0–999999 的整数。重复前须有首击，首击命中数不能超过首击数。')):
      !pair?t('Use whole numbers (0–999999), positive clicks and seconds. Hits cannot exceed clicks.','请输入 0–999999 的整数。点击和秒数必须为正，命中不能多于点击。'):
      pair.durationMismatch?t('Different durations. Repeat with the same timer.','时长不同，请使用同一倒计时复测。'):
      !match?t('Comparison paused. Verify the unchecked conditions or run a new pair.','暂不比较。请核对未勾选的条件，或重新完成一对测试。'):
      <div className="space-y-1 tabular-nums">
        <p>{t('Accuracy','命中率')} {pair.rates[0]}% → {pair.rates[1]}% · {signed(pair.accuracy)} {t('percentage points','个百分点')}</p>
        <p>{t('Hits per minute','每分钟命中')} {pair.paces[0]} → {pair.paces[1]} · {signed(pair.pace)}</p>
        <p>{pair.accuracy*pair.pace<0?t('Mixed result. Repeat at the original rhythm before changing settings.','两项变化方向相反。先按原节奏复测再决定是否调整设置。'):
          t('Repeat the same protocol on another day before drawing a conclusion.','另一天重复相同步骤，复核方向后再下结论。')}</p>
      </div>)}
    </div>
    <nav className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-sky-300 underline">
      {sample?<><Link href="/play/first-shot-accuracy">{t('First-shot test','首击测试')}</Link><Link href="/play/flicking">{t('Flick practice','甩枪练习')}</Link>
        <Link href="/guides/first-vs-final-hit">{t('Check recoveries','核对补中')}</Link>
        <Link href="/guides/retest-after-warmup">{t('Compare rounds','两轮对照')}</Link></>:
        <><Link href="/play/quick-warmup">{t('Quick warm-up','快速热身')}</Link><Link href="/play/warmup">{t('Full warm-up','完整热身')}</Link>
        <Link href="/guides/speed-accuracy-tradeoff">{t('Choose a pace','选择节奏')}</Link>
        <Link href="/guides/first-shot-sample-size">{t('Count first shots','计算首击样本')}</Link></>}
    </nav>
  </section>;
}
