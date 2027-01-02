'use client';

import Link from 'next/link';
import {useState} from 'react';
import {choices,names,readiness,recovery,type Status} from '@/lib/warmup-review';

const field='mt-2 block w-full rounded-lg border border-slate-600 bg-gray-950 px-3 py-3 text-white';
const primary='inline-block rounded-lg bg-sky-300 px-4 py-3 font-semibold text-gray-950 hover:bg-sky-200';
const secondary='inline-block py-3 text-sky-200 underline underline-offset-4';
const box='rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6';
const label=['Gridshot','Tracking','Flicking'];
type Props={zh:boolean};

export function Readiness({zh}:Props) {
  const t=(en:string,cn:string)=>zh?cn:en;
  const [log,setLog]=useState(''),[today,setToday]=useState(''),[mode,setMode]=useState(0);
  const [same,setSame]=useState(false),[pace,setPace]=useState('unknown');
  const [example,setExample]=useState(false);
  const result=readiness(log,today);
  const guided=example?t('Example','示例')+' · ':'';
  const slower=pace==='slow';
  return <section className={box} data-tool="readiness" onChange={()=>setExample(false)}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-bold">{t('One drill, one reference','选择一个项目建立参照')}</h2>
      <button className={secondary} onClick={()=>{setMode(0);setLog('78, 82, 80, 81, 79');setToday('75');setSame(true);setPace('same');setExample(true)}}>{t('Try an example','填入示例')}</button>
    </div>
    <div className="my-3 grid gap-4 sm:grid-cols-[1fr_2fr_1fr]">
      <label>{t('Drill','项目')}<select value={mode} className={field} onChange={e=>{setMode(+e.target.value);setSame(false);setLog('');setToday('');setPace('unknown')}}>{label.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>
      <label>{t('Previous scores (%) · 3 to 7','过去三至七次百分比')}<input value={log} className={field} placeholder="78, 82, 80" onChange={e=>setLog(e.target.value)} /></label>
      <label>{t('Today (%)','今天的百分比')}<input inputMode="decimal" className={field} value={today} onChange={e=>setToday(e.target.value)}/></label>
    </div>
    <p className="text-sm leading-6 text-slate-300">{mode===1?t('Use the same tracking percentage each time. Keep target speed and pattern fixed.','每次填写同一跟枪百分比。固定移动速度与轨迹。'):t('Use the accuracy shown after each run. Separate values with commas or spaces.','使用每轮结束时显示的命中率。用逗号或空格分隔。')}</p>
    <label className="my-4 block">{t('Today’s pace or target speed','今天的节奏或靶速')}
      <select className={field} value={pace} onChange={e=>setPace(e.target.value)}>
        <option value="unknown">{t('Unknown or different','不确定或不同')}</option>
        <option value="same">{t('Comparable','可比')}</option>
        <option value="slow">{t('Slower today','今天更慢')}</option>
      </select>
    </label>
    <label className="flex items-start gap-3 py-2"><input className="mt-1 size-5 shrink-0" type="checkbox" checked={same} onChange={e=>setSame(e.target.checked)}/>
      {t('Same setup, drill length and difficulty. All rounds finished cleanly.','设置、时长、难度相同，各轮都正常完成。')}</label>
    <div role="status" className="mt-4 space-y-2 rounded-xl bg-sky-950 p-4 leading-7">
      {'error' in result ? result.error==='count'?t('Enter three to seven past percentages, then today’s value.','先填三至七个历史百分比，再填今天的数值。'):t('Use 0 through 100 with at most one decimal place. Omit the percent sign.','填写 0 到 100 之间的数字，最多一位小数，不加百分号。'):
        !same?t('Check the conditions first. Exclude interrupted or mismatched runs before comparing.','先确认条件。剔除中断或条件不同的记录再比较。'):
        <>
          <strong className="block text-lg">{guided}{label[mode]} · {t('Median','中位数')} {result.median}% · {result.delta>0?'+':''}{result.delta} {t('points','个百分点')}</strong>
          <p>{t('Past range','历史范围')} {result.low}% – {result.high}% · {result.size} {t('runs','轮')}</p>
          <p>{pace!=='same'?slower?t('Slower today. Repeat at your usual speed before drawing a conclusion.','今天更慢。先按平常的速度重测，再作判断。'):t('Check pace before acting on this difference.','节奏尚未确认，先核实再判断。'):
              result.band==='below'?t('Below your recent range. Repeat this drill once before changing settings.','低于近期范围。先按原设置单独复练一次。'):
              result.band==='above'?t('Above your recent range. Confirm on fresh targets another day.','高于近期范围。改天换一组目标再验证。'):
              t('Inside your recent range. Keep the setup and move on.','处于近期范围。保留设置，进入下一步。')}</p>
        </>}
    </div>
    <div className="mt-4 flex flex-wrap gap-x-5">
      <Link className={primary} href={'/play/'+names[mode]}>{t('Practice','复练')} {label[mode]} →</Link>
      <button className={secondary} onClick={()=>{setExample(false);setLog('');setToday('');setPace('unknown');setSame(false)}}>{t('Clear scores','清除记录')}</button>
    </div>
  </section>;
}

const blank:Status[]=['todo','todo','todo'];
export function Recovery({zh}:Props){
  const t=(en:string,cn:string)=>zh?cn:en;
  const [states,setStates]=useState(blank);
  const [quick,setQuick]=useState(true),[open,setOpen]=useState(false);
  const [message,setMessage]=useState('');
  const plan=recovery(quick,states,open);
  const labels={keep:t('Clean finish','正常完成'),paused:t('Paused mid-drill','中途暂停'),discard:t('Incomplete or lost','未完成或丢失'),lag:t('Timing felt uneven','掉帧或节奏异常'),todo:t('Not started','还未开始')};
  const route=quick?'/play/quick-warmup':'/play/warmup';
  function restore(){
    try{
      const record=JSON.parse(sessionStorage.getItem('cs2:recovery-v1')||'null');
      if(typeof record?.quick!=='boolean'||!Array.isArray(record.states)||!recovery(record.quick,record.states,false))throw Error();
      setQuick(record.quick);setStates(record.states);setOpen(false);
      setMessage(t('Checklist restored. Confirm whether the original tab still shows Resume.','清单已恢复，请再次确认原标签页是否仍可继续。'));
    }catch{setMessage(t('No usable checklist in this tab. Fill in the rows again.','此标签页没有可用清单，请重新填写。'))}
  }
  return <section className={box} data-tool="recovery" onChange={()=>setMessage('')}>
    <h2 className="text-xl font-bold">{t('Rebuild your practice checklist','重建练习清单')}</h2>
    <label className="mt-4 block">{t('Original routine','原热身方案')}<select value={quick?'quick':'full'} className={field} onChange={e=>{setQuick(e.target.value==='quick');setStates(blank);setOpen(false)}}>
      <option value="quick">{t('Quick · 90 seconds','快速 · 90 秒')}</option>
      <option value="full">{t('Full · 5 minutes','完整 · 5 分钟')}</option>
    </select></label>
    <div className="my-4 grid gap-3 sm:grid-cols-3">{states.map((v,i)=><label key={label[i]}>{i+1}. {label[i]} · {quick?30:[120,120,60][i]}s
      <select className={field} value={v} onChange={e=>setStates(states.map((s,j)=>j===i?e.target.value as Status:s))}>
        {choices.map(k=><option key={k} value={k}>{labels[k]}</option>)}
      </select></label>)}</div>
    <label className="flex items-start gap-3"><input className="mt-1 size-5 shrink-0" type="checkbox" checked={open} onChange={e=>setOpen(e.target.checked)}/>
      {t('The paused drill still has a Resume control in its original tab.','原标签页仍然显示暂停项目的继续按钮。')}</label>
    <div role="status" className="mt-4 rounded-xl bg-teal-950 p-4 leading-7">
      {!plan?t('Only one drill can be paused. Mark lost attempts as incomplete.','同一时间只能暂停一段。丢失的尝试请标记为未完成。'):<>
        <strong>{t('Keep','保留')} {plan.kept}/3 · {t('Time to reserve','建议预留')} {plan.budget}s</strong>
        <ol>{plan.tasks.map(row=><li key={row.name} className="my-2">
          {row.action==='resume'?t('Return to your original tab and resume','回原标签页点继续'):
           row.action==='start'?t('Start','开始'):t('Repeat from the beginning','从头重做本段')} · {label[names.indexOf(row.name)]} · {row.seconds}s
          {row.action!=='resume'&&<Link target="_blank" rel="noopener" className="ml-2 text-sky-200 underline" href={'/play/'+row.name}>{t('Open separate drill','打开独立专项')}</Link>}
        </li>)}</ol>
        {!plan.tasks.length&&<p>{t('All three are marked clean. No replacement needed.','三段均已标记为正常，无需补练。')}</p>}
        <p className="text-sm text-teal-100">{t('Full block lengths, excluding breaks. Separate drills never write back to a routine.','按完整段长预留，不含休息。独立专项不会计入原热身。')}</p>
      </>}
    </div>
    <div className="mt-4 flex flex-wrap items-center gap-x-5">
      <button className={primary} disabled={!plan} onClick={()=>{
        try{sessionStorage.setItem('cs2:recovery-v1',JSON.stringify({states,quick}));setMessage(t('Checklist saved in this tab. No game state saved.','清单已保存在当前标签页，不包含游戏进度。'))}
        catch{setMessage(t('Storage blocked. Keep this tab open.','存储不可用，请保留本页。'))}
      }}>{t('Save checklist','保存清单')}</button>
      <button className={secondary} onClick={restore}>{t('Restore checklist','恢复清单')}</button>
      <button className={secondary} onClick={()=>{setStates(blank);setOpen(false);try{sessionStorage.removeItem('cs2:recovery-v1');setMessage(t('Checklist cleared.','清单已清除。'))}catch{setMessage(t('Form reset. Browser storage unavailable.','表单已重置，存储不可用。'))}}}>{t('Clear','清除')}</button>
      <Link className={secondary} href={route} target="_blank" rel="noopener">{t('Restart whole routine','重开整套热身')}</Link>
    </div>
    <p aria-live="polite" className="text-sm text-teal-200">{message}</p>
  </section>;
}
