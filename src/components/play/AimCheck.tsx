'use client';
import Link from 'next/link';
import {useCallback,useState,useEffect,useRef} from 'react';
import {useI18n} from '@/lib/i18n';
import {useEntitlements} from '@/lib/entitlements/context';
import {trackEvent} from '@/lib/analytics';
import {challengeFromHash,challengeHash,challengeStage,type Task,compare,replaceRound,sufficient,minimumClicks,consistentChoice,plan,validSettings,type Stage,type Sample} from '@/lib/aim-check';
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
  const [redo,setRedo]=useState<number|null>(null);
  const offerSeen=useRef(false);
  const [entry,setEntry]=useState('');
  useEffect(()=>{
    const init=window.setTimeout(()=>{
      const route=location.hash.slice(1);
      if(['quick-flicking','quick-gridshot','quick-tracking','pricing','match'].includes(route))setEntry(route);
    },0);
    return ()=>clearTimeout(init);
  },[]);
  const [practice,setPractice]=useState<Task|null>(null);
  const [invite,setInvite]=useState<Task|null>(null);
  const [repeated,setRepeated]=useState(false);
  const seenInvite=useRef<Task|null>(null);
  useEffect(()=>{
    if(!assessment)return;
    const read=()=>{
      const value=challengeFromHash(window.location.hash);
      setInvite(value);
      if(value && seenInvite.current!==value){
        seenInvite.current=value;
        trackEvent('challenge_open',{mode:value,flow_version:4});
      }
    };
    const id=window.setTimeout(read,0);
    window.addEventListener('hashchange',read);
    return ()=>{window.clearTimeout(id);window.removeEventListener('hashchange',read)};
  },[assessment]);
  function openPractice(task:Task){
    trackEvent('problem_selected',{kind:mode,mode:task,reason:'practice',flow_version:4});
    setPractice(task);
  }
  const [roundKey,setRoundKey]=useState(0);
  const index=redo??samples.length;
  const current=sequence[index], valid=validSettings(+dpi,+sens);
  const mode=assessment?'assessment':sequence.length===10?'full':'trial';
  const importSettings=useCallback((silent=false)=>{
    try {
      const item=JSON.parse(sessionStorage.getItem('cs2:trial')||'null');
      if(item && validSettings(item.dpi,item.sens) && item.at<=Date.now() && Date.now()-item.at<600000){
        setCustom(null);setDelta(-5);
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
    if(sequence.length)return;
    const id=window.setTimeout(()=>importSettings(true),0);
    return ()=>window.clearTimeout(id);
  },[sequence.length,importSettings]);
  function start(full=false){
    if(!valid || (full&&!isPro))return;
    if(!assessment && !full && !validSettings(+dpi,+sens*(1+delta/100))){
      setMessage(t('Choose a comparison inside the supported range.','对照值超出范围，请换一档。'));return;
    }
    try{sessionStorage.removeItem('cs2:trial')}catch{}
    const kind=assessment?'assessment':full?'full':'trial';
    setRedo(null);offerSeen.current=false;
    setRepeated(samples.length>0);
    if(samples.length)trackEvent('free_retry_start',{kind,reason:'full_repeat',flow_version:4});
    setSequence(plan(+sens,kind,delta));setSamples([]);setMessage('');
    trackEvent('trial_started',{kind,reason:entry||'direct',flow_version:5});
  }
  function done(s:Sample){
    const next=redo===null?[...samples,s]:replaceRound(samples,redo,s);
    if(next===samples)return;
    const props={kind:mode,mode:s.task,step:index+1,flow_version:4} as const;
    const bucket=s.task==='tracking'?'time':s.attempts>=20?'20_plus':s.attempts>=15?'15_19':'1_14';
    trackEvent('trial_round_done',{...props,bucket});
    if(redo!==null)trackEvent('free_retry_done',{...props,bucket});
    if(!sufficient(s))trackEvent('trial_short_sample',{...props,bucket});
    if(next.length===sequence.length){
      if(redo===null&&repeated)trackEvent('free_retry_done',{kind:mode,reason:'full_repeat',flow_version:4});
      if(redo===null)trackEvent('trial_finished',{kind:mode,flow_version:4});
      if(next.every(sufficient))trackEvent('trial_valid',{kind:mode,reason:entry||'direct',flow_version:5});
    }
    setSamples(next);setRedo(null);
  }
  const missing=samples.findIndex(s=>!sufficient(s));
  function retry(index:number){
    trackEvent('free_retry_start',{kind:mode,step:index+1,reason:'short_sample',flow_version:4});
    setRedo(index);setRoundKey(k=>k+1);
  }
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
  const original=samples.filter(s=>s.task!=='tracking'&&s.sens===+sens);
  const focus=original.slice().sort((a,b)=>(b.attempts-b.hits)-(a.attempts-a.hits))[0];
  const turn=samples.find(s=>s.task==='tracking');
  const switchTest=samples.find(s=>s.task==='switch');
  const timing=samples.find(s=>s.task==='timing');
  const misses=focus?focus.attempts-focus.hits:0;
  return <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5 text-white sm:p-8">
    {practice?<Practice task={practice} sens={+sens} zh={zh} onBack={()=>setPractice(null)}/>:<>
    {!sequence.length && !assessment && <DiagnosisOffer/>}
    {!sequence.length ? <>
      <h2 className="text-xl font-bold">{t('Your current CS2 setup','你当前的 CS2 设置')}</h2>
      {entry&&<p className="mt-3 rounded-lg bg-sky-950 p-3 text-sky-100">{entry==='quick-tracking'?t('Watch time on target in check four. Keep the same starting settings.','重点看第四项的在靶时间，保持原有设置。'):entry==='quick-gridshot'?t('Look at target switching and click timing in checks five and six.','重点看第五项切靶和第六项点击时机。'):entry==='quick-flicking'?t('Compare the first click at two settings. Watch pace as well as hits.','用两档灵敏度对照首击，同时检查速度和命中。'):t('Start free. Check your result before deciding whether to pay.','先免费试测，看过结果再决定是否付费。')}</p>}
      <div className="my-5 grid gap-4 sm:grid-cols-3">
        <label>Mouse DPI<input type="number" min="100" max="32000" className={input} value={dpi} onChange={e=>setDpi(e.target.value)}/></label>
        <label>{t('CS2 sensitivity','CS2 灵敏度')}<input type="number" min="0.05" max="20" step="any" className={input} value={sens} onChange={e=>{setSens(e.target.value);if(custom!==null){setCustom(null);setDelta(-5)}}}/></label>
        {!assessment && <label>{t('Compare with','对照档')}<select className={input} value={delta} onChange={e=>setDelta(+e.target.value)}>{custom!==null&&<option value={custom}>{t('Converted','换算值')} · {custom.toFixed(2)}%</option>}{[-10,-5,5,10].map(v=><option key={v} value={v}>{v>0?'+':''}{v}%</option>)}</select></label>}
      </div>
      <p role="status" className="mb-4 text-sky-300">{valid ? Math.round(+dpi * +sens)+' eDPI · '+(360*2.54/(+dpi*+sens*.022)).toFixed(2)+' cm/360' : t('Enter 100–32000 DPI and 0.05–20 sensitivity.','请输入 100–32000 DPI 和 0.05–20 灵敏度。')} {message}</p>
      <p className="mb-5 text-slate-300">{t('Use a desktop mouse. Match your physical DPI to the input. Browser movement is a relative simulation. Your saved settings will stay unchanged.','请使用桌面鼠标，实际 DPI 应与输入一致。浏览器仅模拟相对变化，不修改已保存设置。')}</p>
      <div className="flex flex-wrap items-center gap-4">
        {invite&&<button disabled={!valid} className={button} onClick={()=>openPractice(invite)}>{t('Play shared drill','挑战同题')} · {labels[invite][zh?1:0]} · 30s</button>}
        <button disabled={!valid} onClick={()=>start()} className={button}>{assessment?t('Start six checks','开始六项检测'):t('Compare two settings free','免费对照两档')}</button>
        {isPro&&!assessment&&<button disabled={!valid} className={button} onClick={()=>start(true)}>{t('Pro · Five settings × 2','Pro · 五档两轮')}</button>}
        <button onClick={()=>importSettings()} className="text-blue-300 underline">{t('Load recent conversion','载入近期换算')}</button>
      </div>
    </> : current ? <>
      <p className="text-blue-300">{index+1} / {sequence.length} · {name(current)}</p>
      <h2 className="mt-2 text-xl font-bold">{current.task==='tracking'?t('Follow the moving circle. No clicks needed.','跟随移动圆靶，无需点击。'):t('Move the white cross onto each circle. Click once.','移动白色准星对准圆靶，单击一次。')}</h2>
      {current.task!=='tracking'&&<p className="mt-2 text-sky-200">{t('Aim for at least 20 deliberate clicks. A miss counts. Finish the timer.','每段至少认真点击 20 次，未命中也算。请完成整段。')}</p>}
      {redo!==null&&<p className="mt-2 text-amber-200">{t('Same targets and time. Only this round will be replaced.','目标和时长不变，仅替换本段，其余结果保留。')}</p>}
      <AimCheckField key={index+'-'+roundKey} stage={current} done={done} zh={zh} checkMode={mode}/>
      {redo!==null&&<button className="mt-3 underline" onClick={()=>setRedo(null)}>{t('Return to partial results','返回已有结果')}</button>}
    </> : <div role="status">
      <h2 className="text-xl font-bold">{t('Your comparison','你的对照结果')}</h2>
      <p className="my-4 text-blue-200">{assessment?t('Compare the same skill on your next run. Time on target is measured separately.','下轮请对照相同项目，在靶时间单独计算。'):mode==='trial'?verdict[conclusion]:winner?t('Consistent candidate for a retest: ','两轮一致，值得复测的候选值为 ')+winner.toFixed(4):t('No consistent winner. Keep your original.','两轮没有一致优势，保留原值。')}</p>
      {missing<0&&mode!=='full'&&<>
        {focus&&<div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl bg-emerald-950/60 p-4">
          <p className="grow text-emerald-100">{name(focus)} · {focus.attempts} {t('attempts','次尝试')} · {misses} {t('misses','次未命中')}. {misses?t('Repeat on the same setting to check consistency.','先用原档复练，看失误能否重现。'):t('Keep this setting and check again on new targets.','保留原设置，换新目标再验证。')}</p>
          <button onClick={()=>openPractice(focus.task)} className="font-semibold text-emerald-200 underline">{t('Practice original setting free · 30s','原档免费专项 · 30 秒')}</button>
        </div>}
        <div data-result-evidence className="my-3 rounded-xl border border-sky-800 px-4 py-3">
          <h3 className="font-bold">{t('What your free test establishes','本次免费测试能说明什么')}</h3>
          {!assessment&&baseline&&candidate&&<p className="mt-1 text-blue-100">
            {t('First clicks at ','首击对照 ')}{baseline.sens.toFixed(4)} → {candidate.sens.toFixed(4)} · {t('accuracy change','命中率变化')} {Number((candidate.accuracy-baseline.accuracy).toFixed(1))} {t('percentage points','个百分点')} · {t('hits per minute change','每分钟命中数变化')} {Number((candidate.pace-baseline.pace).toFixed(1))}/min.
            {' '}{t('One pair cannot tell you whether that gap will repeat at other settings.','仅测一组，还无法判断这段差距在其他档位能否重现。')}
          </p>}
          {assessment&&turn&&switchTest&&timing&&<p className="mt-1 text-blue-100">
            {t('Time on target','在靶时间')} {turn.accuracy.toFixed(1)}% · {t('switch hits','切靶命中')} {switchTest.hits}/{switchTest.attempts} · {t('timing hits','时机命中')} {timing.hits}/{timing.attempts}.
            {' '}{t('All six used one sensitivity. To test a settings change, compare first clicks separately.','六项都用了同一档。要判断换档是否有效，需单独对照首击。')}
          </p>}
        </div>
        <DiagnosisOffer dpi={+dpi} sens={+sens} source={mode} impression={offerSeen} entry={entry}/>
      </>}
      {missing>=0&&<div className="my-4 rounded-xl border border-amber-600/60 bg-amber-950/40 p-4">
        <h3 className="font-bold">{t('Keep your completed rounds','已完成的合格轮次已保留')}</h3>
        <p className="my-2">{t('Round ','第 ')}{missing+1}{t(' needs ',' 轮还差 ')}{minimumClicks-samples[missing].attempts}{t(' more clicks to qualify. Repeat that full round. Counts do not carry over.',' 次点击。请重做这一整轮，前后次数不累加。')}</p>
        <button className={button} onClick={()=>retry(missing)}>{t('Retry only round ','仅补测第 ')}{missing+1}{zh?' 轮':''}</button>
      </div>}
      <div className="divide-y divide-slate-700">{samples.map((s,i)=><div className="flex flex-wrap items-center justify-between gap-3 py-3" key={i}>
        <strong>{i+1} · {assessment?name(s):missing>=0?t('Hidden setting','隐藏档位'):s.sens.toFixed(4)+(s.sens===+sens?t(' · Original',' · 原档'):'')}</strong>
        <span>{s.accuracy.toFixed(1)}% {s.task==='tracking'?t('on target','在靶'):` · ${s.hits}/${s.attempts} · ${s.pace.toFixed(0)}/min · ${s.time} ms`}</span>
        {s.task!=='tracking' && s.attempts<20 && <span className="text-amber-300">{t('Small sample','样本不足')}</span>}
        {assessment&&sufficient(s)&&<button type="button" onClick={()=>openPractice(s.task)} className="py-2 font-bold text-emerald-300 underline">{t('Practice free · 30s','免费专项 · 30 秒')}</button>}
        {assessment&&<Link className="text-blue-300 underline" href={'/play/'+actions[s.task]}>{t('Practice','复练')}</Link>}
      </div>)}</div>
      {missing<0 && mode!=='full' && <div className="my-5">
        {assessment&&<Link href="/tools/sensitivity-finder" className="mt-2 block text-blue-200 underline" onClick={()=>{
          try{sessionStorage.setItem('cs2:trial',JSON.stringify({at:Date.now(),dpi:+dpi,sens:+sens}))}catch{}
          trackEvent('problem_selected',{kind:mode,reason:'compare_free',flow_version:4});
        }}>{t('Compare two settings free','免费比较两档')}</Link>}

      </div>}
      <button className={button} onClick={()=>start(mode==='full')}>{t('Repeat','重新测量')}</button>
    </div>}
    {!!sequence.length && <button className="mt-5 block text-slate-300 underline" onClick={()=>{setSamples([]);setSequence([]);setRedo(null);offerSeen.current=false}}>{t('Back to original settings','返回原设置')}</button>}
    </>}
  </section>
}

function Practice({task,sens,zh,onBack}:{task:Task;sens:number;zh:boolean;onBack:()=>void}){
  const t=(en:string,cn:string)=>zh?cn:en;
  const [stage]=useState(()=>challengeStage(task,sens));
  const [last,setLast]=useState<Sample|null>(null);
  const [row,setRow]=useState<Sample|null>(null);
  const [copy,setCopy]=useState('');
  const box=useRef<HTMLDivElement>(null);
  useEffect(()=>{box.current?.scrollIntoView({block:'center'})},[row]);
  const done=useCallback((run:Sample)=>{
    setRow(run);
    if(sufficient(run))trackEvent('challenge_complete',{mode:task,flow_version:4});
    else trackEvent('trial_short_sample',{mode:task,kind:'practice',flow_version:4});
  },[task]);
  const cue={
    precision:t('Watch the center through the click.','看到准星停住再按下。'),
    wide:t('Ease off before the far edge.','到达远端边缘前减速。'),
    micro:t('Finish each short correction before clicking.','每次小幅调整到位再点击。'),
    switch:t('Move from the last landing to the next circle.','从上一次落点移向下一个圆靶。'),
    timing:t('Wait for each circle. Early clicks are ignored.','等圆靶出现，提前点击不计。'),
    tracking:t('Stay on the moving circle without clicking.','跟住移动圆靶，无需点击。')
  };
  const outcome=(s:Sample)=>s.accuracy.toFixed(1)+'% '+(task==='tracking'?t('on target','在靶'):s.hits+'/'+s.attempts+' · '+s.pace.toFixed(0)+'/min');
  const url='https://www.cs2practice.com/play/aim-assessment'+challengeHash(task);
  return <div ref={box} className="space-y-3">
    <h2 className="text-xl font-bold">{labels[task][zh?1:0]} · 30s · v1</h2>
    <p>{cue[task]} {task!=='tracking'&&t('Make at least 20 deliberate clicks.','至少完成 20 次有效点击。')}</p>
    {row?<div role="status">
      <p>{t('This round','本轮')} · {outcome(row)}</p>
      {last&&<p>{t('Previous valid round','上次合格结果')} · {outcome(last)}</p>}
      {!sufficient(row)&&<p className="text-amber-200">{t('Too few clicks to compare. Try the full 30 seconds again.','样本不足，请重新完成 30 秒。')}</p>}
      <button type="button" className={button+' mt-3'} onClick={()=>{if(sufficient(row))setLast(row);setRow(null)}}>{t('Repeat same drill','再做同题')}</button>
    </div>:<AimCheckField stage={stage} done={done} zh={zh} checkMode="practice"/>}
    <p className="text-sm text-slate-300">{t('Share the same 30-second sequence. Your settings, scores and account stay private. Use a desktop mouse to play.','分享相同的 30 秒题组，不含设置、成绩或账号。请用桌面鼠标练习。')}</p>
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className="py-2 text-blue-200 underline" onClick={async()=>{
        try{await navigator.clipboard.writeText(url);setCopy(t('Copied','已复制'));trackEvent('challenge_copy',{mode:task,flow_version:4})}
        catch{setCopy(url)}
      }}>{t('Copy challenge link','复制同题链接')}</button>
      <button type="button" className="py-2 text-slate-200 underline" onClick={onBack}>{t('Leave drill','退出专项')}</button>
    </div>
    <p role="status" className="break-all">{copy}</p>
  </div>;
}
