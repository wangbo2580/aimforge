'use client';
import {useI18n} from '@/lib/i18n';
import {validSettings} from '@/lib/aim-check';
import {useEntitlements} from '@/lib/entitlements/context';
import {useEffect,useRef,useState} from 'react';
import {trackEvent} from '@/lib/analytics';
import {useRouter} from 'next/navigation';
import Link from 'next/link';

type Draft={task:string;dpi:number;sens:number;at:number;returning?:boolean;origin?:string};
const key='cs2:diagnostic-draft';
export default function DiagnosisOffer({dpi,sens,source='resume',impression,entry}:{impression?:{current:boolean};entry?:string;dpi?:number;sens?:number;source?:'warmup'|'assessment'|'trial'|'resume'}){
 const zh=useI18n().locale==='zh';
 const t=(en:string,cn:string)=>zh?cn:en;
 const [failed,setFailed]=useState(false);
 const [reload,setReload]=useState(0);
 const localSeen=useRef(false);
 const seen=impression??localSeen;
 const router=useRouter();
 const {loaded,signedIn,isPro}=useEntitlements();
 const [draft,setDraft]=useState<Draft|null>(null),[owned,setOwned]=useState(false);
 const [environment,setEnvironment]=useState(''),[prior,setPrior]=useState(false);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const panel=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{
   if(!loaded)return;
   let saved:Draft|null=null;
   try{saved=JSON.parse(sessionStorage.getItem(key)||'null')}catch{}
   if(saved && (!Number.isFinite(saved.at)||Date.now()-saved.at>30*60*1000||saved.at>Date.now()||!validSettings(saved.dpi,saved.sens)||typeof saved.task!=='string'))saved=null;
   if(saved?.origin&&!['quick-gridshot','quick-tracking','quick-flicking','trial','assessment','pricing','match','resume','warmup'].includes(saved.origin))delete saved.origin;
   if(dpi&&sens&&(source==='warmup'||!saved||saved.dpi!==dpi||saved.sens!==sens))saved={dpi,sens,task:crypto.randomUUID(),at:Date.now()};
   if(!saved)return;
   let active=true;
   fetch('/api/diagnostic',{cache:'no-store'}).then(async res=>{
     if(!res.ok)throw Error();
     const data=await res.json();
     if(!active)return;
     if(!data.available||!!data.included!==isPro)throw Error();
     if(source==='resume'&&saved?.returning&&signedIn){
       trackEvent('diagnostic_login_return',{kind:source,reason:saved.origin||source,flow_version:6});
       saved.returning=false;
       try{sessionStorage.setItem(key,JSON.stringify(saved))}catch{}
     }
     setEnvironment(data.environment);
     setPrior(!!data.orders?.some((o:{state:string})=>o.state==='paid'));
     setDraft(saved);
     setOwned(!!data.orders?.some((o:{state:string;task_id:string;dpi:number;sens:number;cleared_at:string;completed_at:string;created_at:string;paid_at:string})=>
       (o.state==='pending'&&!isPro)||(!o.cleared_at&&['paid','included'].includes(o.state)&&
       (o.task_id===saved?.task||(!o.completed_at&&Date.now()-Date.parse(o.paid_at||o.created_at)<30*86400000&&o.dpi===saved?.dpi&&o.sens===saved?.sens)))));
   }).catch(()=>{
     if(!active)return;
     trackEvent('diagnostic_unavailable',{kind:source,flow_version:4});
     setFailed(true);
   });
   return ()=>{active=false};
 },[loaded,signedIn,isPro,dpi,sens,source,reload]);
 useEffect(()=>{
   if(failed||!draft||owned||isPro||environment!=='production'||!panel.current||seen.current||typeof IntersectionObserver==='undefined')return;
   let timer:number|undefined, visible=false;
   function update(){
     window.clearTimeout(timer);
     if(document.hidden||!visible||seen.current)return;
     timer=window.setTimeout(()=>{
       if(document.hidden||!visible||!panel.current||seen.current)return;
       seen.current=true;observer.disconnect();
       trackEvent(source==='resume'?'offer_resumed':'offer_seen',{offer:'diagnostic',kind:source,environment,reason:entry||draft?.origin||source,flow_version:6});
     },1000);
   }
   const observer=new IntersectionObserver(([entry])=>{
     visible=entry.isIntersecting&&entry.intersectionRatio>=.5;
     update();
   },{threshold:.5});
   observer.observe(panel.current);
   document.addEventListener('visibilitychange',update);
   return ()=>{observer.disconnect();window.clearTimeout(timer);document.removeEventListener('visibilitychange',update)};
 },[draft,owned,environment,isPro,source,entry,seen,failed]);
 if(failed)return <p role="status" className="my-3 text-amber-200">{t('Could not verify access. Your free result is still available.','暂时无法核实权益，免费结果仍可查看。')} <button className="underline" onClick={()=>{setFailed(false);setReload(n=>n+1)}}>{t('Check again','重新检查')}</button> · <Link href="/account/diagnostics">{t('Saved orders','已有订单')}</Link></p>;
 if(!draft||!environment)return null;
 if(owned)return <Link href="/account/diagnostics">{t('Continue my saved test','继续已有测试')}</Link>;
 async function buy(){
   if(busy||!draft)return;
   setBusy(true);setMessage('');
   try{
     if(!signedIn){
       try{sessionStorage.setItem(key,JSON.stringify({...draft,returning:true,origin:entry||draft?.origin||source}))}
       catch{setMessage(t('Allow session storage to return after signing in. No order has been sent.','需要允许会话存储才能在登录后恢复。尚未发起订单。'));return}
     }
     if(!isPro&&environment==='production')trackEvent(signedIn&&source==='resume'?'buy_resumed':'buy_intent',{offer:'diagnostic',kind:source,environment,reason:entry||draft?.origin||source,flow_version:6});
     if(!signedIn){router.push('/login?next=/tools/sensitivity-finder');return}
     const res=await fetch('/api/diagnostic',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:draft.task,dpi:draft.dpi,sens:draft.sens,included:isPro})});
     if(!res.ok)throw Error();
     const result=await res.json();
     try{sessionStorage.removeItem(key)}catch{}
     if(result.url&&environment==='production'&&!isPro)trackEvent('diagnostic_checkout_ready',{kind:source,flow_version:4});
     if(result.url){window.location.assign(result.url);return}
     router.push('/account/diagnostics');
   }catch{
     trackEvent('diagnostic_checkout_error',{kind:source,flow_version:4});
     setMessage(t('Order could not be verified. Check your saved orders before retrying.','无法核实订单，请先检查已有订单。'));
   }finally{setBusy(false)}
 }
 return <div className="my-4 space-y-3 rounded-xl border border-blue-500/70 bg-blue-950/40 p-4 text-sm leading-6">
 <h3 ref={panel} className="text-lg font-bold">{environment==='sandbox'?'Sandbox only · ':''}{isPro?t('Personal aim check · Included in Pro','个人诊断 · 已含在 Pro 中'):t('Personal aim check · $2.99 once · No subscription','个人诊断 · 一次 $2.99 · 不自动续费')}</h3>
    {source==='warmup' && <p className="text-blue-100">{entry==='quick-flicking'
      ? t('Did you stop short or overshoot? Test five settings twice and check whether a change holds on new targets.', '停早了还是甩过头？五档各测两轮，再看换新目标后能否保持。')
      : t('Would a sensitivity change help your first click? Compare five settings twice. Your warm-up score alone cannot answer this.', '换灵敏度能改善首击吗？五档各测两轮，仅凭热身分数还不能下结论。')}</p>}
 <p>{draft.dpi} DPI · {draft.sens} {t('sensitivity. Five settings, a correction drill, new targets and a downloadable report. Desktop mouse required.','灵敏度。包含五档测试、纠错专项、新目标验证和可下载报告。请使用桌面鼠标。')}</p>
 <p>{t('Complete within 30 days. One retest within 7 days of completion. Reports available for 12 months.','请在 30 天内完成，完成后 7 天内可复测一次，报告可查看 12 个月。')}</p>
 <p className="text-sm">{t('Save your settings and round totals to your account.','设置和各轮汇总会保存到你的账号。')} <Link target="_blank" rel="noopener" className="font-bold text-sky-200 underline" href="/guides/diagnostic-example">{t('See a sample report','报告样例')}</Link> · <Link href="/privacy" className="underline">{t('Privacy','隐私')}</Link> · <Link className="underline" href="/refund">{t('Refunds','退款')}</Link></p>
 <details><summary className="cursor-pointer text-sky-200">{t('What will the report tell me?','报告能回答什么？')}</summary>
 <p>{t('Compare your original and four alternatives twice. Check short and long misses, then repeat a correction on familiar and fresh targets. If speed falls or rounds disagree, the report can recommend keeping your original.','原档和四个候选值各测两轮。区分移动不足和过头，再用原题和新题验证纠错效果。速度下降或两轮结论不一致时，报告可能建议保留原档。')}</p></details>
 {prior&&!isPro&&<Link className="block text-sky-300 underline" href="/upgrade">{t('Planning several new checks? Compare Pro at $4.99/month.','计划多次新诊断？比较每月 $4.99 的 Pro。')}</Link>}
 <button className={source==='warmup'?'my-1 mr-4 rounded-lg border border-blue-400 px-3 py-2 font-bold disabled:opacity-50':'rounded-lg bg-blue-600 p-3 font-bold disabled:opacity-50'} disabled={busy} onClick={buy}>{isPro?t('Start my included test','使用会员诊断'):signedIn?t('Get my diagnosis · $2.99','购买单次诊断 · $2.99'):t('Sign in to review · $2.99','登录后确认 · $2.99')}</button>
 {!isPro&&source!=='warmup'&&<Link target="_blank" rel="noopener" className="mx-3 inline-block py-2 text-sky-200 underline" href="/upgrade#options">{t('Compare Pro','对比 Pro')}</Link>}
 <Link className="inline-block py-2 underline" href="/account/diagnostics">{t('Saved orders','已有订单')}</Link>
 <p role="status">{message}</p></div>
}
