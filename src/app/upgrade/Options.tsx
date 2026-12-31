'use client';
import Link from 'next/link';
import {useState} from 'react';
import {CHECKOUT_DISABLED} from '@/lib/checkout-status';
import {compareCost} from '@/lib/practice-choice';

export default function Options({zh,pro}:{zh:boolean;pro:boolean}){
 const t=(en:string,cn:string)=>zh?cn:en;
 const [checks,setChecks]=useState('1'),[months,setMonths]=useState('1');
 const cost=compareCost(+checks,+months);
 const money=(x:number)=>'$'+(x/100).toFixed(2);
 const items=[
   [t('Practice','免费训练'),'$0',t('Keep the result. Compare two settings or check six skills.','保留免费结论，比较两档或检测六项。'),'/play/aim-assessment#pricing',t('Check my aim','免费检测')],
   [t('Personal report','个人诊断'),pro?t('Included','已包含'):'$2.99',t('Once. Five settings, correction drill, fresh targets, report export and one retest. No renewal.','单次。五档盲测、纠错、新目标、报告导出与一次复核。不会续费。'),'/tools/sensitivity-finder#pricing',t('Start free test','先免费试测')],
   [t('Pro monthly','Pro 月付'),'$4.99',t('Each month. Repeat diagnoses, keep your history and review a week of practice.','每月。多次诊断、保留历史、复盘一周练习。'),pro?'/account/program':'#review-monthly',pro?t('My plan','查看计划'):t('Review monthly','查看月付')],
   [t('Pro annual','Pro 年付'),'$39.99',t('Each year. Same access. Save $19.89 against twelve monthly payments.','每年。权益相同，比连续月付十二次少 $19.89。'),pro?'/account':'#review-annual',pro?t('My account','我的账户'):t('Review annual','查看年付')]
 ];
 return <section id="options" className="mb-9 space-y-4 scroll-mt-20 text-white">
 <h2 className="text-xl font-bold">{t('One question or a training habit?','想验证一次，还是持续训练？')}</h2>
 <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{items.map(([name,price,detail,path,cta],i)=>
   <div className={'flex flex-col gap-2 rounded-2xl border p-4 '+(i===1?'border-sky-400 bg-sky-950/60':'border-slate-700 bg-slate-900')} key={name}>
    <h3 className="font-medium text-slate-200">{name}</h3>
    <strong className="text-2xl">{price}</strong><p className="grow text-sm leading-6 text-slate-300">{detail}</p>
    <Link className="rounded-lg bg-slate-800 p-3 text-center text-sm font-bold text-sky-200 hover:bg-blue-900" href={path}>{cta} →</Link>
   </div>)}</div>
 <div className="flex flex-wrap gap-4 font-medium text-sky-200 underline">
   <Link href="/guides/diagnostic-example">{t('See an example report','预览诊断报告')}</Link>
   <Link href="/account/diagnostics">{t('Resume a purchase or retest','继续已购任务或复核')}</Link>
   <Link href="/tools/demo-analyzer">{t('Review a local demo','复盘本地录像')}</Link>
 </div>
 <p className="text-sm text-slate-300">{t('Free test first. For a single report, complete within 30 days of payment and retest once within 7 days of completion. Reports stay available for 12 months. Both subscriptions renew until cancelled.','先完成免费试测。单次诊断付款后 30 天内完成，完成后 7 天内可复核一次。报告保留 12 个月。两种订阅均自动续费，直到取消。')}</p>
 {!pro&&!CHECKOUT_DISABLED&&<div className="rounded-xl bg-slate-900 p-4">
   <h3 className="font-semibold">{t('Compare future costs in USD','试算今后的费用（美元）')}</h3>
   <div className="my-3 flex flex-wrap gap-4">{[
    [t('New reports per month','每月新诊断次数'),checks], [t('Consecutive months','连续月数'),months]
   ].map(([name,value],i)=><label key={name} className="text-sm">{name} <input type="number" min={1} max={i?12:30} value={value} onChange={e=>(i?setMonths:setChecks)(e.target.value)} className="w-20 rounded border border-slate-600 bg-slate-950 p-2"/></label>)}</div>
   <p role="status" className="text-sky-200">{cost?t('Single reports '+money(cost.single)+' · Monthly '+money(cost.monthly)+' · Annual $39.99. Lowest listed total: '+['single reports','monthly','annual'][cost.best]+'.','单买合计 '+money(cost.single)+' · 月付合计 '+money(cost.monthly)+' · 年付 $39.99。标价合计最低的是'+['单买','月付','年付'][cost.best]+'。'):t('Enter whole numbers, 1–30 checks and 1–12 months.','次数限 1–30，月数限 1–12，请填写整数。')}</p>
   <p className="mt-2 text-sm text-slate-400">{t('Exclude previous purchases and included retests. Estimates use list prices. Check the final amount at checkout.','不含过去已付的费用和已包含的复核。试算采用标价，实付金额以结账为准。')}</p>
 </div>}
 {pro&&<p className="font-bold text-emerald-300">{t('Your active Pro includes personal checks. Use your existing access.','你的 Pro 已含个人诊断，请直接使用现有权益。')}</p>}
 </section>
}
