'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {useI18n} from '@/lib/i18n';
import {demoHeader} from '@/lib/demo-header';
import {trackEvent} from '@/lib/analytics';

const button='rounded-lg bg-blue-600 px-4 py-3 font-semibold hover:bg-blue-500 disabled:opacity-40';
const input='max-w-full min-w-0 rounded-lg border border-slate-600 bg-slate-950 p-3';
const block='space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-5 text-white [overflow-wrap:anywhere]';
const action='font-semibold text-sky-300 underline underline-offset-4 disabled:opacity-40';
const download=(lines:string[])=>'data:text/plain;charset=utf-8,'+encodeURIComponent(lines.join('\n'));
function useWords(){
 const {locale}=useI18n();
 return (en:string,zh:string)=>locale==='zh'?zh:en;
}
const resource={
 'Opening duel':['/play/first-shot-accuracy','首枪对决'],'Moving shot':['/play/counter-strafe','移动开火'],
 'Spray control':['/play/spray-control','压枪控制'],'Lost target':['/play/tracking','跟丢目标'],'Utility':['/maps/utility','道具']
};
type Issue=keyof typeof resource;
type Marker={source:string;round:number;tick:number;issue:Issue};
function markerText(m:Marker){
 return [m.source,'Round '+m.round,'demo_gototick '+m.tick,m.issue,resource[m.issue][0]].join(' · ');
}

export function MatchNotes(){
 const t=useWords();
 const [source,setSource]=useState('Manual');
 const [loading,setLoading]=useState(false);
 const [issue,setIssue]=useState<Issue>('Opening duel');
 const [round,setRound]=useState('1'),[tick,setTick]=useState(''),[items,setItems]=useState<Marker[]>([]);
 const generation=useRef(0);
 const marker={source,round:Number(round),tick:Number(tick),issue};
 const duplicate=items.some(m=>markerText(m)===markerText(marker));
 const valid=/^\d+$/.test(round)&&+round>0&&+round<=999&&/^\d+$/.test(tick)&&+tick<=2147483647;
 return <section className={block}>
 <label className="block">{t('Optional local .dem header','可选，读取本地 .dem 文件头')}<input className="mt-2 block w-full text-sm file:mr-3 file:rounded-lg file:bg-blue-600 file:p-3" type="file" accept=".dem" onChange={async e=>{
   const f=e.target.files?.[0];if(!f)return;
   const id=++generation.current;
   e.target.value='';
   setLoading(true);setRound('1');setTick('');
   try{
     const data=new Uint8Array(await f.slice(0,256*1024).arrayBuffer());
     if(id!==generation.current)return;
     const {map,build}=demoHeader(data);
     setSource('Demo '+id+' · Recorded map: '+map+' · Build: '+(build??'unknown'));
   }catch(err){
     if(id===generation.current)setSource('Demo '+id+' · Manual · '+(err instanceof Error?err.message:'Unable to read demo.'));
   }finally{if(id===generation.current)setLoading(false)}
 }}/></label>
 <p className="text-sky-300" role="status">{loading?t('Checking header…','正在检查文件头…'):source}</p>
 <p className="text-sm text-slate-300">{t('Read locally. Each file selection starts a new group. Earlier markers keep their original group. Export before leaving.','只在本地读取。每次选文件都会新建一组，已有标记保留原分组。离开前请导出。')}</p>
 <h2 className="text-xl font-bold">{t('Mark an incident manually','手动标记片段')}</h2>
 <div className="flex flex-wrap items-end gap-3">
 <label>{t('Round','回合')} <input className={input+' w-24'} type="number" min={1} max={999} value={round} onChange={e=>setRound(e.target.value)}/></label>
 <label>Tick <input className={input+' w-32'} type="number" min={0} max={2147483647} value={tick} onChange={e=>setTick(e.target.value)}/></label>
 <select className={input} aria-label={t('Problem','问题')} value={issue} onChange={e=>setIssue(e.target.value as Issue)}>{(Object.keys(resource) as Issue[]).map(s=><option key={s} value={s}>{t(s,resource[s][1])}</option>)}</select>
 <button className={button} disabled={!valid||loading||duplicate} onClick={()=>{
   setItems(old=>[...old,marker]);trackEvent('review_note_added',{source:'manual'});
 }}>{t('Save marker','保存标记')}</button>
 </div>
 <p className="text-sm text-amber-200" aria-live="polite">{duplicate&&valid?t('Already saved in this group.','本组已有相同标记。'):!valid?t('Use whole numbers. Round 1–999, tick 0–2147483647.','请输入整数，回合 1–999，Tick 0–2147483647。'):''}</p>
 {items.map(m=><div key={markerText(m)} className="rounded-lg bg-slate-950 p-3">
 <p>{markerText(m)}</p><button className={action+' mt-2'} onClick={()=>setItems(old=>old.filter(x=>x!==m))}>{t('Remove marker','删除这条标记')}</button></div>)}
 {items.length>0&&<div className="flex flex-wrap gap-4"><a className={action} download="rounds.txt" href={download(items.map(markerText))}>{t('Export notes','导出记录')}</a><button onClick={()=>{if(window.confirm(t('Clear markers in all groups?','清空所有分组中的标记？')))setItems([])}}>{t('Clear markers','清空标记')}</button></div>}
 <Link href={resource[issue][0]} className={action+' block'}>{t('Practice','去练习')} · {t(issue,resource[issue][1])} →</Link>
 </section>
}

type SetLog={label:string;results:boolean[]};
export function UtilityBook({locations}:{locations:{name:string;points:string[]}[]}){
 const t=useWords();
 const [map,setMap]=useState(0),[pos,setPos]=useState(0),[type,setType]=useState('Smoke'),[side,setSide]=useState('T');
 const [origin,setOrigin]=useState(''),[method,setMethod]=useState('Standing'),[version,setVersion]=useState('');
 const [sets,setSets]=useState<Record<string,SetLog>>({});
 const fields=[locations[map].name,side,locations[map].points[pos],type,method,origin.trim(),version.trim()];
 const key=JSON.stringify(fields),label=fields.slice(0,5).join(' · ')+(fields[5]?' · From '+fields[5]:'')+(fields[6]?' · Build '+fields[6]:'');
 const records=sets[key]?.results??[];
 const update=(results:boolean[])=>setSets(old=>({...old,[key]:{label,results}}));
 const logs=Object.values(sets).filter(s=>s.results.length);
 const ask:Record<string,string>={
 Smoke:t('Check the gap from both sides.','从两侧检查是否留缝。'),
 Flash:t('Have a partner check the intended angle and friendly exposure.','让同伴检查目标角度和队友受到的影响。'),
 Molotov:t('Check whether the intended corner was covered.','确认目标角落是否被覆盖。'),
 HE:t('Use a stationary practice target at a fixed distance.','用固定距离的静止目标进行对照。')
 };
 return <section className={block}>
 <div className="flex flex-wrap gap-3">
 <select aria-label="Map" className={input} value={map} onChange={e=>{setMap(+e.target.value);setPos(0);setOrigin('')}}>{locations.map((m,i)=><option key={m.name} value={i}>{m.name}</option>)}</select>
 <select aria-label="Side" className={input} value={side} onChange={e=>setSide(e.target.value)}><option>T</option><option>CT</option></select>
 <select aria-label="Destination" className={input} value={pos} onChange={e=>setPos(+e.target.value)}>{locations[map].points.map((p,i)=><option key={p} value={i}>{p}</option>)}</select>
 <select aria-label="Utility" className={input} value={type} onChange={e=>setType(e.target.value)}>{Object.keys(ask).map(x=><option key={x}>{x}</option>)}</select>
 <select aria-label="Release" className={input} value={method} onChange={e=>setMethod(e.target.value)}>{['Standing','Crouched','Running','Jump'].map(x=><option key={x}>{x}</option>)}</select>
 </div>
 <div className="grid gap-3 sm:grid-cols-2">
 <label>{t('Starting spot (optional)','起点（选填）')}<input maxLength={64} className={input+' mt-1 block w-full'} value={origin} onChange={e=>setOrigin(e.target.value)}/></label>
 <label>{t('Game build (optional)','游戏版本（选填）')}<input maxLength={32} className={input+' mt-1 block w-full'} value={version} onChange={e=>setVersion(e.target.value)}/></label>
 </div>
 <h2 className="text-lg font-bold">{label}</h2>
 <p>{t('Keep the same spot and release for five tries.','固定起点和投法，连续记录五次。')} {ask[type]}</p>
 <p role="status" className="text-xl text-sky-300">{records.filter(Boolean).length}{t(' successful',' 次成功')} · {records.length}/5 {t('throws','次投掷')}</p>
 <div className="flex gap-2" aria-label="Attempts">{[0,1,2,3,4].map(i=><span key={i} className={'grid size-9 place-items-center rounded-full '+(records[i]===undefined?'bg-slate-800':records[i]?'bg-emerald-800':'bg-rose-900')}>{records[i]===undefined?i+1:records[i]?'✓':'×'}</span>)}</div>
 {records.length<5?<div className="flex flex-wrap gap-4">{[true,false].map(ok=><button key={String(ok)} className={button} onClick={()=>{update([...records,ok]);if(records.length===4)trackEvent('utility_set_done')}}>{ok?t('Hit','成功'):t('Miss','失败')}</button>)}</div>:<p>{records.every(Boolean)?t('Try another starting spot.','换一个起点再练。'):t('Check your starting point, stance and release separately.','分别检查起点、姿势和出手方式。')}</p>}
 <div className="flex flex-wrap gap-4">
 <button className={action} disabled={!records.length} onClick={()=>update(records.slice(0,-1))}>{t('Undo last throw','撤销上一次')}</button>
 <button className={action} disabled={!records.length} onClick={()=>{if(window.confirm(t('Reset this set only?','只重置当前组？')))update([])}}>{t('Reset this set','重置本组')}</button>
 {logs.length>0&&<a download="utility-practice.txt" className={action} href={download(logs.map(({label,results})=>label+' · '+results.filter(Boolean).length+'/'+results.length+' · '+results.map(v=>v?'H':'M').join(' ')))}>{t('Export this session','导出本次记录')} ({logs.length})</a>}</div>
 {logs.length>0&&<details><summary className="cursor-pointer">{t('Return to a set','回到已记录的组')}</summary>{Object.entries(sets).filter(([,s])=>s.results.length).map(([k,s])=><button key={k} className={action+' mt-3 block text-left'} onClick={()=>{
   const [name,team,point,kind,release,start,build]=JSON.parse(k) as string[];const i=locations.findIndex(x=>x.name===name);
   setMap(i);setPos(locations[i].points.indexOf(point));setSide(team);setType(kind);setMethod(release);setOrigin(start);setVersion(build);
 }}>{s.label} ({s.results.length}/5)</button>)}</details>}
 </section>
}
type StopSample={key:string;ms:number;sequence:string};
export function StopCheck(){
 const t=useWords();
 const [active,setActive]=useState(false);
 const [message,setMessage]=useState('');
 const [results,setResults]=useState<StopSample[]>([]);
 const keys=useRef(new Set<string>()),release=useRef(0),last=useRef(''),sequence=useRef<string[]>([]);
 const {locale}=useI18n();
 useEffect(()=>{
   if(!active)return;
   const zh=locale==='zh';
   function down(e:KeyboardEvent){
     if(!['KeyA','KeyD'].includes(e.code)||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
     if(!keys.current.size&&(!release.current||performance.now()-release.current>1800))sequence.current=[];
     keys.current.add(e.code);release.current=0;
     sequence.current.push(e.code.slice(-1)+' ↓');
     setMessage(zh?'松开移动键，或短按反向键再松开。':'Release the key or tap the opposite key and release.');
   }
   function up(e:KeyboardEvent){
     if(!keys.current.delete(e.code))return;
     last.current=e.code.slice(-1);
     sequence.current.push(last.current+' ↑');
     if(keys.current.size)return;
     release.current=performance.now();setMessage(zh?'现在点击':'Click now');
   }
   function cancel(){
     keys.current.clear();release.current=0;sequence.current=[];setActive(false);
     setMessage(zh?'练习暂停。已保留完成的次数。':'Paused. Completed attempts are kept.');
   }
   function visibility(){if(document.hidden)cancel()}
   window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',cancel);
   document.addEventListener('visibilitychange',visibility);
   return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',visibility)}
 },[active,locale]);
 const sorted=results.map(x=>x.ms).sort((a,b)=>a-b), n=results.length;
 const median=n?Math.round((sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2):null;
 function start(fresh:boolean){
   keys.current.clear();release.current=0;sequence.current=[];
   if(fresh)setResults([]);
   setActive(true);setMessage(t('Hold A or D, release, then click.','按住 A 或 D，松开后点击。'));
 }
 return <section className={block}>
 <p role="status">{message||t('Use a physical keyboard and mouse. Start, hold A or D, release it, then click the orange target.','请用实体键盘和鼠标。开始后按住 A 或 D，松开再点击橙色目标。')}</p>
 {active?<button className="grid h-48 w-full place-items-center rounded-xl bg-slate-950" aria-label="Timing target" onMouseDown={e=>{
  if(e.button!==0)return;
  if(keys.current.size){setMessage(t('Key still held. Release, then click again.','仍有按键按住，松开后再点。'));return}
  const dt=Math.round(performance.now()-release.current);
  if(!release.current||dt>1800){setMessage(t('Press A or D to start a new attempt.','按 A 或 D 重新开始本次测量。'));return}
  release.current=0;
  setResults([...results,{key:last.current,ms:dt,sequence:sequence.current.join(' ')}]);sequence.current=[];
  setMessage(dt+' ms · '+(n===9?t('Set complete.','本组完成。'):t('Repeat from the other side.','换一侧再试。')));
  if(n===9){setActive(false);trackEvent('stop_check_done')}
 }}><span className="rounded-full bg-orange-400 p-6"/></button>:<div className="flex flex-wrap gap-3">
 {n>0&&n<10&&<button className={button} onClick={()=>start(false)}>{t('Resume set','继续本组')}</button>}
 <button className={n&&n<10?action:button} onClick={()=>start(true)}>{t('Start 10 attempts','开始十次测量')}</button></div>}
 <p>{n}/10 · {median!==null?t('Median ','中位数 ')+median+' ms':t('No samples yet','暂无样本')}</p>
 {n>0&&<><ol className="grid gap-2 sm:grid-cols-2">{results.map((s,i)=><li className="rounded bg-slate-950 px-3 py-2 font-mono text-sm" key={i}>{i+1}. {s.sequence} → {s.ms} ms</li>)}</ol>
 <a className={action} download="release-to-click.txt" href={download(['Attempt | key sequence | last release | click delay (ms)',...results.map((s,i)=>[i+1,s.sequence,s.key,s.ms].join(' | '))])}>{t('Export attempts','导出测量记录')}</a></>}
 <p className="text-sm text-slate-300">{t('Down arrow means press. Up arrow means release. Timing starts on the last release and ends on a primary click inside the panel. Game velocity and accuracy are unknown.','向下箭头表示按下，向上表示松开。从最后一次松开到面板内主键按下计时，无法测出游戏速度或命中率。')}</p>
 </section>
}

type Shot={x:number;y:number};
type Burst={count:number;hits:number;first:number;finish:number;label:string};
export function SprayCheck(){
 const t=useWords();
 const [count,setCount]=useState(10),[shots,setShots]=useState<Shot[]>([]);
 const [weapon,setWeapon]=useState('General'),[range,setRange]=useState('Near');
 const [history,setHistory]=useState<Burst[]>([]);
 const timer=useRef<number|null>(null);
 const label=[weapon,range,count].join(' · ');
 function stop(){if(timer.current!==null)window.clearInterval(timer.current);timer.current=null}
 function reset(){stop();setShots([])}
 useEffect(()=>{
   function visibility(){if(document.hidden)stop()}
   window.addEventListener('blur',stop);document.addEventListener('visibilitychange',visibility);
   return ()=>{window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',visibility);stop()}
 },[]);
 const aim=useRef({x:0,y:0});
 function move(e:React.PointerEvent<HTMLDivElement>){
  if(!e.isPrimary)return;
  const box=e.currentTarget.getBoundingClientRect();
  aim.current={x:100*(e.clientX-box.left)/box.width-50,y:100*(e.clientY-box.top)/box.height-50};
 }
 function start(e:React.PointerEvent<HTMLDivElement>){
   if(e.button!==0||!e.isPrimary || timer.current!==null)return;
   move(e);e.currentTarget.setPointerCapture(e.pointerId);
   const list:Shot[]=[];
   function sample(){
     const i=list.length;
     list.push({x:aim.current.x+(i<5?0:Math.sin((i-5)/3)*7),y:aim.current.y-Math.min(26,i*1.6)});
     setShots([...list]);
     if(list.length>=count){
       stop();trackEvent('spray_set_done',{length:count});
       const row={label,count,hits:list.filter(p=>Math.hypot(p.x,p.y)<=6).length,first:Math.hypot(list[0].x,list[0].y),finish:list.slice(-3).reduce((sum,s)=>sum+s.y,0)/3};
       setHistory(old=>[row,...old]);
     }
   }
   sample();timer.current=window.setInterval(sample,105);
 }
 const hits=shots.filter(p=>Math.hypot(p.x,p.y)<=6).length;
 const matching=history.filter(b=>b.label===label);
 return <section className={block}>
 <div className="flex flex-wrap gap-3">
 <label>{t('Practice length','练习长度')} <select value={count} className={input} onChange={e=>{reset();setCount(+e.target.value)}}>{[5,10,20].map(n=><option key={n} value={n}>{n} {t('shots','发')}</option>)}</select></label>
 <label>{t('Weapon label','武器标签')} <select className={input} value={weapon} onChange={e=>{reset();setWeapon(e.target.value)}}>{['General','AK-47','M4A4','M4A1-S'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>{t('Distance label','距离标签')} <select className={input} value={range} onChange={e=>{reset();setRange(e.target.value)}}>{['Near','Mid','Far'].map(v=><option key={v}>{v}</option>)}</select></label>
 </div>
 <p>{t('Hold on center, move down gently and correct sideways drift. Release to stop. Weapon and distance are labels only. All sets use one original curve.','从中心按住，缓慢下拉并修正横向偏移。松开停止。武器和距离仅作分组标签，所有练习使用同一条原创曲线。')}</p>
 <div className="relative mx-auto aspect-square w-full max-w-md touch-none select-none overflow-hidden rounded-xl bg-slate-950" onPointerDown={start} onPointerMove={move} onLostPointerCapture={stop} onPointerUp={stop} onPointerCancel={stop}>
  <span className="absolute left-[44%] top-[44%] size-[12%] rounded-full border-2 border-sky-400 bg-sky-800/40"/>
  {shots.map(({x,y},i)=><span key={i} className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-400" style={{left:(x+50)+'%',top:(y+50)+'%'}}/>)}
 </div>
 <p aria-live="polite">{hits} / {shots.length} {t('on target','在靶')} · {shots.length?Math.round(100*hits/shots.length)+'%':t('Ready','准备就绪')}</p>
 {shots.length>0&&shots.length<count&&<p>{t('Partial burst. Only full sets enter history.','未完成本组，只将完整练习计入记录。')}</p>}
 {shots.length===count&&<p>{shots.slice(-3).reduce((sum,s)=>sum+s.y,0)<-6?t('Finish lower with your mouse.','结束时再向下拉一点。'):shots.slice(-3).reduce((sum,s)=>sum+s.y,0)>6?t('Ease the downward pull.','结束时减少下拉。'):t('Finish with the same vertical pressure.','保持目前的垂直控制。')}</p>}
 <h2 className="text-lg font-bold">{label} · {matching.length} {t('full sets','组完整记录')}</h2>
 <p className="text-sm text-slate-300">{t('Newest first. First offset is distance from center. Finish is the last three vertical offsets averaged. Positive means below center. Units are percent of panel width.','最新记录在前。首点为到中心的距离，末段为最后三点的纵向平均偏移，正数表示偏下。单位为面板宽度的百分比。')}</p>
 {matching.slice(0,5).map((b,i)=><p key={i} className="rounded bg-slate-950 p-3">{b.hits}/{b.count} · {t('First','首点')} {b.first.toFixed(1)}% · {t('Finish','末段')} {b.finish.toFixed(1)}%</p>)}
 {history.length>0&&<a className={action} download="spray-session.txt" href={download(['Labels | hits | first distance (% width) | finish vertical (% width)',...history.map(b=>[b.label,b.hits,b.first.toFixed(2),b.finish.toFixed(2)].join(' | '))])}>{t('Export all full sets','导出全部完整练习')}</a>}
 </section>
}
