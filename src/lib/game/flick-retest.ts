import type { FirstShot } from './first-shot';

export const REPS = 6;
export type Exercise = {
  version: 1;
  dx: number;
  dy: number;
  radius: number;
  limit: number;
  factor: number;
};
export type Attempt = { hit: boolean; ms: number | null };

export function fromMiss(s: FirstShot, limit: number, factor: number): Exercise | null {
  const item: Exercise = { version: 1, dx: s.dx, dy: s.dy, radius: s.radius, limit, factor };
  return s.kind !== 'hit' && validExercise(item) ? item : null;
}

export function validExercise(value: unknown): value is Exercise {
  if (!value || typeof value !== 'object') return false;
  const x = value as Exercise;
  const d = Math.hypot(x.dx, x.dy);
  return x.version === 1 && [x.dx,x.dy,x.radius,x.limit,x.factor].every(Number.isFinite)
    && d > x.radius && d <= 80 && x.radius >= 0.5 && x.radius <= 4
    && x.limit >= 300 && x.limit <= 10000 && x.factor > 0 && x.factor <= 5;
}

// The first block repeats the selected vector. Reserve a different angular
// sector per test item and shuffle order. Neither size nor distance changes.
export function buildSet(item: Exercise, random = Math.random) {
  if (!validExercise(item)) throw Error('Invalid exercise');
  const angle = Math.atan2(item.dy, item.dx);
  const distance = Math.hypot(item.dx, item.dy);
  const fresh = [-3,-2,-1,1,2,3].map(n => {
    const a = angle + (n * 11 + (random() - 0.5) * 5) * Math.PI / 180;
    return { ...item, dx: distance * Math.cos(a), dy: distance * Math.sin(a) };
  });
  for (let i = fresh.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [fresh[i],fresh[j]] = [fresh[j],fresh[i]];
  }
  return [...Array.from({ length: REPS }, () => ({ ...item })), ...fresh];
}

export function score(item: Exercise, x: number, y: number, elapsed: number): Attempt {
  if (![x,y,elapsed].every(Number.isFinite) || elapsed < 0) throw Error('Invalid press');
  if (elapsed >= item.limit) return { hit: false, ms: null };
  return { hit: Math.hypot(item.dx - x, item.dy - y) <= item.radius, ms: elapsed };
}

export function summarize(rows: Attempt[]) {
  const times = rows.flatMap(r => r.ms === null ? [] : [r.ms]).sort((a,b)=>a-b);
  const n = times.length;
  return {
    hits: rows.filter(r => r.hit && r.ms !== null).length,
    median: n ? Math.round((times[Math.floor((n-1)/2)] + times[Math.floor(n/2)]) / 2) : null,
    expired: rows.length - n,
  };
}

export function compareSet(rows: Attempt[]) {
  if (rows.length !== 2 * REPS) return null;
  const practice = summarize(rows.slice(0, REPS));
  const test = summarize(rows.slice(REPS));
  const note = test.median === null || practice.median === null ? 'missing'
    : test.hits === 0 && practice.hits === 0 ? 'reset'
    : test.hits < practice.hits || test.expired > practice.expired ? 'repeat'
    : test.median > practice.median ? 'slower' : 'check';
  return { practice, test, note };
}

export function readExercises(raw: string | null): Exercise[] {
  if (!raw) return [];
  const data: unknown = JSON.parse(raw);
  if (!Array.isArray(data) || data.length > 8 || !data.every(validExercise)) throw Error('Invalid set');
  return data.map(({dx, dy, radius, limit, factor}) => ({version:1, dx, dy, radius, limit, factor}));
}
