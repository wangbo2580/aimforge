import type { Sample, Stage, Task } from './aim-check';

export const pairs = {
  rifle: ['micro', 'precision'],
  awp: ['wide', 'timing'],
  transfer: ['switch', 'tracking'],
} as const;
export type Role = keyof typeof pairs;
export type Recovery = {
  losses: number;
  returns: number;
  meanMs: number | null;
};
export type Run = Sample & { recovery?: Recovery };
export type Cycle = {
  version: 1;
  role: Role;
  dpi: number;
  sens: number;
  screen: string;
  start: number;
  base: Run[];
  practice: Run[];
  retest: Run[];
};

// Retain totals only. Ignore initial acquisition and single-frame edge noise.
export function recoveryCounter() {
  let acquired = false,
    gap = 0,
    returns = 0,
    total = 0;
  return {
    tick(on: boolean, ms: number) {
      if (on) {
        if (gap >= 100) {
          returns++;
          total += gap;
        }
        gap = 0;
        acquired = true;
      } else if (acquired) gap += ms;
    },
    read(): Recovery {
      return {
        losses: returns + Number(gap >= 100),
        returns,
        meanMs: returns ? Math.round(total / returns) : null,
      };
    },
  };
}
export function dayIndex(c: Cycle, now: number) {
  return Math.floor(now / 86400000) - Math.floor(c.start / 86400000) + 1;
}
export function sufficient(r: Run) {
  return r.task === 'tracking'
    ? r.attempts >= r.seconds * 950
    : r.attempts >= 10;
}
export function priority(c: Cycle) {
  const latest = c.base.map(
    (b) => c.practice.findLast((r) => r.task === b.task) ?? b,
  );
  // Practice targets, not rank percentiles. Keep the role order on ties.
  return latest.sort((a, b) => margin(a) - margin(b))[0];
}
export function margin(s: Run) {
  return s.accuracy - (s.task === 'tracking' ? 55 : 75);
}
export function phase(c: Cycle, now: number) {
  if (c.base.length < 2) return 'base';
  if (c.retest.length === 2) return 'done';
  return c.retest.length || dayIndex(c, now) >= 7 ? 'retest' : 'practice';
}
export function nextStage(c: Cycle, now: number): Stage {
  const step = phase(c, now);
  if (step === 'done') throw new Error('Finished cycle');
  const i =
    step === 'practice'
      ? c.practice.length
      : step === 'base'
        ? c.base.length
        : c.retest.length;
  const task: Task = step === 'practice' ? priority(c).task : pairs[c.role][i];
  return {
    task,
    sens: c.sens,
    seconds: 20,
    seed: step === 'practice' ? 71 + i : 31 + i,
  };
}
export function verdict(b: Run, r: Run) {
  if (
    !sufficient(b) ||
    !sufficient(r) ||
    b.seed !== r.seed ||
    b.task !== r.task ||
    b.seconds !== r.seconds ||
    b.sens !== r.sens
  )
    return 'insufficient';
  const delta = r.accuracy - b.accuracy;
  if (Math.abs(delta) < 3) return 'close';
  if (b.task !== 'tracking' && (r.pace - b.pace) * delta < 0) return 'mixed';
  return delta > 0 ? 'higher' : 'lower';
}
export function readCycle(raw: string, now: number): Cycle | null {
  try {
    const c: Cycle = JSON.parse(raw);
    if (
      c.version !== 1 ||
      !Object.hasOwn(pairs, c.role) ||
      !Number.isSafeInteger(c.start) ||
      c.start <= 0 ||
      c.start > now ||
      !Number.isInteger(c.dpi) ||
      c.dpi < 100 ||
      c.dpi > 32000 ||
      !Number.isFinite(c.sens) ||
      c.sens < 0.05 ||
      c.sens > 20 ||
      typeof c.screen !== 'string' ||
      c.screen.length > 60 ||
      ![c.base, c.practice, c.retest].every(Array.isArray) ||
      c.base.length !== 2 ||
      c.practice.length > 1000 ||
      c.retest.length > 2 ||
      (c.retest.length && dayIndex(c, now) < 7)
    )
      return null;
    const check: Cycle = { ...c, base: [], practice: [], retest: [] };
    for (const name of ['base', 'practice', 'retest'] as const) {
      for (const r of c[name]) {
        const stage = nextStage(check, name === 'retest' ? now : c.start);
        if (
          stage.task !== r.task ||
          stage.sens !== r.sens ||
          stage.seed !== r.seed ||
          stage.seconds !== r.seconds ||
          ![r.accuracy, r.pace, r.hits, r.time, r.attempts].every(
            (v) => Number.isFinite(v) && v >= 0,
          ) ||
          !sufficient(r) ||
          r.hits > r.attempts ||
          Math.abs(r.accuracy - (100 * r.hits) / r.attempts) > 0.001
        )
          return null;
        if (r.task === 'tracking') {
          const m = r.recovery;
          if (
            !m ||
            ![m.losses, m.returns].every(
              (v) => Number.isInteger(v) && v >= 0,
            ) ||
            m.losses < m.returns ||
            m.losses > m.returns + 1 ||
            (m.returns
              ? !Number.isInteger(m.meanMs) || Number(m.meanMs) < 100
              : m.meanMs !== null)
          )
            return null;
        } else if (r.recovery) return null;
        check[name].push(r);
      }
    }
    return check;
  } catch {
    return null;
  }
}
