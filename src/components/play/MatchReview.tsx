'use client';
import {useEffect,useRef,useState} from 'react';
import {useEntitlements} from '@/lib/entitlements/context';
import {useI18n} from '@/lib/i18n';
import {demoHeader} from '@/lib/demo-header';
import {matched,schedule,stats,type Match,type Play} from '@/lib/review-practice';

type Timeline={tick:number;name:string}[];
const input='block max-w-full rounded border border-slate-600 bg-slate-950 p-2';
const link='inline-block py-2 text-sky-200 underline';
const fmt=(nums:number[])=>nums.length?nums.join(', '):'—';
const coords=(p:Play)=>[...p.pos,...p.opponent].every(Number.isFinite)&&p.pos.length===3&&p.opponent.length===3;
const localDay=()=>{const d=new Date();return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
function fileUrl(s:string){return 'data:text/plain;charset=utf-8,'+encodeURIComponent(s)}
export default function MatchReview(){
 const zh=useI18n().locale==='zh', t=(en:string,cn:string)=>zh?cn:en;
 const {isPro}=useEntitlements();
 const [timeline,setTimeline]=useState<Timeline>([]);
 const [games,setGames]=useState<Match[]>([]),[selected,select]=useState(''),[player,pick]=useState('');
 const [team,side]=useState(2),[kind,filter]=useState('all'),[round,setRound]=useState(0);
 const [date,setDate]=useState(localDay),[busy,wait]=useState(false),[message,say]=useState('');
 const abort=useRef<(()=>void)|null>(null);
 const worker=useRef<Worker|null>(null),generation=useRef(0);
 useEffect(()=>()=>{generation.current++;abort.current?.();worker.current?.terminate()},[]);
 function cancel(){generation.current++;abort.current?.();worker.current?.terminate();worker.current=null;wait(false)}
 function open(g:Match){
   select(g.key);pick(g.players[0][0]);side(g.rows.find(r=>r.id===g.players[0][0])?.team??2);filter('all');setRound(0);
 }
 async function analyze(file:File){
   const id=++generation.current;
   const key=file.name+'-'+file.size+'-'+file.lastModified;
   setTimeline([]);const existing=games.find(g=>g.key===key);
   if(existing){open(existing);say(t('Already open.','本场已打开。'));return}
   say('');wait(true);
   try{
     if(file.size>384*1024*1024||!file.name.toLowerCase().endsWith('.dem'))throw Error();
     const header=demoHeader(new Uint8Array(await file.slice(0,262144).arrayBuffer()));
     if(id!==generation.current)return;
     const result=await new Promise<Pick<Match,'players'|'rows'>&{timeline:Timeline}>((resolve,reject)=>{
       const w=new Worker('/replay/review.js');worker.current=w;
       const timer=setTimeout(()=>{w.terminate();reject()},90000);
       abort.current=()=>{clearTimeout(timer);reject()};
       w.onerror=()=>{clearTimeout(timer);reject()};
       w.onmessage=({data})=>{clearTimeout(timer);if(data.error||(!data.players?.length&&!data.timeline?.length))reject();else resolve(data)};
       w.postMessage(file);
     });
     if(id!==generation.current)return;
     setTimeline(result.timeline);
     if(!result.players.length){
       say(t('Event times only. Player attribution is unavailable on this build. Any selected match below is separate.','该版本只读到事件时间，无法可靠归属玩家。下方已选对局与此时间线独立。'));return;
     }
     const g={key,...header,players:result.players,rows:result.rows};
     setGames(old=>isPro?[...old,g]:[g]);open(g);
     say(t('Read locally. Select your player and side.','已在本机解析。请选择对应玩家与阵营。'));
   }catch{if(id===generation.current)say(t('No readable events. Use an extracted .dem up to 384 MiB. For other builds, partial recordings or memory limits, mark a round manually below.','未读到可用事件。使用解压后不超过 384 MiB 的 .dem。版本不支持、录像不完整或内存不足时，可用下方手动标记。'))}
   finally{if(id===generation.current)cancel()}
 }
 const g=games.find(v=>v.key===selected);
 const rows=g?.rows.filter(p=>p.id===player&&p.team===team)??[];
 const view=rows.filter(r=>(!round||r.round===round)&&(kind==='all'||(kind==='opening'?r.opening:kind==='trade'?r.trade:r.kind===kind)));
 const cohort=g&&isPro?matched(games,g,player,team):[];
 const a=stats(rows),plan=schedule(cohort.flatMap(c=>c.rows),date);
 const lines=view.map(r=>[r.round,r.team,r.kind,r.weapon,r.opening?'opening':'',r.trade?'trade':'',fmt(r.pos),fmt(r.opponent),'demo_gototick '+r.tick].join(' | '));
 return <section className="min-w-0 space-y-4 rounded-2xl border border-sky-700 bg-slate-900 p-5">
 <h2 className="text-xl font-bold">{t('Find an opening duel','定位首个对枪回合')}</h2>
 <p>{t('Open your own CS2 recording in this tab. No upload. Extract first, maximum 384 MiB. Support varies by build. Close this tab to discard the review.','在本标签页解析自己的 CS2 录像，不会上传。请先解压，最大 384 MiB。支持情况因版本而异。关闭标签页即清除复盘数据。')}</p>
 <label className="block">{t('Scan round events','解析回合事件')}<input className="mt-2 block w-full text-sm file:mr-2 file:rounded file:bg-blue-600 file:p-3" type="file" accept=".dem" disabled={busy} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void analyze(f)}}/></label>
 <p role="status">{busy?t('Reading events…','正在读取事件…'):message}</p>
 {busy&&<button className={link} onClick={cancel}>{t('Cancel','取消')}</button>}
 {!!timeline.length&&<details className="rounded border border-slate-700 p-3">
 <summary className="cursor-pointer">{t('Last scan · all event times','最近解析 · 全场事件时间线')} ({timeline.length})</summary>
 <p>{t('This includes events outside competitive rounds and events without a player. The side filter below applies only to the player list.','包含正式回合之外及无法归属玩家的事件。下方阵营筛选只影响个人列表。')}</p>
 <ol className="max-h-56 overflow-auto">{timeline.map((e,i)=><li key={i} className="py-1">{e.name} · <code className="select-all">demo_gototick {e.tick}</code></li>)}</ol>
 <a className={link} download="timeline.txt" href={fileUrl(timeline.map(e=>e.name+' · demo_gototick '+e.tick).join('\n'))}>{t('Save timeline','导出时间线')}</a>
 <button className={link+' ml-4'} onClick={()=>setTimeline([])}>{t('Clear timeline','清除时间线')}</button>
 </details>}
 {g&&<>
 <div className="flex flex-wrap gap-3">
 <label>{t('Match','对局')}<select className={input} value={selected} onChange={e=>open(games.find(v=>v.key===e.target.value)!)}>{games.map((v,i)=><option key={v.key} value={v.key}>{i+1} · {v.map} · {v.build??'?'}</option>)}</select></label>
 <label>{t('Player','玩家')}<select className={input} value={player} onChange={e=>{pick(e.target.value);setRound(0);side(g.rows.find(r=>r.id===e.target.value)?.team??2)}}>{g.players.map(([id,name],i)=><option value={id} key={id}>{i+1} · {name}</option>)}</select></label>
 <label>{t('Side','阵营')}<select className={input} value={team} onChange={e=>{side(+e.target.value);setRound(0)}}><option value={2}>T</option><option value={3}>CT</option></select></label>
 <label>{t('Round','回合')}<select className={input} value={round} onChange={e=>setRound(+e.target.value)}><option value={0}>{t('All','全部')}</option>{[...new Set(rows.map(r=>r.round))].map(r=><option key={r}>{r}</option>)}</select></label>
 <label>{t('Show','筛选')}<select className={input} value={kind} onChange={e=>filter(e.target.value)}>{['all','opening','death','kill','trade','utility'].map((k,i)=><option key={k} value={k}>{zh?['全部','首杀与首死','死亡','击杀','可能的补枪','道具'][i]:k}</option>)}</select></label>
 </div>
 <p className="text-sky-200">{t('Selected side · opening losses / duels','本阵营 · 首死 / 首次对枪参与')} {a.loss}/{a.duels} · {t('deaths','死亡')} {a.deaths} · {t('utility events','道具事件')} {a.utility}</p>
 <p className="text-sm text-slate-300">{t('The first recorded enemy kill in each round defines the opener. A possible trade means the killer was eliminated by the opposing side within 320 ticks. Positions show player → opponent or utility destination at the event. Copy the tick command into your demo console.','每回合第一条敌对击杀用于定位首杀。击杀者在 320 Tick 内被敌方击杀，记为可能的补枪。坐标为事件时玩家 → 对手或道具落点。复制刻度指令到录像控制台定位。')}</p>
 <ol className="max-h-72 divide-y divide-slate-700 overflow-auto rounded-lg bg-slate-950 px-3">{view.map((r,i)=><li className="py-3" key={i}>
 <b>R{r.round} · {r.kind} · {r.weapon} {r.opening?' · '+t('opening','首杀事件'):''} {r.trade?' · '+t('trade','补枪'):''}</b>
 <p className="select-all font-mono text-emerald-300">demo_gototick {r.tick}</p>
 <small>{fmt(r.pos)} → {fmt(r.opponent)} {coords(r)&&' · Δ '+Math.round(Math.hypot(...r.pos.map((v,j)=>v-r.opponent[j])))+' units'}</small>
 </li>)}</ol>
 {!view.length?<p>{t('No matching events. Change side or filters.','未找到事件，请切换阵营或筛选条件。')}</p>:<a href={fileUrl(lines.join('\n'))} download="review.txt" className={link}>{t('Export filtered ticks','导出筛选片段')} ({view.length})</a>}
 <div className="flex flex-wrap gap-x-5">
 <a className={link} href={kind==='utility'?'/maps/utility':a.loss?'/play/first-shot-accuracy':'/play/aim-assessment#match'} target="_blank" rel="noopener">{t('Practice in a new tab','新标签页练习')}</a>
 <a className={link} href="/tools/sensitivity-finder#match" target="_blank" rel="noopener">{t('Check settings free','免费验证设置')}</a>
 <button className={link} onClick={()=>{setTimeline([]);const next=games.filter(v=>v!==g);setGames(next);if(next.length)open(next[0]);else select('');say('')}}>{t('Remove match','移除此局')}</button></div>
 {isPro?<div className="space-y-3 border-t border-slate-600 pt-4">
 <h3 className="font-bold">{t('Compare matches and plan seven days','跨局对比与七日排课')}</h3>
 <p>{t('Add another recording above. Use different matches. Only the same player, map, build and side count. Filters on the clip list do not change this plan.','上方继续选择不同场次。只对照同一玩家、地图、版本及阵营。片段筛选不影响整局排课。')}</p>
 {cohort.map(c=>{const m=stats(c.rows);return <p key={c.key}>#{games.findIndex(v=>v.key===c.key)+1} · {t('Opening losses','首死')} {m.loss}/{m.duels} · {t('Deaths within 320 ticks of a kill','击杀后 320 Tick 内死亡')} {m.quick}</p>})}
 {cohort.length>=2?<><label>{t('Start date','起始日期')}<input className={input} type="date" min="2000-01-01" max="9999-12-24" value={date} onChange={e=>setDate(e.target.value)}/></label>
 <p>{t('Opening losses prioritize first shots. Otherwise a quick death after a kill suggests switching drills. With neither signal use tracking as general practice. Compare the same drill on days two and seven.','有首死优先练首击，否则有击杀后快速死亡就练切靶。两者都没有时用跟枪做常规练习。第七天与第二天同题复测。')}</p>
 {plan.map(p=><a key={p.day} href={p.href} target="_blank" rel="noopener" className={link+' mr-4'}>{p.day} · {p.slug}</a>)}
 {!!plan.length&&<a download="practice-week.txt" className={link+' block'} href={fileUrl(plan.map(p=>p.day+' https://www.cs2practice.com'+p.href).join('\n'))}>{t('Save week','导出本周安排')}</a>}</>:<p>{t('Select two matching recordings with known builds and an event on this side in each.','需两场已知版本的可比录像，当前阵营每场至少一条事件。')}</p>}
 </div>:<p>{t('One recording at a time. Export before replacing it.','一次查看一场，替换前请导出。')}</p>}
 </>}
 </section>
}
