'use client';
import Link from 'next/link';
import {useCallback,useState,useEffect} from 'react';
import {useI18n} from '@/lib/i18n';
import {useEntitlements} from '@/lib/entitlements/context';
import {trackEvent} from '@/lib/analytics';
import {compare,consistentChoice,plan,validSettings,type Stage,type Sample} from '@/lib/aim-check';
import DiagnosisOffer from './DiagnosisOffer';
import AimCheckField from './AimCheckField';

const labels = {
  precision:['First click','首击'], micro:['Small corrections','微调'], wide:['Wide flicks','大幅甩枪'],
  tracking:['Time on target','在靶时间'], switch:['Target switching','切靶'], timing:['Click timing','点击时机']
};
const actions = {
  precision:'first-shot-accuracy',micro:'flicking',wide:'flicking',tracking:'tracking',switch:'gridshot',timing:'flicking'
};
const input='mt-2 block w-full rounded-lg border border-slate-600 bg-slate-950 px-4 py-3 text-white';
const button='rounded-lg bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-500 disabled:opacity-50';
export default function AimCheck({assessment=false}:{assessment?:boolean}){
  const zh=useI18n().locale==='zh', {isPro}=useEntitlements();
  const t=useCallback((en:string,cn:string)=>zh?cn:en,[zh]);
  const [dpi,setDpi]=useState('800'), [sens,setSens]=useState('1.20'), [delta,setDelta]=useState(-5);
  const [sequence,setSequence]=useState<Stage[]>([]), [samples,setSamples]=useState<Sample[]>([]);
  const [custom,setCustom]=useState<number|null>(null);
  const [message,setMessage]=useState('');
  const current=sequence[samples.length], valid=validSettings(+dpi,+sens);
  const mode=assessment?'assessment':sequence.length===10?'full':'trial';
  const importSettings=useCallback((silent=false)=>{
    try {
      const item=JSON.parse(sessionStorage.getItem('cs2:trial')||'null');
      if(item && validSettings(item.dpi,item.sens) && Date.now()-item.at<600000){
        if(!assessment && validSettings(item.dpi,item.candidate)){
          const difference=100*(item.candidate/item.sens-1);
          setCustom(difference);setDelta(difference);
        }
        setDpi(String(item.dpi));setSens(String(+item.sens.toFixed(5)));
        setMessage(t('Converted value loaded. Check your hardware DPI.','已载入换算值，请确认鼠标 DPI。'));return;
      }
    }catch{}
    if(!silent)setMessage(t('No recent conversion. Enter your values manually.','没有近期换算，请手动输入。'));
  },[assessment,t]);
  useEffect(()=>{
    if(assessment)return;
    const id=window.setTimeout(()=>importSettings(true),0);
    return ()=>window.clearTimeout(id);
  },[assessment,importSettings]);
  function start(full=false){
    if(!valid || (full&&!isPro))return;
    if(!assessment && !full && !validSettings(+dpi,+sens*(1+delta/100))){
      setMessage(t('Choose a comparison inside the supported range.','对照值超出范围，请换一档。'));return;
    }
    try{sessionStorage.removeItem('cs2:trial')}catch{}
    const kind=assessment?'assessment':full?'full':'trial';
    setSequence(plan(+sens,kind,delta));setSamples([]);setMessage('');
    trackEvent('trial_started',{kind,flow_version:3});
  }
  const done=useCallback((s:Sample)=>{
    setSamples(old=>[...old,s]);
    if(samples.length+1===sequence.length){
      trackEvent('trial_finished',{kind:mode,flow_version:3});
      if([...samples,s].every(x=>x.task==='tracking'||x.attempts>=20))
        trackEvent('trial_valid',{kind:mode,flow_version:3});
    }
  },[samples,sequence.length,mode]);
  const baseline=samples.find(s=>s.sens===+sens), candidate=samples.find(s=>s.sens!==+sens);
  const conclusion=baseline&&candidate?compare(baseline,candidate):'insufficient';
  const verdict={
    insufficient:t('Collect at least 20 clicks per setting. Keep your original for now.','每档至少 20 次点击，请保留原值并补测。'),
    candidate:t('The alternate was more accurate without losing pace. Repeat with fresh targets before switching.','候选档准度更高且速度未降，换新目标复核后再决定。'),
    baseline:t('Your original was more accurate without losing pace. Keep it.','原档准度更高且速度未降，保留原值。'),
    close:t('Within 3 percentage points. Keep your original.','相差不到 3 个百分点，保留原值。'),
    tradeoff:t('Accuracy and pace disagree. Keep your original and repeat.','速度和准确率存在取舍，保留原值并复测。')
  };
  const winner=consistentChoice(samples,+sens);
  const name=(s:Stage)=>labels[s.task][zh?1:0];
  return <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5 text-white sm:p-8">
    {!sequence.length && !assessment && <DiagnosisOffer/>}
    {!sequence.length ? <>
      <h2 className="text-xl font-bold">{t('Your current CS2 setup','你当前的 CS2 设置')}</h2>
      <div className="my-5 grid gap-4 sm:grid-cols-3">
        <label>Mouse DPI<input type="number" min="100" max="32000" className={input} value={dpi} onChange={e=>setDpi(e.target.value)}/></label>
        <label>{t('CS2 sensitivity','CS2 灵敏度')}<input type="number" min="0.05" max="20" step="any" className={input} value={sens} onChange={e=>{setSens(e.target.value);if(custom!==null){setCustom(null);setDelta(-5)}}}/></label>
        {!assessment && <label>{t('Compare with','对照档')}<select className={input} value={delta} onChange={e=>setDelta(+e.target.value)}>{custom!==null&&<option value={custom}>{t('Converted','换算值')} · {custom.toFixed(2)}%</option>}{[-10,-5,5,10].map(v=><option key={v} value={v}>{v>0?'+':''}{v}%</option>)}</select></label>}
      </div>
      <p role="status" className="mb-4 text-sky-300">{valid ? Math.round(+dpi * +sens)+' eDPI · '+(360*2.54/(+dpi*+sens*.022)).toFixed(2)+' cm/360' : t('Enter 100–32000 DPI and 0.05–20 sensitivity.','请输入 100–32000 DPI 和 0.05–20 灵敏度。')} {message}</p>
      <p className="mb-5 text-slate-300">{t('Use a desktop mouse. Match your physical DPI to the input. Browser movement is a relative simulation. Your saved settings will stay unchanged.','请使用桌面鼠标，实际 DPI 应与输入一致。浏览器仅模拟相对变化，不修改已保存设置。')}</p>
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={!valid} onClick={()=>start()} className={button}>{assessment?t('Start six checks','开始六项检测'):t('Compare two settings free','免费对照两档')}</button>
        {isPro&&!assessment&&<button disabled={!valid} className={button} onClick={()=>start(true)}>{t('Pro · Five settings × 2','Pro · 五档两轮')}</button>}
        <button onClick={()=>importSettings()} className="text-blue-300 underline">{t('Load recent conversion','载入近期换算')}</button>
      </div>
    </> : current ? <>
      <p className="text-blue-300">{samples.length+1} / {sequence.length} · {name(current)}</p>
      <h2 className="mt-2 text-xl font-bold">{current.task==='tracking'?t('Follow the moving circle. No clicks needed.','跟随移动圆靶，无需点击。'):t('Move the white cross onto each circle. Click once.','移动白色准星对准圆靶，单击一次。')}</h2>
      <AimCheckField key={samples.length} stage={current} done={done} zh={zh}/>
    </> : <div role="status">
      <h2 className="text-xl font-bold">{t('Your comparison','你的对照结果')}</h2>
      <p className="my-4 text-blue-200">{assessment?t('Compare the same skill on your next run. Time on target is measured separately.','下轮请对照相同项目，在靶时间单独计算。'):mode==='trial'?verdict[conclusion]:winner?t('Consistent candidate for a retest: ','两轮一致，值得复测的候选值为 ')+winner.toFixed(4):t('No consistent winner. Keep your original.','两轮没有一致优势，保留原值。')}</p>
      <div className="divide-y divide-slate-700">{samples.map((s,i)=><div className="flex flex-wrap items-center justify-between gap-3 py-3" key={i}>
        <strong>{i+1} · {assessment?name(s):s.sens.toFixed(4)+(s.sens===+sens?t(' · Original',' · 原档'):'')}</strong>
        <span>{s.accuracy.toFixed(1)}% {s.task==='tracking'?t('on target','在靶'):` · ${s.hits}/${s.attempts} · ${s.pace.toFixed(0)}/min · ${s.time} ms`}</span>
        {s.task!=='tracking' && s.attempts<20 && <span className="text-amber-300">{t('Small sample','样本不足')}</span>}
        {assessment&&<Link className="text-blue-300 underline" href={'/play/'+actions[s.task]}>{t('Practice','复练')}</Link>}
      </div>)}</div>
      {mode==='trial' && conclusion!=='insufficient' && <DiagnosisOffer dpi={+dpi} sens={+sens}/>}
      <button className={button} onClick={()=>start(mode==='full')}>{t('Repeat','重新测量')}</button>
    </div>}
    {!!sequence.length && <button className="mt-5 block text-slate-300 underline" onClick={()=>{setSamples([]);setSequence([])}}>{t('Back to original settings','返回原设置')}</button>}
  </section>
}
