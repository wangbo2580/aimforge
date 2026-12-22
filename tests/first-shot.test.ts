import test from 'node:test';
import assert from 'node:assert/strict';
import { FirstShotRound, measureShot } from '../src/lib/game/first-shot.ts';
import { FlickingEngine } from '../src/lib/game/flicking-engine.ts';

const start = { yaw: 0, pitch: 0 };
const target = { yaw: 10, pitch: 0 };
const trial = { start, target, radius: 1.7, number: 1, shownMs: 15 };

test('radial boundary, edge band and the diagonal 1.4° + 1.4° regression', () => {
  const kind = (x: number, y: number) =>
    measureShot(trial, { yaw: 10 + x, pitch: y }, 55)?.kind;
  assert.equal(kind(0, 1.7), 'hit');
  assert.equal(kind(0, 1.78), 'edge');
  assert.equal(kind(1.4, 1.4), 'mixed');
  assert.equal(kind(-1.4, -1.4), 'mixed');
});

test('classifications rotate with the flick axis across 72 angles and four distances', () => {
  for (const distance of [6, 10, 18, 28]) for (let i = 0; i < 72; i++) {
    const a = i * Math.PI / 36;
    const point = (along: number, side: number) => ({
      yaw: (distance + along) * Math.cos(a) - side * Math.sin(a),
      pitch: (distance + along) * Math.sin(a) + side * Math.cos(a),
    });
    for (const [along, side, kind] of [[0,0,'hit'],[2,0,'over'],[-2,0,'under'],
      [0,2,'lateral'],[1.8,0,'edge'],[2,-2,'mixed']] as const) {
      const s = measureShot({...trial, target: point(0,0)}, point(along,side), 210);
      assert.equal(s?.kind, kind);
      assert.equal(s.latency, 195);
      assert.ok(Math.abs(s.side - side) < 1e-8);
    }
  }
});

test('no geometry or time is invented for invalid trials', () => {
  for (const patch of [{radius: 0}, {target: start}, {shownMs: NaN}, {shownMs: 200}])
    assert.equal(measureShot({...trial, ...patch}, start, 100), null);
  assert.equal(measureShot(trial, {yaw: Infinity, pitch: 0}, 100), null);
});

test('first press survives correction, interruptions and one-time consumption', () => {
  const round = new FirstShotRound();
  round.show(1, start, target, 1, 40);
  const landing = {yaw:7, pitch:0};
  round.press(landing, 140);
  landing.yaw = 10;
  round.press(landing, 180);
  round.show(2, start, target, 1, 190);
  round.abandon();
  round.press(target, 230);
  const shots = round.take();
  assert.equal(shots.length, 1);
  assert.equal(shots[0].landing.yaw, 7);
  assert.equal(shots[0].latency, 100);
  assert.deepEqual(round.take(), []);
});

test('real engine with simulated frames isolates samples from history, timeout and restart', t => {
  let now = 0;
  t.mock.method(performance, 'now', () => now);
  t.mock.method(Math, 'random', () => 0);
  let frame: FrameRequestCallback = () => {};
  const original = [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame] as const;
  globalThis.requestAnimationFrame = cb => { frame = cb; return 1; };
  globalThis.cancelAnimationFrame = () => {};
  t.after(() => { [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame] = original; });
  const ctx = new Proxy({}, {get: () => () => {}});
  const canvas = {width: 800, height: 600, getContext: () => ctx} as unknown as HTMLCanvasElement;
  const engine = new FlickingEngine(canvas, {duration: 30, targetSize: 'medium'});
  engine.start();
  now = 230;
  engine.onClick();
  engine.onMouseMove(10,0);
  assert.equal(engine.onClick(), true);
  assert.deepEqual(engine.takeFirstShots(), []);
  now = 250;
  frame(now);
  engine.pause();
  engine.resume();
  engine.onClick();
  now = 2400;
  engine.onClick();
  frame(now);
  now += 100;
  engine.onClick();
  engine.stop();
  assert.equal(engine.getResults().expiredTargets, 1);
  assert.doesNotMatch(JSON.stringify(engine.getResults()), /landing|shownMs|pressedMs|yaw|pitch/);
  assert.deepEqual(engine.takeFirstShots().map(s=>[s.number,s.latency]), [[1,230],[3,100]]);
  engine.start();
  engine.stop();
  assert.deepEqual(engine.takeFirstShots(), []);
  engine.destroy();
});
