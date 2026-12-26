'use client';
import {useEntitlements} from '@/lib/entitlements/context';
import {useEffect,useRef,useState} from 'react';
import {trackEvent} from '@/lib/analytics';
import {useRouter} from 'next/navigation';
import Link from 'next/link';

type Draft={task:string;dpi:number;sens:number;at:number};
const key='cs2:diagnostic-draft';
export default function DiagnosisOffer({dpi,sens}:{dpi?:number;sens?:number}){
 const router=useRouter();
 const {loaded,signedIn,isPro}=useEntitlements();
 const [draft,setDraft]=useState<Draft|null>(null),[owned,setOwned]=useState(false);
 const [environment,setEnvironment]=useState(''),[prior,setPrior]=useState(false);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const panel=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   if(!loaded)return;
   let saved:Draft|null=null;
   try{saved=JSON.parse(sessionStorage.getItem(key)||'null')}catch{}
   if(saved && (!Number.isFinite(saved.at)||Date.now()-saved.at>30*60*1000))saved=null;
   if(dpi&&sens&&(!saved||saved.dpi!==dpi||saved.sens!==sens))saved={dpi,sens,task:crypto.randomUUID(),at:Date.now()};
   if(!saved)return;
   let active=true;
   fetch('/api/diagnostic',{cache:'no-store'}).then(async res=>{
     if(!res.ok)return;
     const data=await res.json();
     if(!active||!data.available)return;
     if(!!data.included!==isPro)return;
     setEnvironment(data.environment);
     setPrior(!!data.orders?.some((o:{state:string})=>o.state==='paid'));
     setDraft(saved);
     setOwned(!!data.orders?.some((o:{state:string;task_id:string;dpi:number;sens:number;cleared_at:string;completed_at:string;created_at:string;paid_at:string})=>
       (o.state==='pending'&&!isPro)||(!o.cleared_at&&['paid','included'].includes(o.state)&&
       (o.task_id===saved?.task||(!o.completed_at&&Date.now()-Date.parse(o.paid_at||o.created_at)<30*86400000&&o.dpi===saved?.dpi&&o.sens===saved?.sens)))));
   }).catch(()=>{});
   return ()=>{active=false};
 },[loaded,signedIn,isPro,dpi,sens]);
 useEffect(()=>{
   if(!draft||owned||isPro||environment!=='production'||!panel.current||typeof IntersectionObserver==='undefined')return;
   let timer:number|undefined;
   const observer=new IntersectionObserver(([entry])=>{
     window.clearTimeout(timer);
     if(entry.intersectionRatio>=.5)timer=window.setTimeout(()=>{
       observer.disconnect();trackEvent('offer_seen',{offer:'diagnostic',environment});
     },1000)
   },{threshold:.5});
   observer.observe(panel.current);
   return ()=>{observer.disconnect();window.clearTimeout(timer)};
 },[draft,owned,environment,isPro]);
 if(!draft||!environment)return null;
 if(owned)return <Link href="/account/diagnostics">Continue my saved test</Link>;
 async function buy(){
   if(busy||!draft)return;
   setBusy(true);setMessage('');
   try{
     sessionStorage.setItem(key,JSON.stringify(draft));
     if(!isPro&&environment==='production')trackEvent('buy_intent',{offer:'diagnostic',environment});
     if(!signedIn){router.push('/login?next=/tools/sensitivity-finder');return}
     const res=await fetch('/api/diagnostic',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:draft.task,dpi:draft.dpi,sens:draft.sens,included:isPro})});
     if(!res.ok)throw Error();
     const result=await res.json();
     sessionStorage.removeItem(key);
     if(result.url){window.location.assign(result.url);return}
     router.push('/account/diagnostics');
   }catch{setMessage('Order could not be verified. Check your saved orders before retrying.');setBusy(false)}
 }
 return <div ref={panel} className="my-5 space-y-3 rounded-xl border border-blue-600 p-4">
 <h3 className="text-lg font-bold">{environment==='sandbox'?'Sandbox only · ':''}{isPro?'Personal aim check · Included in Pro':'Personal aim check · $2.99 once · No subscription'}</h3>
 <p>{draft.dpi} DPI · {draft.sens} sensitivity. Five settings, a correction drill, new targets and a downloadable report. Desktop mouse required.</p>
 <p>Complete within 30 days. One retest within 7 days of completion. Reports available for 12 months.</p>
 <p className="text-sm">Save your settings and round totals to your account. <Link className="underline" href="/guides/diagnostic-example">See a sample report</Link> · <Link href="/privacy" className="underline">Privacy</Link> · <Link className="underline" href="/refund">Refunds</Link></p>
 {prior&&!isPro&&<Link className="block text-sky-300 underline" href="/upgrade">Planning several new checks? Compare Pro at $4.99/month.</Link>}
 <button className="rounded-lg bg-blue-600 p-3 font-bold disabled:opacity-50" disabled={busy} onClick={buy}>{isPro?'Start my included test':signedIn?'Get my diagnosis · $2.99':'Sign in to review · $2.99'}</button>
 <Link className="ml-4 underline" href="/account/diagnostics">Saved orders</Link>
 <p role="status">{message}</p></div>
}
