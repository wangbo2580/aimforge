import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  recoveryCounter,
  dayIndex,
  phase,
  priority,
  nextStage,
  readCycle,
  verdict,
  sufficient,
  type Cycle,
  type Role,
  type Run,
} from '../src/lib/adaptive-practice.ts';

const start = Date.UTC(2026, 11, 26, 19),
  day = 86400000;
function blank(role: Role = 'rifle'): Cycle {
  return {
    version: 1,
    role,
    sens: 1.2,
    dpi: 800,
    screen: '1280/900/1',
    start,
    base: [],
    practice: [],
    retest: [],
  };
}
function score(c: Cycle, pct: number, now = start): Run {
  const stage = nextStage(c, now),
    track = stage.task === 'tracking',
    attempts = track ? 19990 : 20,
    hits = (pct * attempts) / 100;
  return {
    ...stage,
    attempts,
    hits,
    accuracy: pct,
    time: track ? 0 : 500,
    pace: track ? 0 : hits * 3,
    ...(track ? { recovery: { losses: 1, returns: 0, meanMs: null } } : {}),
  };
}
function ready(role: Role = 'rifle') {
  const c = blank(role);
  c.base.push(score(c, 70));
  c.base.push(score(c, 40));
  return c;
}
test('acquisition, grazes, returns, unresolved losses and restart', () => {
  const counter = recoveryCounter();
  counter.tick(false, 600);
  counter.tick(true, 16);
  counter.tick(false, 99);
  counter.tick(true, 8);
  assert.deepEqual(counter.read(), { losses: 0, returns: 0, meanMs: null });
  for (const d of [100, 230]) {
    counter.tick(false, d);
    counter.tick(true, 10);
  }
  counter.tick(false, 101);
  assert.deepEqual(counter.read(), { losses: 3, returns: 2, meanMs: 165 });
  assert.equal(recoveryCounter().read().meanMs, null);
});
test('three tracks, priority reacts to last drill and persists across dates', () => {
  for (const role of ['rifle', 'awp', 'transfer'] as const) {
    const c = ready(role);
    assert.equal(priority(c).task, c.base[1].task);
    c.practice.push(score(c, 95));
    const restored = readCycle(JSON.stringify(c), start + day)!;
    assert.equal(dayIndex(restored, start + day), 2);
    assert.equal(nextStage(restored, start + day).task, c.base[0].task);
    assert.equal(phase(restored, start + 5 * day), 'practice');
    for (let i = 0; i < 2; i++) {
      assert.equal(phase(restored, start + 6 * day), 'retest');
      const r = score(restored, 80, start + 6 * day);
      assert.deepEqual(r, {
        ...c.base[i],
        accuracy: 80,
        hits: r.hits,
        pace: r.pace,
      });
      restored.retest.push(r);
    }
    assert.equal(phase(restored, start + 8 * day), 'done');
    assert.deepEqual(
      readCycle(JSON.stringify(restored), start + 8 * day),
      restored,
    );
    assert.throws(() => nextStage(restored, start + 9 * day));
    assert.equal(phase(blank(role), start), 'base');
  }
});
test('missing evidence and changed difficulty never qualify', () => {
  const b = ready().base[0];
  assert.equal(sufficient({ ...b, attempts: 9 }), false);
  assert.equal(sufficient({ ...b, task: 'tracking', attempts: 18999 }), false);
  for (const change of [
    { attempts: 7 },
    { sens: 2 },
    { seed: 0 },
    { seconds: 19 },
  ]) {
    assert.equal(verdict(b, { ...b, ...change }), 'insufficient');
  }
  assert.equal(verdict(b, { ...b, accuracy: 72 }), 'close');
  assert.equal(verdict(b, { ...b, accuracy: 85, pace: 10 }), 'mixed');
  assert.equal(verdict(b, { ...b, accuracy: 85 }), 'higher');
  assert.equal(verdict(b, { ...b, accuracy: 55 }), 'lower');
});
test('reject corrupt, future and prematurely retested local data', () => {
  const c = ready('transfer');
  for (const x of [
    'broken',
    'null',
    ...[
      { ...c, role: 'unknown' },
      { ...c, start: start + day },
      { ...c, dpi: 0 },
      { ...c, version: 2 },
      { ...c, base: [] },
      { ...c, retest: [c.base[0]] },
      {
        ...c,
        base: [
          c.base[0],
          { ...c.base[1], recovery: { returns: 3, losses: 1 } },
        ],
      },
    ].map((x) => JSON.stringify(x)),
  ])
    assert.equal(readCycle(x, start), null);
});
