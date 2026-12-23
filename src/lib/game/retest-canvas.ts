import { buildSet, REPS, score, type Attempt, type Exercise } from './flick-retest';
import { resizeCanvasToDisplaySize } from './canvas';

// Nothing from this drill is appended to the normal round history.
export function playRetest(canvas: HTMLCanvasElement, item: Exercise, zh: boolean,
  locked: boolean, signal: AbortSignal, finish: (rows: Attempt[] | null) => void,
  startTest: () => void) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return finish(null);
  const {width, height} = resizeCanvasToDisplaySize(canvas);
  // Fit the whole angular circle, including a radius margin, with one fixed
  // scale for both blocks. A movement unit retains its original angular gain.
  const scale = Math.min(width,height - 60) / (2 * (Math.max(19, Math.hypot(item.dx,item.dy)) + item.radius + 1));
  if (scale <= 0) return finish(null);
  const set = buildSet(item);
  const rows: Attempt[] = [];
  let x = 0, y = 0, shown = -1, frame = 0, done = false;
  let readyAt = performance.now() + 850;
  let feedback = zh ? '从中心出发' : 'Start at center';
  function end(result: Attempt[] | null) {
    if (done || signal.aborted) return;
    done = true;
    cancelAnimationFrame(frame);
    finish(result);
  }
  const stop = () => end(null);
  window.addEventListener('blur', stop, {signal});
  window.addEventListener('resize', stop, {signal});
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }, {signal});
  document.addEventListener('pointerlockchange', () => {
    if (locked && document.pointerLockElement !== canvas) stop();
  }, {signal});
  signal.addEventListener('abort', () => cancelAnimationFrame(frame), {once:true});
  function record(now: number) {
    if (done || shown < 0) return;
    const row = score(set[rows.length], x, y, Math.max(0, now-shown));
    rows.push(row);
    shown = -1;
    if (rows.length === set.length) return end(rows);
    feedback = row.ms === null ? (zh?'超时':'Timeout') : row.hit ? (zh?'命中':'Hit') : (zh?'偏离':'Miss');
    if (rows.length === REPS) {
      feedback = zh?'换角度复测 · 保持握法':'New angles · same grip';
      startTest();
    }
    readyAt = now + (rows.length===REPS ? 1400 : 460);
  }
  canvas.addEventListener('mousemove', e => {
    if (shown < 0 || done || (locked && document.pointerLockElement !== canvas)) return;
    x += e.movementX * item.factor;
    y -= e.movementY * item.factor;
  }, {signal});
  canvas.addEventListener('mousedown', e => {
    if (e.button !== 0 || (locked && document.pointerLockElement !== canvas)) return;
    e.preventDefault();
    record(performance.now());
  }, {signal});
  function draw() {
    if (done || signal.aborted) return;
    const now = performance.now();
    if (shown >= 0 && now - shown >= item.limit) record(now);
    if (done) return;
    if (shown < 0 && now >= readyAt) {
      shown = now;
      x = 0;
      y = 0;
    }
    const i = rows.length, trial = set[i];
    ctx!.fillStyle = '#020617';
    ctx!.fillRect(0,0,width,height);
    const block = i < REPS ? (zh?'同题复练':'Practice') : (zh?'陌生题复测':'Fresh test');
    ctx!.font = 'bold 16px system-ui';
    ctx!.textAlign = 'center';
    ctx!.fillStyle = '#ddd6fe';
    ctx!.fillText(block+'  '+(i%REPS+1)+' / '+REPS,width/2,25);
    if (shown >= 0) {
      ctx!.fillStyle = '#a78bfa';
      ctx!.fillRect(0,height-5,width*(1-(now-shown)/trial.limit),5);
      ctx!.beginPath();
      ctx!.arc(width/2+(trial.dx-x)*scale,height/2-(trial.dy-y)*scale,trial.radius*scale,0,2*Math.PI);
      ctx!.fill();
    } else {
      ctx!.fillStyle = '#fff';
      ctx!.fillText(feedback,width/2,height/2+45);
    }
    ctx!.fillStyle = '#6ee7b7';
    ctx!.fillRect(width/2-8,height/2-1,16,2);
    ctx!.fillRect(width/2-1,height/2-8,2,16);
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
}
