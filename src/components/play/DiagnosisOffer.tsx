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
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const panel=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   if(!loaded||isPro)return;
   let active=true;
   fetch('/api/diagnostic',{cache:'no-store'}).then(async res=>{
     if(!res.ok)return;
     const data=await res.json();
     if(!active||!data.available)return;
     let saved:Draft|null=null;
     try{saved=JSON.parse(sessionStorage.getItem(key)||'null')}catch{}
     if(saved && Date.now()-saved.at>30*60*1000)saved=null;
     if(dpi&&sens&&(!saved||saved.dpi!==dpi||saved.sens!==sens))saved={dpi,sens,task:crypto.randomUUID(),at:Date.now()};
     if(!saved)return;
     setDraft(saved);
     setOwned(!!data.orders?.some((o:{state:string;task_id:string})=>o.state==='paid'&&o.task_id===saved?.task));
   }).catch(()=>{});
   return ()=>{active=false};
 },[loaded,signedIn,isPro,dpi,sens]);
 useEffect(()=>{
   if(!draft||owned||!panel.current||typeof IntersectionObserver==='undefined')return;
   let timer:number|undefined;
   const observer=new IntersectionObserver(([entry])=>{
     window.clearTimeout(timer);
     if(entry.intersectionRatio>=.5)timer=window.setTimeout(()=>{
       observer.disconnect();trackEvent('offer_seen',{offer:'diagnostic',environment:'sandbox'});
     },1000)
   },{threshold:.5});
   observer.observe(panel.current);
   return ()=>{observer.disconnect();window.clearTimeout(timer)};
 },[draft,owned]);
 if(isPro||!draft)return null;
 if(owned)return <Link href="/account/diagnostics">Continue my saved test</Link>;
 async function buy(){
   if(busy||!draft)return;
   setBusy(true);setMessage('');
   try{
     sessionStorage.setItem(key,JSON.stringify(draft));
     trackEvent('buy_intent',{offer:'diagnostic',environment:'sandbox'});
     if(!signedIn){router.push('/login?next=/tools/sensitivity-finder');return}
     const res=await fetch('/api/diagnostic',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:draft.task,dpi:draft.dpi,sens:draft.sens})});
     if(!res.ok)throw Error();
     const result=await res.json();
     if(result.url){window.location.assign(result.url);return}
     router.push('/account/diagnostics');
   }catch{setMessage('Order could not be verified. Check your saved orders before retrying.');setBusy(false)}
 }
 return <div ref={panel} className="my-5 space-y-3 rounded-xl border border-blue-600 p-4">
 <h3 className="text-lg font-bold">Sandbox only · $2.99 once · No subscription</h3>
 <p>{draft.dpi} DPI · {draft.sens} sensitivity. Five settings, a correction drill, new targets and a downloadable report. Desktop mouse required.</p>
 <p>Complete within 30 days. One retest within 7 days of completion. Reports available for 12 months.</p>
 <button className="rounded-lg bg-blue-600 p-3 font-bold disabled:opacity-50" disabled={busy} onClick={buy}>{signedIn?'Confirm test checkout · $2.99':'Sign in to review · $2.99'}</button>
 <Link className="ml-4 underline" href="/account/diagnostics">Saved orders</Link>
 <p role="status">{message}</p></div>
}
