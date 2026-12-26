'use client';
import {coaching} from '@/lib/diagnostic-course';
import Link from 'next/link';
import {useState,useCallback,useEffect} from 'react';
import {compare,consistentChoice,type Sample,type Stage} from '@/lib/aim-check';
import AimCheckField from '@/components/play/AimCheckField';
import {useI18n} from '@/lib/i18n';
type Entry={state:string;task_id:string;created_at:string;cleared_at:string|null;dpi:number;sens:number};
type Session={phase:string;revision:number;dpi:number;sens:number;stage:Stage|null;step:number;tip:string|null;report:Sample[]|null;retest:Sample[]|null};
const style='rounded-lg bg-blue-600 px-5 py-3 font-semibold disabled:opacity-50';
function Report({samples,original,dpi,title}:{title:string;samples:Sample[];original:number;dpi:number}){
 const pick=consistentChoice(samples.slice(0,10),original);
 const verified=pick!==null && samples[13] && compare(samples[13],samples[12])==='candidate';
 const setting=verified?pick:original;
 const lines=samples.map((s,i)=>[i+1,s.sens.toFixed(5),s.hits,s.attempts,s.accuracy.toFixed(1),s.pace.toFixed(1),s.time].join(','));
 const csv=['DPI,'+dpi,'Original sensitivity,'+original,'Setting to check in game,'+setting,'Round,Sensitivity,Hits,Clicks,Accuracy percent,Hits per minute,Mean time ms',...lines].join('\n');
 return <article className="space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-5">
 <p className="font-semibold text-sky-300">{title} · {dpi} DPI</p>
 <h2 className="text-xl font-bold">{verified?'Try this setting in a practice map':'Keep your original setting'} · {setting.toFixed(4)}</h2>
 <p>{verified?'Both blocks and the independent comparison favor the same value.':'There was no consistent advantage across repeat tests.'} Restore with <code>sensitivity {original}</code> at {dpi} DPI.</p>
 <p>{coaching(samples)}</p><p> After the correction drill you hit {samples[11].accuracy.toFixed(1)}% on familiar targets and {samples[12].accuracy.toFixed(1)}% on new angles. Check for a pace drop below.</p>
 <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr><th>Round</th><th>Sens</th><th>Hits</th><th>Hits/min</th><th>Mean ms</th></tr></thead><tbody>
 {samples.map((s,i)=><tr key={i}><td>{i<10?i+1:['Correction','Repeat','Fresh','Original'][i-10]}</td><td>{s.sens.toFixed(4)}</td><td>{s.hits}/{s.attempts}</td><td>{s.pace.toFixed(1)}</td><td>{s.time}</td></tr>)}
 </tbody></table></div>
 <a className="inline-block text-sky-300 underline" href={'data:text/csv;charset=utf-8,'+encodeURIComponent(csv)} download={title==='Retest'?'cs2-aim-retest.csv':'cs2-aim-check.csv'}>Download comparison CSV</a>
 </article>;
}
export default function Desk(){
 const [items,setItems]=useState<Entry[]>([]),[task,setTask]=useState(''),[session,setSession]=useState<Session|null>(null);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('Checking access…');
 const [member,setMember]=useState(false);
 const zh=useI18n().locale==='zh';
 useEffect(()=>{
  let live=true;
  fetch('/api/diagnostic',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'refresh'})})
  .then(r=>r.ok).catch(()=>false).then(async verified=>{
    const r=await fetch('/api/diagnostic?view=orders',{cache:'no-store'});
    if(!r.ok)throw Error();
    const data=await r.json();
    if(live){setMember(!!data.included);setItems(data.orders||[]);setMessage(!verified?'Could not update pending orders. Please refresh before paying again.':data.orders?.length?'Choose a saved task.':'No verified purchase yet. If you just paid, refresh this page before doing anything else.')}
  }).catch(()=>{if(live)setMessage('Could not verify access. Refresh to retry.')});
  return ()=>{live=false};
 },[]);
 async function resume(id:string){
   setBusy(true);
   try{
    const r=await fetch('/api/diagnostic',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:id,action:'resume'})});
    if(!r.ok)throw Error();
    const data=await r.json();
    if(data.url)window.location.assign(data.url);else window.location.reload();
   }catch{setMessage('Do not pay again. Please contact contact@cs2practice.com to check your order.');setBusy(false)}
 }
 async function erase(){
  if(!session||!window.confirm('Permanently remove this report, all saved rounds and any unused retest? This cannot be undone. Download your CSV first. Billing records are kept.'))return;
  setBusy(true);
  try{
   const r=await fetch('/api/diagnostic/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task,revision:session.revision,action:'erase'})});
   if(!r.ok)throw Error();
   window.location.reload();
  }catch{setMessage('Could not confirm removal. Refresh before retrying.');setBusy(false)}
 }
 const open=useCallback(async(id:string,sample?:Sample)=>{
  setBusy(true);setMessage('');
  try{
   async function post(body:object){
    return fetch('/api/diagnostic/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
   }
   if(sample){
    const saved=await post({task:id,sample,revision:session?.revision});
    if(saved.status===422){setMessage('Try again with at least 20 clicks. No round used.');return;}
    if(!saved.ok)throw Error();
   }
   const response=await post({task:id});
   if(response.status===410){setMessage('The access period for this check has ended.');return}
   if(!response.ok)throw Error();
   setTask(id);setSession(await response.json());
  }catch{setMessage('Could not confirm the last round. Reopen the order to restore its saved state.');setSession(null)}
  finally{setBusy(false)}
 },[session]);
 const done=useCallback((s:Sample)=>{void open(task,s)},[task,open]);
 return <div className="space-y-5">
 <Link href="/tools/sensitivity-finder" className="text-blue-300 underline">Free blind comparison</Link>
 <p role="status">{busy?'Checking saved progress…':message}</p>
 {!session&&items.map(o=><div key={o.task_id} className="flex items-center justify-between rounded-lg bg-gray-900 p-4">
 <span>{o.created_at.slice(0,10)} · {o.state} · {o.cleared_at?'Training data removed':o.dpi+' DPI × '+o.sens}</span>
 {o.state==='pending'&&!member&&<button className={style} disabled={busy} onClick={()=>resume(o.task_id)}>Check &amp; resume · $2.99</button>}
 {!o.cleared_at&&(o.state==='paid'||o.state==='included')&&<button className={style} disabled={busy} onClick={()=>open(o.task_id)}>Open</button>}
 </div>)}
 {session&&<>
 <button disabled={busy} onClick={()=>setSession(null)} className="text-sky-300 underline">All tasks</button>
 {session.report&&<Report title="Initial check" samples={session.report} original={session.sens} dpi={session.dpi}/>}
 {session.retest&&<Report title="Retest" samples={session.retest} original={session.sens} dpi={session.dpi}/>}
 {session.report&&<button className="text-sm text-rose-300 underline" disabled={busy} onClick={erase}>Delete training data and end this check</button>}
 {session.stage&&!busy&&<>
 <h2 className="text-xl font-bold">{session.phase==='retest'?'Optional 7-day retest':'Personal check'} · {session.step+1}</h2>
 {session.tip&&<p className="rounded-lg bg-slate-800 p-4">{session.tip}</p>}
 <p>Use {session.dpi} DPI. {session.step===10?'Practice stopping before each click for 30 seconds.':'Aim for the center and click once per circle. At least 20 clicks are required.'} The setting is hidden during each round.</p>
 <AimCheckField stage={session.stage} zh={zh} done={done}/></>}
 {session.phase==='expired'&&<p>The practice window has ended.</p>}
 </>}
 </div>
}
