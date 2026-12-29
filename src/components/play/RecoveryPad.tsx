'use client';

import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {trackEvent} from '@/lib/analytics';
import {acquirePointerLock,type PointerLockResult} from '@/lib/pointer-lock-request';
import {duration,routeAt,RecoverySession,type RecoveryResult} from '@/lib/recovery-session';

type Row=RecoveryResult & {mode:string; setup:string};
type Notice=PointerLockResult['reason']|'lost'|'hidden'|'motion'|'quiet'|'valid'|'thin'|'waiting'|'live'|'reset';
const tips:Record<Notice,[string,string]>={
  none:['Ready. Start with a desktop mouse.','准备就绪。请用桌面鼠标开始。'],
  waiting:['Waiting for capture. Check the browser prompt.','等待锁定，请查看浏览器提示。'],
  live:['Move your mouse now. Esc releases capture.','请移动鼠标。按 Esc 释放锁定。'],
  permission:['Capture was blocked. Return to a direct tab, focus it and check the site permission before another click.','锁定受阻。请在独立标签页打开，聚焦窗口并核对网站权限，再手动重试。'],
  unsupported:['Capture unavailable. Try a desktop browser with a mouse or use the visible cursor check.','当前无法锁定。换桌面浏览器和鼠标，或使用可见指针测试。'],
  timeout:['No confirmation in time. Resolve any pending prompt, then retry from the active tab.','未及时确认。请先处理未关闭的提示，再从当前标签页重试。'],
  browser_error:['The browser reported an error. Leave embedded views and reopen the direct page.','浏览器报错。请退出内嵌窗口，在独立页面重新打开。'],
  cancelled:['Request cancelled. Return when ready.','已取消请求，准备好后可重试。'],
  lost:['Capture ended early. Wait a moment and click to start over.','提前释放了锁定。稍候点击重新开始。'],
  hidden:['Round discarded after a focus, size or timing change. Keep this window in front.','焦点、尺寸或计时发生变化，本轮已丢弃。请保持窗口在前台。'],
  motion:['Movement detected. The check has ended.','已检测到移动，测试结束。'],
  quiet:['No movement detected. Check that the mouse moves in the visible cursor test.','未检测到移动，请用可见指针测试检查鼠标。'],
  valid:['Complete. Compare only matching conditions.','已完成。只比较条件相同的轮次。'],
  thin:['No comparison. Reach the target and move in at least five different seconds.','本轮不参与比较。需碰到圆靶，并在至少五个不同秒段内移动。'],
  reset:['Session cleared.','本页成绩已清空。']
};

export default function RecoveryPad({drill,zh}:{drill:boolean;zh:boolean}) {
  const t=(en:string,cn:string)=>zh?cn:en;
  const field=useRef<HTMLCanvasElement>(null);
  const clock=useRef<HTMLSpanElement>(null);
  const cancel=useRef<null|(()=>void)>(null);
  const [notice,update]=useState<Notice>('none');
  const [mode,showMode]=useState('');
  const [rows,setRows]=useState<Row[]>([]);
  const [link,setLink]=useState('');
  const busy=notice==='waiting'||notice==='live';
  const kind=drill?'tracking_return':'lock_check';
  useEffect(()=>{
    const el=field.current;
    // A permission prompt can resolve after a timeout or cancellation.
    function releaseLateCapture(){
      if(el&&!cancel.current&&document.pointerLockElement===el)document.exitPointerLock();
    }
    document.addEventListener('pointerlockchange',releaseLateCapture);
    return ()=>{
      document.removeEventListener('pointerlockchange',releaseLateCapture);
      cancel.current?.();
    };
  },[]);
  async function start(visible:boolean) {
    const el=field.current;
    if(!el||cancel.current)return;
    const ctx=el.getContext('2d');
    if(!ctx){update('unsupported');return}
    const controller=new AbortController();
    const {signal}=controller;
    const session=new RecoverySession();
    let frame=0,seen=false,x=400,y=180,mode=visible?'cursor':'capture';
    const limit=drill?duration:5000;
    el.scrollIntoView({block:'center',behavior:'instant'});
    const setup=[innerWidth,innerHeight,el.clientWidth,el.clientHeight,devicePixelRatio].join('/');
    function stop(status?:Notice){
      if(signal.aborted)return;
      controller.abort();
      cancelAnimationFrame(frame);
      if(document.pointerLockElement===el)document.exitPointerLock();
      cancel.current=null;
      if(clock.current)clock.current.textContent='';
      if(status){
        update(status);
        const ok=status==='motion'||status==='valid';
        trackEvent(ok?'practice_check_complete':'practice_check_failed',{kind,mode,reason:status});
      }
    }
    cancel.current=()=>stop();
    update('waiting');showMode('');
    trackEvent('practice_check_start',{kind,mode});
    window.addEventListener('blur',()=>stop('hidden'),{signal});
    window.addEventListener('resize',()=>stop('hidden'),{signal});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop('hidden')},{signal});
    if(visible){
      document.addEventListener('pointerlockchange',()=>{
        if(document.pointerLockElement===el)stop('lost');
      },{signal});
    }else{
      const result=await acquirePointerLock(el,document,signal);
      if(signal.aborted)return;
      if(result.mode==='none'){stop(result.reason);return}
      if(document.pointerLockElement!==el){stop('lost');return}
      mode=result.mode;
      document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==el)stop('lost')},{signal});
    }
    showMode(mode);update('live');
    let last=performance.now();
    const begin=last;
    function move(e:MouseEvent){
      if(!el||(!e.movementX&&!e.movementY))return;
      if(visible){
        const r=el.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
        x=(e.clientX-r.left)*800/r.width;y=(e.clientY-r.top)*360/r.height;
      }else{
        x=Math.min(800,Math.max(0,x+e.movementX*.65));
        y=Math.min(360,Math.max(0,y+e.movementY*.65));
      }
      seen=true;session.move(performance.now()-begin);
    }
    document.addEventListener('mousemove',move,{signal});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')stop('lost')},{signal});
    function draw(now:number){
      if(signal.aborted||!ctx)return;
      if(now-last>250||document.hidden){stop('hidden');return}
      if(!visible&&document.pointerLockElement!==el){stop('lost');return}
      const ms=Math.max(0,Math.min(limit,now-begin));
      const p=routeAt(ms);
      const on=Math.hypot(p.x-x,p.y-y)<=32;
      if(now>last){session.tick(on,now-last);last=now}
      ctx.fillStyle='#060f20';ctx.fillRect(0,0,800,360);
      if(drill){
        ctx.fillStyle=on?'#34d399':'#fb923c';
        ctx.beginPath();ctx.arc(p.x,p.y,32,0,Math.PI*2);ctx.fill();
      }
      ctx.strokeStyle='#fff';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(x-12,y);ctx.lineTo(x+12,y);ctx.moveTo(x,y-12);ctx.lineTo(x,y+12);ctx.stroke();
      if(clock.current)clock.current.textContent=Math.ceil((limit-ms)/1000)+'s';
      if(ms>=limit){
        if(!drill){stop(seen?'motion':'quiet');return}
        const row=session.result();
        if(row.valid)setRows(old=>[{...row,mode,setup},...old.slice(0,1)]);
        stop(row.valid?'valid':'thin');
        return;
      }
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }
  const [latest,previous]=rows;
  return <section className="my-6 space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6">
    <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold text-cyan-300">
      <h2>{drill?t('Recovery • 30s • route A','重捕 • 30 秒 • 路线 A'):t('Input check • 5s','输入检查 • 5 秒')}</h2>
      <span ref={clock}/>
    </div>
    <p>{drill?t('Keep the white cross inside the circle. Green means contact. Move without clicking.','让白色准星留在圆靶里，绿色代表在靶。只移动，无需点击。'):t('Start capture and move left and right. If blocked, try the visible cursor inside this box.','开始锁定后左右移动。若受阻，可用可见指针在框内测试。')}</p>
    <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
      <canvas width={800} height={360} ref={field} aria-label={t('Mouse movement field','鼠标移动区域')} className="block w-full"/>
      {!busy&&<div className="absolute inset-0 grid place-content-center bg-slate-950/90 px-3 text-center">
        <span className="text-lg font-semibold">{t('Desktop mouse required','请使用桌面鼠标')}</span>
        <span className="mt-1 text-sm text-slate-300">{t('Esc to exit • No account needed','Esc 退出 • 无需登录')}</span>
      </div>}
    </div>
    <div className="flex flex-wrap gap-3">
      <button type="button" disabled={busy} onClick={()=>start(false)} className="rounded-lg bg-blue-600 px-4 py-3 font-bold disabled:opacity-50">{drill?(latest?t('Repeat route A','复测路线 A'):t('Start tracking','开始跟枪')):t('Test mouse lock','测试鼠标锁定')}</button>
      {!drill&&<button type="button" disabled={busy} className="rounded-lg border border-slate-500 px-4 py-3" onClick={()=>start(true)}>{t('Test visible cursor','测试可见指针')}</button>}
      {busy&&<button type="button" className="underline" onClick={()=>{cancel.current?.();update('cancelled')}}>{t('Stop','停止')}</button>}
    </div>
    <p role="status" className="text-cyan-200">{mode&&<strong>{mode} · </strong>}{tips[notice][zh?1:0]}</p>
    {!busy&&<button type="button" className="text-sm underline" onClick={async()=>{
      try{await navigator.clipboard.writeText(location.origin+location.pathname);setLink(t('Copied','已复制'))}
      catch{setLink(location.origin+location.pathname)}
    }}>{t('Copy link for desktop','复制链接到电脑')}</button>}
    {link&&<p className="break-all text-sm">{link}</p>}
    {latest&&<div className="space-y-3" data-results>
      {rows.map((row,i)=><section key={i} className="rounded-lg bg-slate-950 p-4">
        <h3 className="font-bold">{i?t('Previous valid round','上一轮合格结果'):t('Latest valid round','最近合格结果')} · {row.mode}</h3>
        <p>{t('On target','在靶')} {row.percent}% · {t('Losses','失靶')} {row.losses} · {t('Returns','重捕')} {row.closed.length}</p>
        <p>{t('Mean return','平均重捕')} {row.mean===null?'—':row.mean+' ms'} · {t('Longest return','最慢重捕')} {row.longest===null?'—':row.longest+' ms'}</p>
        {row.open!==null&&<p className="text-orange-300">{t('Still outside at finish','结束时尚未回靶')} · ≥ {row.open} ms</p>}
        <details className="mt-2">
          <summary className="cursor-pointer text-sky-300">{t('Each completed return','每次完成的重捕')}</summary>
          <ol className="list-inside list-decimal">{row.closed.map((n,j)=><li key={j}>{n} ms</li>)}</ol>
          {!row.closed.length&&<p>{t('No completed return to time.','没有可计算的回靶记录。')}</p>}
        </details>
      </section>)}
      {previous&&<p>{latest.mode!==previous.mode||latest.setup!==previous.setup?
        t('Input mode or display changed. Repeat without changing either.','输入模式或显示条件已变。请保持相同条件再测。'):
        t('Change in contact','在靶变化')+' '+(latest.percent-previous.percent).toFixed(1)+t(' percentage points. Keep mouse settings fixed.',' 个百分点。请保持鼠标设置不变。')}</p>}
      <button type="button" disabled={busy} onClick={()=>{setRows([]);showMode('');update('reset')}} className="underline">{t('Clear results','清空结果')}</button>
    </div>}
    <nav className="flex flex-wrap gap-4 text-sky-300 underline">
      <Link href={drill?'/guides/mouse-lock-fix':'/play/tracking-recovery'}>{drill?t('Fix mouse lock','排查鼠标锁定'):t('Test recovery','练习重捕')}</Link>
      <Link href={drill?'/play/tracking':'/play/quick-warmup'}>{drill?t('Standard tracking','常规跟枪'):t('Return to warm-up','回到快速热身')}</Link>
      <Link href="/play/aim-assessment">{t('Six skill checks','六项检测')}</Link>
    </nav>
  </section>;
}
