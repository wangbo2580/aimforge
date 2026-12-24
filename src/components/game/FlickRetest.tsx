'use client';

import { useEffect, useRef, useState } from 'react';
import { useEntitlements } from '@/lib/entitlements/context';
import { useAuthSession } from '@/components/analytics/AuthSessionTracker';
import { trackEvent } from '@/lib/analytics';
import { acquirePointerLock } from '@/lib/pointer-lock-request';
import { compareSet, readExercises, REPS, type Exercise } from '@/lib/game/flick-retest';
import { playRetest } from '@/lib/game/retest-canvas';

const btn = 'rounded-lg bg-violet-600 px-4 py-2 font-semibold text-white hover:bg-violet-500';
const quiet = 'rounded-lg border border-slate-600 px-3 py-2 text-slate-200';
const title = (x: Exercise) => ['→','↗','↑','↖','←','↙','↓','↘'][(Math.round(Math.atan2(x.dy,x.dx)*4/Math.PI)+8)%8]
  + ' ' + Math.hypot(x.dx,x.dy).toFixed(2)+'° · R '+x.radius.toFixed(1)+'° · '+x.limit+' ms';
const storageEvent = 'flick-library-change';

export default function FlickRetest({item, zh, number,replay=false}: {replay?:boolean;item?: Exercise; zh:boolean; number?:number}) {
  const { isPro, signedIn, loaded } = useEntitlements();
  const { user } = useAuthSession();
  const storage = loaded && signedIn && isPro && user ? 'flick-sets:v1:'+user.id : '';
  return <Drill replay={replay} key={storage} storage={storage} item={item} zh={zh} number={number}/>;
}

function Drill({storage,item,zh,number,replay}:{replay:boolean;storage:string;item?:Exercise;zh:boolean;number?:number}) {
  const t = (en:string,cn:string) => zh?cn:en;
  const [saved, setSaved] = useState<Exercise[]>([]);
  const [message, setMessage] = useState('');
  const [report, setReport] = useState<ReturnType<typeof compareSet>>(null);
  const [phase, setPhase] = useState<'ready'|'request'|'blocked'|'active'|'interrupted'>('ready');
  const [mode,setMode] = useState('');
  const modal = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef<AbortController | null>(null);
  const [current,setCurrent] = useState<Exercise | null>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!storage) return;
    function load() {
      try { setSaved(readExercises(localStorage.getItem(storage))); }
      catch { setMessage(zh?'本机存储不可用，仍可免费复练。':'Storage unavailable. Free practice still works.'); }
    }
    load();
    window.addEventListener(storageEvent,load);
    window.addEventListener('storage',load);
    return () => {
      window.removeEventListener(storageEvent,load);
      window.removeEventListener('storage',load);
    };
  }, [storage, zh]);

  useEffect(() => {
    const surface = canvas.current;
    function releaseLateLock() {
      if (!active.current && surface && document.pointerLockElement === surface) document.exitPointerLock();
    }
    document.addEventListener('pointerlockchange', releaseLateLock);
    return () => {
      document.removeEventListener('pointerlockchange', releaseLateLock);
      active.current?.abort();
      if (surface && document.pointerLockElement === surface) document.exitPointerLock();
    };
  }, []);
  useEffect(() => {
    const root = card.current;
    if (!root || !item || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(e=>e.isIntersecting)) return;
      trackEvent('flick_retry_view');
      observer.disconnect();
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [item]);

  function change(which: Exercise, remove: boolean) {
    if (!storage) return;
    try {
      const items = readExercises(localStorage.getItem(storage));
      const rest = items.filter(v=>JSON.stringify(v)!==JSON.stringify(which));
      if (!remove && rest.length >= 8) return setMessage(t('Remove one saved exercise first.','已收藏 8 组，请先移除一组。'));
      if (!remove) rest.unshift(which);
      if (rest.length) localStorage.setItem(storage,JSON.stringify(rest));
      else localStorage.removeItem(storage);
      window.dispatchEvent(new Event(storageEvent));
      setMessage(remove?t('Removed from this browser.','已从本机移除。'):t('Saved here. Resume below the first shot test.','已存到本机，可从首击测试下方继续。'));
      if (!remove) trackEvent('flick_retry_saved');
    } catch { setMessage(t('Could not write to this browser. Free practice still works.','本机无法存储，免费复练仍可使用。')); }
  }

  function close() {
    active.current?.abort();
    active.current=null;
    if (canvas.current && document.pointerLockElement === canvas.current) document.exitPointerLock();
    modal.current?.close();
    setPhase('ready');
  }
  function interrupt() {
    close();
    setPhase('interrupted');
  }
  async function run(exercise: Exercise, fallback=false) {
    const surface=canvas.current, dialog=modal.current;
    if (!surface || !dialog || active.current) return;
    if (window.matchMedia('(pointer: coarse) and (any-hover: none)').matches) {
      setMessage(t('Use a desktop mouse for this drill. You can still inspect the map.','请用桌面鼠标复练。你仍可查看本轮偏差图。'));
      return;
    }
    const controller = new AbortController();
    active.current=controller;
    setCurrent(exercise);
    setReport(null);
    setMessage('');
    setPhase('request');
    dialog.showModal();
    const lock = fallback ? 'none' : (await acquirePointerLock(surface,document,controller.signal)).mode;
    if (controller.signal.aborted) return;
    if (document.hidden || !document.hasFocus()) return interrupt();
    if (!fallback && (lock==='none' || document.pointerLockElement!==surface)) {
      close();
      setPhase('blocked');
      return;
    }
    setMode(fallback?t('Unlocked mouse','未锁定鼠标'):lock==='raw'?t('Raw mouse','原始输入'):t('Standard lock','标准锁定'));
    setPhase('active');
    const source = item && !replay?'round':'library';
    trackEvent('flick_retry_start',{source, input_mode:lock});
    playRetest(surface,exercise,zh,!fallback,controller.signal,rows=>{
      if (!rows) return interrupt();
      close();
      setReport(compareSet(rows));
      trackEvent('flick_retest_complete',{source,input_mode:lock});
    },()=>trackEvent('flick_retest_start',{source,input_mode:lock}));
  }

  if (!item && (!storage || (!saved.length && !message && !report))) return null;
  return <div ref={card} data-clarity-mask="true" className="space-y-3 rounded-xl border border-violet-400/30 bg-slate-950 p-4 text-left text-sm text-slate-200">
    <h3 className="text-lg font-bold text-white">{item?(replay?t('Saved target','已保存目标'):t('Retry this miss','复练这次失误'))+' #'+number:t('Saved flick drills · Pro','甩枪收藏 · Pro')}</h3>
    <p>{t('Six repeats, then six unseen angles at the same distance, size and time limit. Move the target onto the center cross and click once. Each flick resets to center.',
      '复练 6 次，再换 6 个陌生角度。保持距离、靶大小和限时。移动鼠标把目标对准中心十字后点击，每次自动回中。')}</p>
    {item ? <>
      <p>{title(item)} · {t('Free · desktop mouse','免费 · 桌面鼠标')}</p>
      <button type="button" className={btn} onClick={()=>run(item)}>{replay?t('Practice saved target →','复练已保存目标 →'):t('Practice this miss →','开始同类复练 →')}</button>
    </> : saved.map((v,i)=><div key={i} className="flex flex-wrap items-center gap-2">
      <span>{title(v)}</span>
      <button type="button" className={btn} onClick={()=>run(v)}>{t('Resume','继续复练')}</button>
      <button type="button" className={quiet} onClick={()=>change(v,true)}>{t('Remove','移除')}</button>
    </div>)}
    {phase==='blocked' && current && <div role="status" className="space-y-2 text-amber-200">
      <p>{t('Mouse lock unavailable. With an unlocked mouse, stay inside the canvas. Screen edges can limit movement. Use a desktop mouse.','无法锁定鼠标。备用方式请将桌面鼠标保持在画布内，屏幕边缘可能限制移动。')}</p>
      <button className={quiet} type="button" onClick={()=>run(current,true)}>{t('Use unlocked mouse','使用未锁定鼠标')}</button>
    </div>}
    {phase==='interrupted' && <p role="status">{t('Interrupted. No partial score was kept. Start again with the same window size.','本次中断，未保留部分成绩。请固定窗口尺寸后重试。')}</p>}
    <dialog ref={modal} aria-label={t('Flick practice','甩枪复练')} onCancel={e=>{e.preventDefault();interrupt();}}
      className="fixed inset-0 m-auto w-[94vw] max-w-5xl rounded-xl border border-violet-400/50 bg-slate-900 p-2 text-white backdrop:bg-black/90">
      <div className="flex items-center justify-between gap-2 p-2">
        <span>{phase==='request'?t('Requesting mouse lock…','正在请求鼠标锁定…'):mode} · {t('Esc to stop','Esc 退出')}</span>
        <button type="button" className={quiet} onClick={interrupt}>{t('Stop','停止')}</button>
      </div>
      <canvas ref={canvas} className="block h-[68vh] w-full cursor-crosshair bg-slate-950" aria-label={t('Center the target and click','对准中心后点击')}/>
    </dialog>
    {report && <div role="status" className="space-y-2 tabular-nums">
      <h4 className="font-bold text-violet-200">{t('First press comparison','首击对比')} · {mode}</h4>
      <table className="w-full text-xs sm:text-sm">
        <thead><tr><th>{t('Set','组别')}</th><th>{t('First hits','首击命中')}</th><th>{t('Median','中位耗时')}</th><th>{t('Timeouts','超时')}</th></tr></thead>
        <tbody>{[report.practice,report.test].map((s,i)=><tr key={i}>
          <th>{i?t('Fresh','陌生题'):t('Practice','复练')}</th><td>{s.hits}/{REPS}</td><td>{s.median===null?'—':s.median+' ms'}</td><td>{s.expired}</td>
        </tr>)}</tbody>
      </table>
      <p>{report.note==='missing'?t('One set had no presses. Try again before comparing speed.','有一组未点击，补测后再比较速度。')
        :report.note==='reset'?t('No first hits yet. Slow down and aim for the center before clicking.','两组都没有命中。先放慢动作，对准中心再点击。')
        :report.note==='repeat'?t('The practiced angle went better. Try new angles again before changing settings.','熟题表现更好，可能只是熟悉了动作。先换题复测，暂不改设置。')
        :report.note==='slower'?t('Fresh angles took longer. Check the speed and accuracy trade-off again.','陌生题耗时更长，请复核速度与准度的取舍。')
        :t('Accuracy and pace held up this time. Repeat on another day to check consistency.','这次保持了命中和节奏，建议隔天复核稳定性。')}</p>
      <p className="text-xs text-slate-400">{t('Median includes misses. Timeouts count against hits but have no press time. This small set does not change your baseline.','中位耗时包含打偏。超时计入命中率分母，无点击耗时。小样本不写入基线。')}</p>
      {item && (storage ? <><p>{t('Save the direction, distance, size, time limit and mouse gain for this account on this browser only. No landing points.','仅在本机为当前账号保存方向、距离、靶大小、限时及鼠标倍率，不保存落点。')}</p>
        <button className={quiet} type="button" onClick={()=>change(item,false)}>{t('Save drill on this device · Pro','收藏到本机 · Pro')}</button></>
        : <p>{t('Repeat for free here. Pro can save drills in this browser for later.','本轮可继续免费复练。Pro 可在本浏览器收藏并跨日继续。')}</p>)}
    </div>}
    {message && <p role="status">{message}</p>}
  </div>;
}
