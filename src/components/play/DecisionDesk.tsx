'use client';
import {useState} from 'react';
import Link from 'next/link';
import {outcomes,paceChoice} from '@/lib/decisions';

function percent(v:number|null) {
  return v===null?'—':(100*v).toFixed(2)+'%';
}

export default function DecisionDesk({zh,pace}:{zh:boolean;pace:boolean}) {
  const t=(en:string,cn:string)=>zh?cn:en;
  const labels=pace?[
    t('Seconds per round','每轮秒数'),t('Accuracy floor (%)','命中率底线 (%)'),
    t('A · hits','A · 命中'),t('A · clicks','A · 点击'),t('B · hits','B · 命中'),t('B · clicks','B · 点击')
  ]:[
    t('Targets attempted','点过的靶数'),t('First hits','首击即中的靶数'),
    t('Targets hit by the end','最终击中的总靶数'),t('All expired targets','全部超时靶数')
  ];
  const blank=labels.map(()=>'');
  const [fields,set]=useState(blank);
  const [same,check]=useState(false);
  const [sent,show]=useState(false);
  const result=outcomes(fields),pair=paceChoice(fields);
  const example=pace?['30','75','18','22','21','30']:['24','15','20','7'];
  const reset=(sample:boolean)=>{set(sample?example:blank);show(false);check(sample)};
  return <section className="mt-4 rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-6">
    <h2 className="text-xl font-bold">{pace?t('Pick a practice pace','选择练习节奏'):t('Rebuild one target log','还原一轮靶子记录')}</h2>
    <p className="mt-1 text-sm leading-6 text-slate-300">{pace?t('Set your minimum before you run. A and B must use the same timer. Count clicks only.','先定最低要求。两轮计时必须相同，只数实际点击。'):t('Use one round where a hit removes a target. Exclude unfinished targets from every box. Count each target once per box.','只用于击中即消失的模式。各栏都排除结尾未结算的靶，同一靶在一栏内只算一次。')}</p>
    <form className="mt-3" onSubmit={e=>{e.preventDefault();show(true)}}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {labels.map((label,i)=><label key={i} className={'min-w-0 text-sm font-semibold '+(pace&&i<2?'sm:col-span-2':'')}>
          {label}
          <input inputMode="numeric" autoComplete="off" value={fields[i]} onChange={e=>{show(false);set(fields.map((v,j)=>j===i?e.target.value:v))}}
            className="mt-1 block min-h-11 w-full rounded-md border border-slate-600 bg-slate-950 px-3 text-lg text-white focus:border-sky-300" />
        </label>)}
      </div>
      {pace&&<label className="mt-4 flex items-start gap-2 text-sm"><input type="checkbox" checked={same} className="mt-0.5 size-4 shrink-0" onChange={e=>{check(e.target.checked);show(false)}}/>{t('Same drill, timer, targets and setup. Only rhythm changed.','模式、计时、靶子条件与设置相同，只改节奏。')}</label>}
      <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
        <button className="min-h-11 rounded-lg bg-sky-300 px-4 text-slate-950">{t('Check','计算')}</button>
        <button type="button" className="min-h-11 rounded-lg bg-slate-700 px-3" onClick={()=>reset(true)}>{t('Load example','载入示例')}</button>
        <button type="button" className="min-h-11 px-3 underline" onClick={()=>reset(false)}>{t('Clear','清空')}</button>
      </div>
    </form>
    <div role="status" className="mt-3 space-y-2 text-sm leading-6 tabular-nums text-sky-100">
      {sent&&(pace? !pair?t('Enter whole numbers up to 999999. Use positive seconds and clicks, hits up to clicks, and a floor from 1 to 100.','请填不超过 999999 的非负整数。秒数和点击须为正，命中不超过点击，底线为 1 到 100。'):
      !same?t('Check the conditions before comparing. Repeat a mismatched pair.','先核对条件。两轮条件不同需重测。'):
      <>
        <p className="text-lg font-bold">{pair.winner==='reset'?t('Both below the floor. Slow down and retry.','均未达标，放慢后重测。'):pair.winner==='tie'?t('Tie. Alternate the order and retry.','平局，交换顺序再测。'):t('Retest pace ','优先复测节奏 ')+pair.winner}</p>
        {[pair.a,pair.b].map((row,i)=><p key={i}>{i?'B':'A'} · {percent(row.rate)} · {row.hpm.toFixed(1)} {t('hits/min','命中/分')} · {row.misses} {t('misses','空枪')} · {row.margin<0?t('short by ','还差 ')+(-row.margin):t('margin +','余量 +')+row.margin} {t('hits','次命中')}</p>)}
        <p>{t('Margin uses the same click count. Above the minimum, more hits win.','余量按原点击数计算。达到底线后比较命中总数。')}</p>
      </>:!result?t('Check whole counts from 0 to 999999. First hits ≤ final hits ≤ attempted ≤ final hits + expired. Include at least one closed target.','核对 0 到 999999 的整数。首击命中 ≤ 最终命中 ≤ 点过的靶 ≤ 最终命中加超时。至少一靶已结算。'):
      <>
        <p className="text-lg font-bold">{t('Recovered','补中')} {result.recovered} · {t('Expired after a miss','点过后超时')} {result.late} · {t('Untouched','未点超时')} {result.untouched}</p>
        <p>{t('Attempted targets · first → final','点过的靶 · 首击 → 最终')} {percent(result.initial)} → {percent(result.eventual)}</p>
        <p>{t('Recovery after a first miss','首击失误后的补中率')} {percent(result.recovery)} · {t('All closed targets','全部结算靶')} {result.total} · {t('cleared','完成率')} {percent(result.cleared)}</p>
        <p>{t('A dash means no eligible targets for that rate.','横线表示该项没有可用的分母。')}</p>
      </>)}
    </div>
    <nav className="mt-4 flex flex-wrap gap-4 text-sm text-sky-300 underline">
      {pace?<><Link href="/guides/warmup-duration">{t('Plan warm-up time','安排热身时间')}</Link><Link href="/play/quick-warmup">{t('Quick warm-up','快速热身')}</Link><Link href="/play/aim-assessment">{t('Aim assessment','瞄准检测')}</Link><Link href="/guides/first-vs-final-hit">{t('Check recoveries','核对补中')}</Link></>:
      <><Link href="/guides/micro-vs-wide-flicks">{t('Micro vs wide flicks','微调与远甩')}</Link><Link href="/play/first-shot-accuracy">{t('First-shot test','首击测试')}</Link><Link href="/play/flicking">{t('Flick practice','甩枪练习')}</Link><Link href="/guides/speed-accuracy-tradeoff">{t('Choose a pace','选择节奏')}</Link></>}
    </nav>
  </section>;
}
