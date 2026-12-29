'use client';
import { useRef, useState, useEffect, useEffectEvent } from 'react';
import {trackEvent} from '@/lib/analytics';
import {minimumClicks,target, type Stage} from '@/lib/aim-check';
import {recoveryCounter,type Run} from '@/lib/adaptive-practice';

export default function AimCheckField({stage,zh,done,adaptive=false,label,canStart,checkMode}:{stage:Stage;zh:boolean;done:(s:Run)=>void;adaptive?:boolean;label?:string;canStart?:()=>boolean;checkMode?:'trial'|'assessment'|'full'|'practice'}) {
  const submit=useEffectEvent(done);
  const field=useRef<HTMLCanvasElement>(null);
  const meter=useRef<HTMLSpanElement>(null);
  const [notice,setNotice]=useState('');
  const [running,setRunning]=useState(false);
  const t=(a:string,b:string)=>zh?b:a;
  useEffect(()=>{
    const c=field.current!, ctx=c.getContext('2d')!;
    let active=false, frame=0, start=0, last=0, x=480,y=220,hits=0,shots=0,short=0,long=0,delay=0,move=0,readyAt=0;
    const track=stage.task==='tracking',timed=stage.task==='timing';
    let recovery=recoveryCounter();
    const interrupted=(reason:string)=>{
      if(checkMode)trackEvent('trial_interrupted',{kind:checkMode,mode:stage.task,reason,flow_version:4});
    };
    function stop(success=false,reason='capture_lost') {
      if(!active) return;
      active=false;cancelAnimationFrame(frame);
      if(document.pointerLockElement===c) document.exitPointerLock();
      setRunning(false);
      ctx.clearRect(0,0,960,440);
      if (!success || !move || shots===0) {
        interrupted(success ? !move?'no_motion':'no_input' : reason);
        setNotice(zh?'该段未计入。请保持窗口可见、移动鼠标并完成本段。':'Round discarded. Keep this window active, move your mouse and finish the round.');
        return;
      }
      submit({...stage,...(track&&adaptive?{recovery:recovery.read()}:{}),...(stage.task==='precision'?{short,long}:{}),attempts:shots,hits,time:track?0:Math.round(delay/shots),accuracy:hits/shots*100,pace:track?0:hits*60/stage.seconds});
    }
    function movePointer(e:MouseEvent) {
      if(!active)return;
      move+=Math.abs(e.movementX)+Math.abs(e.movementY);
      x=Math.max(0,Math.min(960,x+e.movementX*stage.sens*0.3));
      y=Math.max(0,Math.min(440,y+e.movementY*stage.sens*0.3));
    }
    const over=(now:number)=>{
      const pos=target(stage,shots,now-start);
      return Math.hypot(pos.x-x,pos.y-y)<=pos.radius;
    };
    function fire(e:MouseEvent) {
      const now=performance.now();
      if(!active || e.button!==0 || track || now>=start+stage.seconds*1000 || now<readyAt)return;
      if (over(now))hits++;
      else if(stage.task==='precision'){
        const p=target(stage,shots,now-start);
        const dx=p.x-480,dy=p.y-220;
        const offset=((x-p.x)*dx+(y-p.y)*dy)/Math.hypot(dx,dy);
        if(offset>p.radius)long++; else if(offset < -p.radius)short++;
      }
      delay+=now-readyAt;shots++;
      if(stage.task!=='switch'){x=480;y=220;}
      readyAt=now+(timed?300+((shots*421)%670):0);
    }
    function draw(now:number) {
      if(!active)return;
      if(now-last>250 || document.hidden || document.pointerLockElement!==c){stop(false,document.hidden?'hidden':now-last>250?'frame_gap':'capture_lost');return;}
      const ms=now-start;
      if(ms>=stage.seconds*1000){stop(true);return;}
      if(track && now>last){
        const on=over(now);
        if(adaptive)recovery.tick(on,now-last);
        shots+=now-last;if(on)hits+=now-last;
      }
      last=now;
      if(meter.current){
        const left=Math.ceil(stage.seconds-ms/1000);
        const progress=track?(zh?'持续跟随':'Keep following'):
          shots>=minimumClicks?(zh?'样本已足，继续到结束':'Enough clicks · keep going'):
          (zh?'还需 '+(minimumClicks-shots)+' 次':'Need '+(minimumClicks-shots)+' more');
        const label=left+'s · '+(track?'':shots+' / '+minimumClicks+' · ')+progress;
        if(meter.current.textContent!==label)meter.current.textContent=label;
      }
      ctx.fillStyle='#071221';ctx.fillRect(0,0,960,440);
      ctx.strokeStyle='#14233a';ctx.lineWidth=1;
      ctx.beginPath();
      for(let j=0;j<960;j+=40){ctx.moveTo(j,0);ctx.lineTo(j,440);ctx.moveTo(0,j);ctx.lineTo(960,j);}
      ctx.stroke();
      const p=target(stage,shots,ms);
      if(now>=readyAt){
        ctx.beginPath();ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);ctx.fillStyle=over(now)?'#5eead4':'#fb923c';ctx.fill();
        ctx.strokeStyle='#fff';ctx.stroke();
      }
      ctx.fillStyle='#60a5fa';ctx.fillRect(0,0,960*(1-ms/(1000*stage.seconds)),5);
      ctx.beginPath();ctx.moveTo(x-9,y);ctx.lineTo(x+9,y);ctx.moveTo(x,y-9);ctx.lineTo(x,y+9);
      ctx.lineWidth=4;ctx.strokeStyle='#020617';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='white';ctx.stroke();
      frame=requestAnimationFrame(draw);
    }
    function lock(){
      if(document.pointerLockElement!==c){stop();return;}
      if(checkMode==='practice')trackEvent('challenge_start',{mode:stage.task,flow_version:4});
      recovery=recoveryCounter();
      start=last=performance.now();readyAt=start+(timed?400:0);active=true;
      hits=shots=long=short=move=delay=0;x=480;y=220;setNotice('');setRunning(true);frame=requestAnimationFrame(draw);
    }
    const fail=()=>{interrupted('lock_denied');setNotice(zh?'请允许浏览器锁定鼠标后重试。':'Allow mouse capture in your browser and retry.');};
    const abort=()=>stop(false,'interrupted');
    document.addEventListener('pointerlockchange',lock);
    document.addEventListener('pointerlockerror',fail);
    document.addEventListener('mousemove',movePointer);
    document.addEventListener('mousedown',fire);
    document.addEventListener('visibilitychange',abort);
    window.addEventListener('blur',abort);window.addEventListener('resize',abort);
    return ()=>{
      active=false;cancelAnimationFrame(frame);
      document.removeEventListener('pointerlockchange',lock);
      document.removeEventListener('pointerlockerror',fail);
      document.removeEventListener('mousemove',movePointer);
      document.removeEventListener('mousedown',fire);
      document.removeEventListener('visibilitychange',abort);
      window.removeEventListener('blur',abort);window.removeEventListener('resize',abort);
      if(document.pointerLockElement===c)document.exitPointerLock();
    };
  },[stage,zh,adaptive,checkMode]);
  return <>
    <div className="relative my-4 overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
      <canvas ref={field} width={960} height={440} className="block w-full" aria-label={t('Mouse control test','鼠标控制测试')}/>
      {running && checkMode && <span ref={meter} className="pointer-events-none absolute left-2 top-2 rounded bg-slate-950/90 px-2 py-1 text-xs font-semibold tabular-nums text-sky-100" />}
      {!running && <div className="absolute inset-0 grid place-items-center">
        <button className="rounded-lg bg-blue-600 px-6 py-3 font-bold hover:bg-blue-500" onClick={async()=>{
          if(canStart && !canStart())return;
          try{
            const c=field.current!;
            c.scrollIntoView({block:'center'});
            await c.requestPointerLock();
          }catch{if(checkMode)trackEvent('trial_interrupted',{kind:checkMode,reason:'lock_unavailable',flow_version:4});setNotice(t('Use a desktop browser and allow pointer lock.','请使用桌面浏览器并允许锁定鼠标。'))}
        }}>{label||t('Start round','开始本轮')} · {stage.seconds}s</button>
      </div>}
    </div>
    <p role="status" className={notice?'text-orange-300':'text-slate-400'}>{notice || t('Esc discards this round. Keep the window size and DPI fixed.','Esc 可放弃本轮。保持窗口尺寸与 DPI 不变。')}</p>
    {notice&&<a href="/guides/mouse-lock-fix" target="_blank" rel="noopener noreferrer" className="text-sky-300 underline">{t('Test mouse lock separately','单独检查鼠标锁定')}</a>}
  </>
}
