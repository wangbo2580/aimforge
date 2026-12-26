'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {demoHeader} from '@/lib/demo-header';
import {trackEvent} from '@/lib/analytics';
const button='rounded-lg bg-blue-600 px-4 py-3 font-semibold hover:bg-blue-500';
const input='rounded-lg border border-slate-600 bg-slate-950 p-3';
const block='space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-5 text-white';
const resource={
 'Opening duel':'/play/first-shot-accuracy','Moving shot':'/play/counter-strafe',
 'Spray control':'/play/spray-control','Lost target':'/play/tracking','Utility':'/maps/utility'
};
export function MatchNotes(){
 const [info,setInfo]=useState('Only the header is checked. No file leaves this device.');
 const [issue,setIssue]=useState<keyof typeof resource>('Opening duel');
 const [round,setRound]=useState('1'),[tick,setTick]=useState(''),[items,setItems]=useState<string[]>([]);
 const generation=useRef(0);
 return <div className={block}>
 <label className="block">Optional local .dem header<input className="mt-2 block w-full text-sm file:mr-3 file:rounded-lg file:bg-blue-600 file:p-3" type="file" accept=".dem" onChange={async e=>{
   const id=++generation.current;
   const f=e.target.files?.[0];if(!f)return;
   try{
     const data=new Uint8Array(await f.slice(0,256*1024).arrayBuffer());
     if(id!==generation.current)return;
     const {map,build}=demoHeader(data);
     setInfo('Recorded map: '+map+' · Build: '+(build??'unknown'));
   }catch(err){if(id===generation.current)setInfo(err instanceof Error?err.message:'Unable to read demo.')}
 }}/></label>
 <p className="text-sky-300" role="status">{info}</p>
 <h2 className="text-xl font-bold">Mark an incident manually</h2>
 <div className="flex flex-wrap gap-3">
 <label>Round <input className={input+' w-24'} type="number" min={1} max={999} value={round} onChange={e=>setRound(e.target.value)}/></label>
 <label>Tick <input className={input+' w-32'} type="number" min={0} value={tick} onChange={e=>setTick(e.target.value)}/></label>
 <select className={input} aria-label="Problem" value={issue} onChange={e=>setIssue(e.target.value as keyof typeof resource)}>{Object.keys(resource).map(s=><option key={s}>{s}</option>)}</select>
 <button className={button+' disabled:opacity-40'} disabled={!Number.isInteger(+round)||+round<1||+round>999||!tick||!Number.isSafeInteger(+tick)||+tick<0||+tick>2147483647}
 onClick={()=>{setItems(old=>[...new Set([...old,`Round ${+round} · demo_gototick ${+tick} · ${issue} · ${resource[issue]}`])]);trackEvent('review_note_added',{source:'manual'})}}>Save marker</button></div>
 {items.map(i=><p key={i} className="break-words">{i}</p>)}
 {items.length>0&&<div className="flex flex-wrap gap-4"><a className="underline" download="rounds.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent([info,...items].join('\n'))}>Export notes</a><button onClick={()=>setItems([])}>Clear markers</button></div>}
 <Link href={resource[issue]} className="block font-semibold text-sky-300 underline">Practice · {issue} →</Link>
 </div>
}
export function UtilityBook({locations}:{locations:{name:string;points:string[]}[]}){
 const [map,setMap]=useState(0),[pos,setPos]=useState(0),[type,setType]=useState('Smoke'),[side,setSide]=useState('T');
 const [sets,setSets]=useState<Record<string,boolean[]>>({});
 const label=[locations[map].name,side,locations[map].points[pos],type].join(' · ');
 const records=sets[label]??[];
 const ask:Record<string,string>={
 Smoke:'From both sides, check whether a player can still see through the gap.',
 Flash:'Have a partner check the intended angle. Did you blind yourself or a teammate?',
 Molotov:'Check whether the intended corner was fully covered after landing.',
 HE:'Use a stationary practice target and repeat from the same distance.'
 };
 return <section className={block}>
 <div className="flex flex-wrap gap-3">
 <select aria-label="Map" className={input} value={map} onChange={e=>{setMap(+e.target.value);setPos(0)}}>{locations.map((m,i)=><option key={m.name} value={i}>{m.name}</option>)}</select>
 <select aria-label="Side" className={input} value={side} onChange={e=>setSide(e.target.value)}><option>T</option><option>CT</option></select>
 <select aria-label="Destination" className={input} value={pos} onChange={e=>setPos(+e.target.value)}>{locations[map].points.map((p,i)=><option key={p} value={i}>{p}</option>)}</select>
 <select aria-label="Utility" className={input} value={type} onChange={e=>setType(e.target.value)}>{Object.keys(ask).map(x=><option key={x}>{x}</option>)}</select>
 </div>
 <h2 className="text-2xl font-bold">{label}</h2>
 <p>Choose a starting spot in your private practice map. Keep your stance and throw fixed for five tries. {ask[type]}</p>
 <p role="status" className="text-xl text-sky-300">{records.filter(Boolean).length} successful · {records.length}/5 throws</p>
 {records.length<5?<div className="flex gap-4">{[true,false].map(ok=><button key={String(ok)} className={button} onClick={()=>{setSets({...sets,[label]:[...records,ok]});if(records.length===4)trackEvent('utility_set_done')}}>{ok?'Hit':'Miss'}</button>)}</div>:<p>{records.every(Boolean)?'Repeat from a new starting position.':'Check your starting point, stance and release separately.'}</p>}
 <div className="flex flex-wrap gap-4"><button className="underline" onClick={()=>setSets({...sets,[label]:[]})}>Reset this set</button>
 <a download="utility-practice.txt" className="underline" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(Object.entries(sets).map(([k,v])=>k+' · '+v.filter(Boolean).length+'/'+v.length).join('\n'))}>Export this session</a></div></section>
}
export function StopCheck(){
 const [active,setActive]=useState(false);
 const [message,setMessage]=useState('Start, hold A or D, release it, then click the orange target.');
 const [results,setResults]=useState<number[]>([]);
 const keys=useRef(new Set<string>()), release=useRef(0);
 useEffect(()=>{
   if(!active)return;
   function down(e:KeyboardEvent){
     if(!['KeyA','KeyD'].includes(e.code)||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
     keys.current.add(e.code);release.current=0;setMessage('Move · release the key or tap the opposite key to stop.');
   }
   function up(e:KeyboardEvent){
     if(!keys.current.delete(e.code)||keys.current.size)return;
     release.current=performance.now();setMessage('Click now');
   }
   function cancel(){keys.current.clear();release.current=0;setActive(false);setMessage('Interrupted. Start when ready.')}
   window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',cancel);
   return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',cancel)}
 },[active]);
 const sorted=[...results].sort((a,b)=>a-b), n=results.length;
 return <section className={block}>
 <p role="status">{message}</p>
 {active?<button className="grid h-48 w-full place-items-center rounded-xl bg-slate-950" aria-label="Timing target" onMouseDown={e=>{
  if(e.button!==0)return;
  if(keys.current.size){setMessage('Key still held at click. Release, then try again.');return}
  const dt=Math.round(performance.now()-release.current);
  if(!release.current||dt>1800){setMessage('Press A or D to start a new attempt.');return}
  release.current=0;setResults([...results,dt]);setMessage(dt+' ms · '+(n===9?'Set complete.':'Repeat from the other side.'));
  if(n===9){setActive(false);trackEvent('stop_check_done')}
 }}><span className="rounded-full bg-orange-400 p-6"/></button>:<button className={button} onClick={()=>{setActive(true);setResults([]);setMessage('Hold A or D, release, then click.')}}>Start 10 attempts</button>}
 <p>{n}/10 · {n?'Median '+Math.round((sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2)+' ms':'No samples yet'}</p>
 <p className="text-sm text-slate-400">This records the last movement-key release to your click anywhere in the panel. It cannot measure player velocity or weapon accuracy.</p>
 </section>
}
export function SprayCheck(){
 const [count,setCount]=useState(10),[shots,setShots]=useState<{x:number;y:number}[]>([]);

 const timer=useRef<number|null>(null);
 function stop(){if(timer.current!==null)window.clearInterval(timer.current);timer.current=null}
 useEffect(()=>{
  window.addEventListener('blur',stop);
  return ()=>{window.removeEventListener('blur',stop);stop()}
 },[]);
 const aim=useRef({x:0,y:0});
 function move(e:React.PointerEvent<HTMLDivElement>){
  const box=e.currentTarget.getBoundingClientRect();
  aim.current={x:100*(e.clientX-box.left)/box.width-50,y:100*(e.clientY-box.top)/box.height-50};
 }
 function start(e:React.PointerEvent<HTMLDivElement>){
   if(e.button!==0||!e.isPrimary || timer.current!==null)return;
   move(e);e.currentTarget.setPointerCapture(e.pointerId);
   const list:{x:number;y:number}[]=[];
   function sample(){
     const i=list.length;
     list.push({x:aim.current.x+(i<5?0:Math.sin((i-5)/3)*7),y:aim.current.y-Math.min(26,i*1.6)});
     setShots([...list]);
     if(list.length>=count){stop();trackEvent('spray_set_done',{length:count})}
   }
   sample();timer.current=window.setInterval(sample,105);
 }
 const hits=shots.filter(p=>Math.hypot(p.x,p.y)<=6).length;
 return <section className={block}>
 <label>Practice length <select value={count} className={input} onChange={e=>{stop();setCount(+e.target.value);setShots([])}}>{[5,10,20].map(n=><option key={n} value={n}>{n} shots</option>)}</select></label>
 <p>Hold the left button on center. Move down gently, then correct the sideways drift. Release to stop.</p>
 <div className="relative mx-auto aspect-square w-full max-w-md touch-none select-none overflow-hidden rounded-xl bg-slate-950" onPointerDown={start} onPointerMove={move} onLostPointerCapture={stop} onPointerUp={stop} onPointerCancel={stop}>
  <span className="absolute left-[44%] top-[44%] size-[12%] rounded-full border-2 border-sky-400 bg-sky-800/40"/>
  {shots.map(({x,y},i)=><span key={i} className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-400" style={{left:(x+50)+'%',top:(y+50)+'%'}}/>)}
 </div>
 <p aria-live="polite">{hits} / {shots.length} on target · {shots.length?Math.round(100*hits/shots.length)+'%':'Ready'}</p>
 {shots.length>=5&&<p>{shots.slice(-3).reduce((sum,s)=>sum+s.y,0)<-6?'Finish lower with your mouse.':shots.slice(-3).reduce((sum,s)=>sum+s.y,0)>6?'Ease the downward pull.':'Finish with the same vertical pressure.'}</p>}
 <p className="text-sm text-slate-400">Original training curve. No weapon model, spread or in-game hit prediction.</p>
 </section>
}