'use client';

import Link from 'next/link';
import {useEffect,useState} from 'react';
import {trackEvent} from '@/lib/analytics';
import {focuses,fromLog,makePlan,readPlanHash,split,type Focus,type Totals} from '@/lib/practice-window';

const box='rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6';
const field='mt-2 block w-full min-w-0 rounded-lg border border-slate-600 bg-slate-950 p-3 text-white';
const action='rounded-lg bg-sky-300 px-4 py-3 font-bold text-slate-950 hover:bg-sky-200';
const link='inline-block py-2 font-semibold text-sky-200 underline underline-offset-4';
const count=(v:string)=>/^\d{1,4}$/.test(v)?Number(v):NaN;
const rate=({hits,n}:Totals)=>n?(100*hits/n).toFixed(1)+'%':'—';
const time=(n:number)=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
function record(name:string,kind:string,reason:string){
 trackEvent(name,{kind,reason,flow_version:1});
}
export function CompareAngles({zh}:{zh:boolean}){
 const t=(a:string,b:string)=>zh?b:a;
 const [logMode,change]=useState(false),[log,edit]=useState('');
 const [fields,set]=useState(['','','','']);
 const [show,reveal]=useState(false);
 const parsed=logMode?fromLog(log):null;
 const data=parsed?parsed.result:split({hits:count(fields[0]),n:count(fields[1])},{hits:count(fields[2]),n:count(fields[3])});
 const label=[t('Micro hits','微调命中'),t('Micro attempts','微调尝试'),t('Wide hits','远甩命中'),t('Wide attempts','远甩尝试')];
 function example(){
   set(['16','20','11','20']);edit('6,8,1\n10.01,0\n8,1\n-9,12,1');reveal(false);
 }
 return <section className={box} data-clarity-mask="true">
  <h2 className="text-lg font-bold">{t('One run · first attempts only','只统计同一轮的首次尝试')}</h2>
  <p className="mt-2 text-sm text-slate-300">{t('Micro ≤ 10° · Wide > 10°. Read hits and attempts from the first-shot map. Exclude second clicks and targets you never clicked.','微调 ≤ 10°，远甩 > 10°。从首击偏差图读取两组的命中和尝试，不计补枪和未点击目标。')}</p>
  <div className="my-4 flex flex-wrap gap-2">{[t('Use counts','按总数'),t('Paste attempts','逐条粘贴')].map((v,i)=><button type="button" aria-pressed={logMode===!!i} key={v} className="rounded-lg border border-slate-600 px-4 py-2 aria-pressed:border-sky-300 aria-pressed:text-sky-200" onClick={()=>{change(!!i);reveal(false)}}>{v}</button>)}</div>
  <form noValidate onSubmit={e=>{e.preventDefault();reveal(true);if(data)record('tool_test_complete','angle_split',logMode?'rows':'counts')}}>
  {logMode?<label className="block">{t('One line per attempt. Enter distance,hit or yaw change,pitch change,hit in degrees. Hit = 1, miss = 0. Up to 500 lines and 16,000 characters.','每行一次，填写距离,命中，或水平变化,垂直变化,命中。单位为度，命中填 1，落空填 0。最多 500 行、16000 字符。')}
    <textarea className={field+' font-mono'} rows={4} placeholder={'6,8,1\n10.01,0'} value={log} onChange={e=>{edit(e.target.value);reveal(false)}}/>
  </label>:<div className="grid grid-cols-2 gap-3 md:grid-cols-4">{label.map((name,i)=><label className="min-w-0 text-sm" key={name}>{name}<input type="text" inputMode="numeric" className={field} value={fields[i]} onChange={e=>{set(fields.map((v,j)=>i===j?e.target.value:v));reveal(false)}}/></label>)}</div>}
  <div className="mt-4 flex flex-wrap items-center gap-4"><button className={action}>{t('Compare distances','对照两组')}</button><button type="button" className={link} onClick={example}>{t('Fill example','填入示例')}</button><button type="button" className={link} onClick={()=>{edit('');set(['','','','']);reveal(false)}}>{t('Clear','清空')}</button></div>
  </form>
  {show&&!data&&<p role="alert" className="mt-4 text-amber-200">{parsed?(parsed.line?t('Check line ','检查第 ')+parsed.line+' · ':'')+t('Use 1–500 rows within 16,000 characters, positive distance up to 360° and a final 0 or 1.','请输入 1 至 500 条，不超过 16000 字符，距离大于零且不超过 360°，末列为 0 或 1。'):t('Enter all four whole numbers from 0 to 9999. Hits cannot exceed attempts. Include at least one attempt.','四项都填 0 至 9999 的整数，命中不能超过尝试，总尝试至少一次。')}</p>}
  {show&&data&&<div role="status" className="mt-4 space-y-2 rounded-xl bg-slate-950 p-4">
   <div className="grid gap-3 sm:grid-cols-3">{[data.micro,data.wide,data.total].map((v,i)=><div key={i}>{[t('Micro','微调'),t('Wide','远甩'),t('Combined','合计')][i]} · {v.hits}/{v.n}<strong className="block text-2xl text-sky-200">{rate(v)}</strong></div>)}</div>
   <p>{t('Micro minus wide · percentage points','微调减远甩 · 百分点')} {data.gap===null?'—':data.gap.toFixed(2)}</p>
   <p>{!data.ready?t('Collect at least 20 attempts in each group before choosing a focus. A dash means no attempts.','每组至少积累 20 次尝试再选重点。横线表示该组无尝试。'):!data.focus?t('Equal rates. Repeat both at the same pace.','两组相同，保持节奏复测。'):data.focus==='wide'?t('Wide is lower. Check the first stop on long movements.','远甩较低，检查长距离第一次停点。'):t('Micro is lower. Check the last small correction.','微调较低，检查最后的小幅修正。')}</p>
   {data.focus&&<Link className={link} onClick={()=>record('tool_training_cta_click','angle_split',data.focus!)} href={'/play/aim-assessment#drill-v1-'+data.focus}>{data.focus==='micro'?t('Open 30s micro drill','打开 30 秒微调专项'):t('Open 30s wide drill','打开 30 秒远甩专项')} →</Link>}
  </div>}
  <nav className="mt-4 flex flex-wrap gap-x-5 text-sm"><Link className={link} href="/play/first-shot-accuracy">{t('First-shot test','首击测试')}</Link><Link className={link} href="/play/flicking">{t('Practice flicks','甩枪练习')}</Link><Link className={link} href="/guides/first-vs-final-hit">{t('Check recoveries','核对补中')}</Link><Link className={link} href="/guides/warmup-duration">{t('Budget time','安排热身')}</Link></nav>
 </section>;
}

export function Budget({zh}:{zh:boolean}){
 const t=(a:string,b:string)=>zh?b:a;
 const [seconds,setSeconds]=useState('180'),[reserve,setReserve]=useState('30'),[focus,setFocus]=useState<Focus>('precision');
 const [copied,say]=useState(''),[loaded,load]=useState('');
 const [done,mark]=useState<number[]>([]);
 const names:Record<string,string>={full:t('Five-minute routine','五分钟热身'),quick:t('Quick warm-up','快速热身'),assessment:t('Six checks','六项检测'),precision:t('First click','首击'),tracking:t('Time on target','在靶时间'),switch:t('Target switching','切靶'),wide:t('Wide flicks','远甩'),micro:t('Small corrections','微调')};
 const plan=makePlan(count(seconds),count(reserve),focus);
 const hash='#plan-1-'+Number(seconds)+'-'+Number(reserve)+'-'+focus;
 const share='https://www.cs2practice.com/guides/warmup-duration'+hash;
 function reset(){say('');mark([]);load('');if(location.hash)history.replaceState(null,'',location.pathname+location.search)}
 useEffect(()=>{
  function read(){
   const p=readPlanHash(location.hash);
   if(p){setSeconds(p.seconds);setReserve(p.reserve);setFocus(p.focus);mark([]);say('');load(zh?'已载入计划，请重新确认剩余时间。':'Plan loaded. Recheck the time you have left.')}
   else if(location.hash.startsWith('#plan-'))load(zh?'计划链接无效，请核对下面的时间。':'Invalid plan link. Review the times below.');
  }
  const id=setTimeout(read,0);window.addEventListener('hashchange',read);
  return ()=>{clearTimeout(id);window.removeEventListener('hashchange',read)};
 },[zh]);
 return <section className={box}>
 <h2 className="text-lg font-bold">{t('Build a timed checklist','按秒安排训练清单')}</h2>
 <div className="my-3 flex flex-wrap gap-2">{[90,180,360,600].map(n=><button key={n} className="rounded-lg border border-slate-600 px-3 py-2 aria-pressed:border-sky-300" aria-pressed={+seconds===n} onClick={()=>{reset();setSeconds(String(n))}}>{time(n)}</button>)}</div>
 <div className="grid gap-3 sm:grid-cols-3">
 <label>{t('Seconds available','剩余秒数')}<input className={field} inputMode="numeric" value={seconds} onChange={e=>{reset();setSeconds(e.target.value)}}/></label>
 <label>{t('Setup and join buffer','准备与进服预留秒数')}<input className={field} inputMode="numeric" value={reserve} onChange={e=>{reset();setReserve(e.target.value)}}/></label>
 <label>{t('Extra drill','加练方向')}<select value={focus} onChange={e=>{reset();setFocus(e.target.value as Focus)}} className={field}>{focuses.map(k=><option key={k} value={k}>{names[k]}</option>)}</select></label>
 </div>
 <p className="mt-3 text-sm text-slate-300">{t('Allow 15 seconds between separate tasks. Include loading, setup, internal breaks and joining in your own buffer. Active time is an estimate.','独立任务之间预留 15 秒。请在准备时间内另计加载、设置、内部分段休息和进服。净练习时长为估算。')}</p>
 {loaded&&<p role="status" className="mt-2 text-sky-200">{loaded}</p>}
 {!plan?<p role="alert" className="mt-3 text-amber-200">{t('Use 1–3600 whole seconds. Buffer must be zero or more and fit the available time.','剩余时间填 1 至 3600 的整数。预留秒数不能为负或超过剩余时间。')}</p>:<>
 <div className="mt-4 space-y-2 rounded-xl bg-slate-950 p-4" aria-live="polite">
 <p className="text-lg font-bold text-sky-200">{t('Active','净训练')} {time(plan.active)} · {t('Switching','切换')} {time(plan.switches)}</p>
 <p>{t('Buffer','预留')} {time(plan.reserve)} · {t('Spare','剩余')} {time(plan.left)} · {t('Total','合计')} {time(plan.total)}</p>
 {!plan.steps.length&&<p>{t('Under 30 usable seconds. Keep your buffer and skip the drill.','可用时间少于 30 秒。保留进服时间，本次跳过训练。')}</p>}
 </div>
 <ol className="mt-2 divide-y divide-slate-700">{plan.steps.map((row,i)=><li key={i} className="flex flex-wrap items-center gap-x-4 py-2">
   <label className="flex min-h-11 items-center gap-3"><input className="size-5" type="checkbox" checked={done.includes(i)} onChange={e=>mark(e.target.checked?[...done,i]:done.filter(j=>j!==i))}/>{i+1}. {names[row.slug]} · {time(row.seconds)}</label>
   <a href={row.link} target="_blank" rel="noopener" className={link} onClick={()=>record('tool_training_cta_click','warmup_budget',row.slug)}>{t('Open in new tab','新标签页打开')} ↗</a>
 </li>)}</ol>
 {plan.steps.length>0&&<div className="mt-2 space-y-2">
 <p>{t('Checked here','手动勾选')} {done.length}/{plan.steps.length} · {t('Desktop mouse recommended. For a 30s drill choose Play shared drill on the next page.','建议使用桌面鼠标。30 秒专项在下一页选择挑战同题。')}</p>
 <button className={action} onClick={async()=>{try{await navigator.clipboard.writeText(share);record('tool_result_copy','warmup_budget',focus);say(t('Link copied.','已复制链接。'))}catch{say(t('Copy the link below manually.','请手动复制下方链接。'))}}}>{t('Copy plan for desktop','复制计划到电脑')}</button>
 <p role="status">{copied}</p>
 <input aria-label={t('Plan link','计划链接')} className={field+' text-sm'} value={share} readOnly onFocus={e=>e.target.select()}/>
 </div>}
 </>}
 <nav className="mt-4 flex flex-wrap gap-x-4 text-sm"><Link className={link} href="/play/quick-warmup">{t('90-second routine','九十秒热身')}</Link><Link className={link} href="/play/warmup">{t('Five-minute routine','五分钟热身')}</Link><Link className={link} href="/guides/speed-accuracy-tradeoff">{t('Check pace','检查节奏')}</Link><Link className={link} href="/guides/micro-vs-wide-flicks">{t('Compare distances','比较距离')}</Link></nav>
 </section>
}
