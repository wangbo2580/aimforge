'use client';
import Link from 'next/link';
import {useState} from 'react';
import {useSearchParams} from 'next/navigation';
import {useI18n} from '@/lib/i18n';
import {validSettings} from '@/lib/aim-check';
import {trackEvent} from '@/lib/analytics';
type Player={name:string;slug:string;dpi:number;sensitivity:number;source?:string;date?:string};
const style='mt-2 block w-full rounded-lg border border-slate-600 bg-slate-950 p-3';
const factor=360*2.54/.022;
export default function SetupCompare({players=[]}:{players?:Player[]}){
 const zh=useI18n().locale==='zh', t=(en:string,cn:string)=>zh?cn:en;
 const params=useSearchParams();
 const [player,setPlayer]=useState(params.get('player')||'donk');
 const [dpi,setDpi]=useState('800'),[sens,setSens]=useState('1.20'),[distance,setDistance]=useState('40');
 const [second,setSecond]=useState(''),[status,setStatus]=useState('');
 const pro=players.find(p=>p.slug===player)??players[0];
 const current=factor/(+dpi * +sens);
 const mean=second?(+distance + +second)/2:+distance;
 const match=pro?pro.dpi*pro.sensitivity/+dpi:factor/(mean * +dpi);
 const valid=validSettings(+dpi,+sens)&&validSettings(+dpi,match)&&(!!pro||(+distance>0&&(!second||+second>0)));
 const uncertain=!pro&&!!second&&Math.abs(+distance - +second)/mean>.05;
 const diff=(match/+sens-1)*100;
 return <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
  <div className="grid gap-4 sm:grid-cols-2">
  <label>{t('Your mouse DPI','你的鼠标 DPI')}<input type="number" className={style} value={dpi} onChange={e=>setDpi(e.target.value)}/></label>
  <label>{t('Your CS2 sensitivity','你的 CS2 灵敏度')}<input type="number" step="any" className={style} value={sens} onChange={e=>setSens(e.target.value)}/></label>
  {pro?<label className="sm:col-span-2">{t('Compare a saved player profile','对照选手历史配置')}
   <select value={pro.slug} className={style} onChange={e=>setPlayer(e.target.value)}>{players.map(p=><option key={p.slug} value={p.slug}>{p.name} · {p.dpi} × {p.sensitivity}</option>)}</select>
  </label>:<>
   <label>{t('Measured or preferred cm/360','实测或目标 cm/360')}<input className={style} type="number" step="any" value={distance} onChange={e=>setDistance(e.target.value)}/></label>
   <label>{t('Second measurement (optional)','第二次测量（可选）')}<input className={style} type="number" step="any" value={second} onChange={e=>setSecond(e.target.value)}/></label>
  </>}
  </div>
  {pro&&<p className="mt-4 text-sm text-slate-400"><Link href={'/pro/'+pro.slug} className="underline">{pro.name}</Link> · {pro.date||t('Date unverified','日期待核实')} · {pro.source?<a className="underline" href={pro.source} rel="noreferrer">Source</a>:t('Source not verified. Historical example only.','来源待核实，仅作为历史示例。')}</p>}
  {valid?<div className="mt-6 space-y-4">
   <div className="grid gap-3 sm:grid-cols-2">{[current,factor/(match * +dpi)].map((d,i)=><div key={i} className="rounded-xl bg-slate-950 p-5">
    <p className="text-slate-400">{i?t('Converted','换算后'):t('Current','当前')}</p>
    <p className="my-2 text-3xl font-bold text-sky-300">{d.toFixed(2)} cm</p>
    <p>sensitivity {i?match.toFixed(5):+sens} · {(factor/d).toFixed(1)} eDPI</p>
   </div>)}</div>
   <p>{t('Sensitivity change','灵敏度变化')} {diff>0?'+':''}{diff.toFixed(1)}% · {t('Restore','恢复')} <code>sensitivity {+sens}</code></p>
   {uncertain?<p className="text-amber-300">{t('The measurements differ by over 5%. Measure again before comparing.','两次测量相差超过 5%，请重新测量。')}</p>:Math.abs(diff)<0.01?<p>{t('These settings match. Keep your current value.','两档相同，请保留原设置。')}</p>:
   <Link href="/tools/sensitivity-finder" className="inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold" onClick={()=>{
    try{sessionStorage.setItem('cs2:trial',JSON.stringify({dpi:+dpi,sens:+sens,candidate:match,at:Date.now()}))}catch{setStatus(t('Copy both values manually.','请手动复制参数。'))}
    trackEvent('setup_compare_selected',{source:pro?'pro':'cm360'});
   }}>{t('Compare both in a blind test','带入两档盲测')} →</Link>}
   <p>{status}</p>
  </div>:<p className="mt-4 text-orange-300">{t('Check positive measurements, 100–32000 DPI and 0.05–20 sensitivity.','请确认正数测量值、100–32000 DPI 和 0.05–20 灵敏度。')}</p>}
 </div>
}
