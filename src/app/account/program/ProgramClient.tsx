'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { useGameStore } from '@/store/game-store';
import GameCanvas from '@/components/game/GameCanvas';
import { buildTrainingComparisonKey } from '@/lib/training-comparison';
import { AIM_ENGINE_VERSION, SCORING_VERSION } from '@/lib/game/runtime';
import { sensitivityToAngularDegrees } from '@/lib/sensitivity';
import { trackEvent } from '@/lib/analytics';
import type { PersonalProgram, ProgramTask } from '@/lib/personal-program';
import { restoreProgramSensitivity } from '@/lib/personal-program';
import type { TrainingType, TrainingResult, GameSettings, TrainingConfig } from '@/types/game';

type ResponseData = { program?:PersonalProgram; saved?:boolean; finished?:boolean; truncated?:boolean; error?:string };
export default function ProgramClient() {
  const {locale} = useI18n(); const zh=locale==='zh'; const text=(en:string,cn:string)=>zh?cn:en;
  const [mode,setMode] = useState<TrainingType>('flicking');
  const [data,setData] = useState<ResponseData|null>(null);
  const [busy,setBusy] = useState(false); const [error,setError]=useState('');
  const [running,setRunning]=useState<ProgramTask|null>(null); const [status,setStatus]=useState('');
  const [syncConsent,setSyncConsent]=useState(false);
  const original=useRef<{settings:GameSettings;config:TrainingConfig}|null>(null);
  const requestId=useRef(0);
  const refresh=useCallback(async (create=false) => {
    const id=++requestId.current; setBusy(true); setError('');
    try {
      const res=await fetch(`/api/personal-program?mode=${mode}`,{method:create?'POST':'GET',cache:'no-store'});
      const body=await res.json() as ResponseData;
      if(id!==requestId.current)return;
      if(!res.ok) { setError(body.error??'unavailable'); return; }
      setData(body);
      if(create)trackEvent('personal_program_created',{mode,version:'personal-v1'});
    } catch {if(id===requestId.current)setError('network_error');}
    finally {if(id===requestId.current)setBusy(false);}
  },[mode]);
  useEffect(()=>{const counter=requestId;void refresh();return()=>{counter.current++;};},[refresh]);
  useEffect(()=>()=>{if(original.current){useGameStore.getState().updateSettings(original.current.settings);useGameStore.getState().updateTrainingConfig(original.current.config);}},[]);
  const program=data?.program;
  function leave() {
    setRunning(null);
    if(original.current){useGameStore.getState().updateSettings(original.current.settings);useGameStore.getState().updateTrainingConfig(original.current.config);original.current=null;}
    void refresh();
  }
  function launch(task:ProgramTask) {
    if(!syncConsent){setError(text('Agree to program-only cloud sync before starting.','开始前请同意仅同步本计划内的训练。'));return;}
    const base=program?.baseline; const profile=base?.sensitivityProfile;
    if(!base||!profile)return;
    const sensitivity=restoreProgramSensitivity(base);
    if(!sensitivity){setError('invalid_sensitivity_snapshot');return;}
    const key=buildTrainingComparisonKey({trainingType:mode,config:task.config,duration:task.config.duration,inputMode:base.inputMode,aimEngine:'angular',engineVersion:AIM_ENGINE_VERSION,scoringVersion:SCORING_VERSION[mode],sensitivityFactor:sensitivityToAngularDegrees(sensitivity)});
    if(key!==task.comparisonKey){setError('engine_or_calibration_changed: create a new matching baseline');return;}
    const store=useGameStore.getState();original.current={settings:store.settings,config:store.trainingConfig};
    store.updateSettings({sensitivity});store.updateTrainingConfig({...task.config,difficultyLevel:'custom'});
    setStatus('');setRunning(task);trackEvent('personal_program_task_start',{mode,day:task.day,kind:task.kind,version:'personal-v1'});
  }
  const complete=useCallback(async(result:TrainingResult)=>{
    try {
      const res=await fetch('/api/sync/runs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({runs:[result]})});
      if(!res.ok)throw new Error('sync_failed');
      const receipt=await res.json() as {synced?:number;existing?:number;failed?:number};
      if(receipt.failed!==0 || (receipt.synced??0)+(receipt.existing??0)<1)throw new Error('run_not_saved');
      setStatus(result.comparisonKey===running?.comparisonKey && result.runValidity==='valid'
        ? (locale==='zh'?'已同步，返回计划核对任务计数。':'Synced. Return to the plan to verify task credit.')
        : (locale==='zh'?'记录已同步，但输入或有效性不符合任务条件，不计为完成。':'Synced, but input/validity differs from the task; it will not count as completion.'));
      trackEvent('personal_program_run_saved',{mode:result.trainingType,matching:result.comparisonKey===running?.comparisonKey,version:'personal-v1'});
    }catch{setStatus(locale==='zh'?'云同步失败，本地记录仍保留。请在账户同步后刷新计划；暂不计为完成。':'Cloud sync failed; the local record remains. Sync from Account and reload before counting completion.');}
  },[running,locale]);
  const signalNames={baseline:text('Build a baseline','建立基线'),'click-control':text('Missed-click control','空枪控制'),'target-window':text('Target expiry pressure','目标过期压力'),'tracking-control':text('Sustained target coverage','持续目标覆盖'),consolidate:text('Consolidate your current setup','巩固当前配置')};
  const instruction = program?.signal==='click-control' ? text('Use the larger target to practice landing before clicking. Keep the same pace and return to the original target size for the retest.','用较大的目标练习落点确认后点击，保持节奏；复测回到原目标大小。')
    : program?.signal==='target-window' ? text('The extra target time gives you room to complete acquisition. Try to reduce expirations without adding missed clicks; retest with the original window.','额外停留时间给目标获取留出空间；练习减少过期目标而不增加空枪，复测恢复原停留时间。')
    : program?.signal==='tracking-control' ? text('Follow continuously at the prescribed speed while holding input. Compare coverage, not isolated easy moments; retest at the original speed.','按指定速度持续按住输入并跟随目标，比较持续覆盖而非只挑容易时刻；复测回到原速度。')
    : text('Keep controlled execution. A harder parameter is offered only after repeated high-control runs; the original setting remains the retest condition.','保持受控动作。只有多轮表现稳定时才尝试单参数加难，原配置仍用于复测。');
  return <div className="space-y-6 text-gray-300">
    {running ? <><button className="rounded-lg bg-gray-700 px-4 py-2 text-white" onClick={leave}>{text('Return to plan and restore previous settings','返回计划并恢复原设置')}</button><p role="status">{status}</p><p>{text('Required input mode','要求输入方式')}: {program?.baseline?.inputMode}. {text('A different mode will not earn task credit.','输入方式不符时不会计入任务。')}</p><div className="relative h-[65vh] min-h-96"><GameCanvas key={running.id} trainingType={mode} onComplete={complete}/></div></> : <>
      <div className="flex flex-wrap gap-3"><label>{text('Focus mode','专项模式')} <select disabled={busy} className="rounded bg-gray-800 p-2 text-white" value={mode} onChange={e=>{setData(null);setMode(e.target.value as TrainingType);}}>{['flicking','tracking','gridshot'].map(m=><option key={m}>{m}</option>)}</select></label><button disabled={busy} onClick={()=>refresh()} className="rounded bg-gray-700 px-4 py-2">{text('Refresh synced history','刷新云端记录')}</button></div>
      <p>{text('Uses up to 500 cloud-synced runs within 90 days. Plans preserve their baseline for seven days; local-only records must be synced first.','使用近 90 天内最多 500 条云记录。7 日计划固定基线；仅在本地的记录需先同步。')}</p>
      {error&&<p role="alert" className="rounded border border-amber-500 p-4">{text('Program unavailable. No missing data is treated as zero.','计划暂不可用，不会把缺失数据当成零。')} {error}</p>}
      {busy&&<p role="status">{text('Loading…','正在加载…')}</p>}
      {!busy&&program&&<>
        <section className="space-y-3 rounded-xl border border-blue-500/30 bg-gray-900 p-5"><h2 className="text-xl font-bold text-white">{signalNames[program.signal]}</h2><p>{program.baselineCount} {text('matching baseline runs across','次同条件基线，跨')} {program.baselineDays} {text('UTC days','个 UTC 日期')} · {program.excludedRuns} {text('excluded records','条记录不符合条件')}</p>
          {!program.tasks.length?<><p>{text('Complete at least three valid runs on two dates with identical settings and raw/standard pointer lock. Tracking also requires holding input for at least 60% of the run. Missing detailed metrics or sensitivity snapshots require fresh runs.','请跨两个日期完成至少三轮同配置有效训练，使用 raw 或普通鼠标锁定。Tracking 按住输入需覆盖至少 60% 时长。缺少详细指标或灵敏度快照时需重新训练。')}</p><Link className="text-blue-400 underline" href={`/play/${mode}`}>{text('Build free baseline','建立免费基线')}</Link></>:<>
            <p>{text('Baseline accuracy','基线准确率')}: {program.evidence?.accuracy.toFixed(1)}%{program.evidence?.expiryRate!==null&&program.evidence?.expiryRate!==undefined?` · ${text('expired targets','过期目标')} ${(program.evidence.expiryRate*100).toFixed(1)}%`:''}</p>
            <p>{program.adjustment?`${program.adjustment.field}: ${program.adjustment.from} → ${program.adjustment.to}`:text('Keep the existing task settings.','保持当前任务配置。')}</p>
            <p>{program.adjustment?instruction:text('No safe one-step adjustment is available at this setting. Keep the original configuration and focus on controlled execution.','当前配置没有可用的单步调整；保持原配置，优先练习受控动作。')}</p>
            {program.evidence?.missedClickRate!==null&&program.evidence?.missedClickRate!==undefined&&<p>{text('Missed-click share','空枪占点击比例')}: {(program.evidence.missedClickRate*100).toFixed(1)}%</p>}
            {program.evidence?.activeFraction!==null&&program.evidence?.activeFraction!==undefined&&<p>{text('Held-input share of run','按住输入占训练时长')}: {(program.evidence.activeFraction*100).toFixed(1)}%</p>}
            <p className="text-sm text-amber-200">{text('Rule-based coaching: 20% miss/expiry and 72% coverage cutoffs are product heuristics, not validated population norms. We do not infer overshoot, rank or real-match performance.','规则教练：20% 空枪/过期、72% 覆盖阈值是产品启发式规则，不是人群标准。不会据此推断过冲、段位或实战表现。')}</p>
            {!data?.saved&&<button disabled={busy} onClick={()=>refresh(true)} className="rounded bg-blue-600 px-5 py-3 font-semibold text-white">{text('Save and start this 7-day program','保存并开始这份 7 日计划')}</button>}
          </>}
        </section>
        {data?.saved&&<label className="flex items-start gap-3 rounded-lg border border-gray-700 p-4"><input type="checkbox" checked={syncConsent} onChange={e=>setSyncConsent(e.target.checked)} className="mt-1"/><span>{text('I agree to sync runs started in this program to my account. This does not enable global auto-sync.','我同意将本计划内启动的训练同步到账户。这不会开启全局自动同步。')}</span></label>}
        {data?.saved&&<section className="space-y-3"><h2 className="text-xl font-bold text-white">{text('Your executable schedule','可执行训练安排')}</h2>{program.tasks.map(task=><div key={task.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-700 p-4"><div><h3 className="font-semibold text-white">{task.date} · {text('Day','第')} {task.day} · {task.kind}</h3><p className="text-sm">{task.kind==='rest'?text('Rest; no training required','休息，不要求训练'):`${task.completed}/${task.required} · ${task.config.duration}s · ${task.config.targetSize} · ${task.config.speed??task.config.targetLifetimeMs}`}</p></div>{task.kind!=='rest'&&<button disabled={busy||task.date!==new Date().toISOString().slice(0,10)} className="rounded bg-blue-600 px-4 py-2 font-semibold text-white disabled:bg-gray-700 disabled:text-gray-400" onClick={()=>launch(task)}>{text('Load and train','加载并训练')}</button>}</div>)}<p className="text-sm">{text('Only valid same-contract runs on the scheduled UTC date count. Missed dates are not backfilled; future tasks unlock on their date.','只有任务 UTC 日期内的同条件有效记录计数。缺席日期不补记完成，未来任务到期开放。')}</p></section>}
        {program.review&&<section className="rounded-xl border border-gray-700 p-5"><h2 className="text-xl font-bold text-white">{text('Same-condition reassessment','同条件复测')}</h2><p>{program.review.state} · {program.review.runs} {text('retest runs','次复测')}</p><p>{program.review.baselineAccuracy.toFixed(1)}% → {program.review.retestAccuracy===null?'—':`${program.review.retestAccuracy.toFixed(1)}%`} · {text('Score change','分数变化')}: {program.review.scoreChangePercent===null?'—':`${program.review.scoreChangePercent.toFixed(1)}%`}</p><p className="mt-2 text-sm">{text('At least three matching runs across both retest dates are needed. A gain here is drill-specific, not proof of CS2 improvement. Mixed results call for repeating the baseline, not automatically raising difficulty.','至少跨两个复测日期完成三轮同条件记录。改善仅限本练习，不证明 CS2 实战进步。结果混合时先重复基线，不自动加难。')}</p>{data.finished&&<button className="mt-3 rounded bg-blue-600 px-4 py-2" onClick={()=>refresh(true)}>{text('Build next cycle from current evidence','按当前证据建立下一周期')}</button>}</section>}
      </>}
      {data?.truncated&&<p className="text-amber-200">{text('More than 500 records exist; this view uses the latest 500 only.','记录超过 500 条，本页仅使用最新 500 条。')}</p>}
      <div className="flex gap-5"><Link className="text-blue-400 underline" href="/account">{text('Account and sync','账户与同步')}</Link><Link className="text-blue-400 underline" href="/account/report">{text('Weekly report','周报')}</Link><Link className="text-blue-400 underline" href="/tools/sensitivity-converter">{text('Sensitivity context','灵敏度配置参考')}</Link></div>
    </>}
  </div>;
}
