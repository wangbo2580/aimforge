import { LocalPath, type Clip } from './flick-path';
import type { AngularCamera as Point } from './angular-aim';

export const MIN_FIRST_SHOTS = 20;
export const MICRO_LIMIT = 10;

type Trial = {
  number: number;
  start: Point;
  target: Point;
  radius: number;
  shownMs: number;
};

export function measureShot(trial: Trial, landing: Point, pressedMs: number) {
  const { start, target, radius, shownMs } = trial;
  const dx = target.yaw - start.yaw;
  const dy = target.pitch - start.pitch;
  const distance = Math.hypot(dx, dy);
  const x = landing.yaw - target.yaw;
  const y = landing.pitch - target.pitch;
  const error = Math.sqrt(x ** 2 + y ** 2);
  if (![distance, error, pressedMs, shownMs, radius].every(Number.isFinite) ||
      radius <= 0 || distance <= radius || shownMs < 0 || pressedMs < shownMs) return null;

  // Project onto the requested flick, independent of screen orientation.
  const along = (x * dx + y * dy) / distance;
  const side = (y * dx - x * dy) / distance;
  const major = Math.max(Math.abs(along), Math.abs(side));
  const minor = Math.min(Math.abs(along), Math.abs(side));
  const kind = error <= radius ? 'hit'
    : error <= radius * 1.1 ? 'edge'
    : minor >= major * 0.5 ? 'mixed'
    : Math.abs(side) > Math.abs(along) ? 'lateral'
    : along > 0 ? 'over' : 'under';
  return {
    ...trial, landing: { ...landing }, pressedMs, latency: pressedMs - shownMs,
    dx, dy, distance, x, y, error, along, side, kind,
  } as const;
}

export type FirstShot = NonNullable<ReturnType<typeof measureShot>> & { path?: Pick<Clip, 'samples'|'end'> };

// One instance per round. Never put this buffer on TrainingResult.
export class FirstShotRound {
  private recording=false;
  private path?:LocalPath;
  private first?:FirstShot;

  enablePaths() { this.recording=true; }

  discardPaths() {
    this.recording=false;
    this.path=undefined;
    for (const shot of this.shots) delete shot.path;
  }

  move(point:Point, now:number) { this.path?.add(point,now,false); }

  finishPath(end:Clip['end']) {
    const samples=this.path?.samples;
    if (this.first && samples && !this.path?.invalid) this.first.path={samples,end};
    this.abandon();
  }

  private shots: FirstShot[] = [];
  private trial: Trial | null = null;

  show(number: number, start: Point, target: Point, radius: number, shownMs: number) {
    this.abandon();
    if (this.recording) this.path=new LocalPath(start,shownMs);
    this.trial = { number, start: { ...start }, target: { ...target }, radius, shownMs };
  }

  abandon() { this.trial = null; this.path=undefined; this.first=undefined; }

  press(landing: Point, pressedMs: number) {
    this.path?.add(landing,pressedMs,true);
    if (!this.trial) return;
    const shot = measureShot(this.trial, landing, pressedMs);
    this.trial=null;
    if (shot) { this.shots.push(shot); this.first=shot; }
  }

  take() {
    this.finishPath('round');
    return this.shots.splice(0);
  }
}
