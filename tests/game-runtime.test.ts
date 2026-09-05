import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateCanvasBitmapSize,
  clampSimulationDeltaSeconds,
  ElapsedInterval,
  FrameQualitySampler,
  MAX_SIMULATION_DELTA_SECONDS,
} from '../src/lib/game/runtime.ts';

test('simulation delta rejects invalid values and caps long frames', () => {
  assert.equal(clampSimulationDeltaSeconds(-1), 0);
  assert.equal(clampSimulationDeltaSeconds(Number.NaN), 0);
  assert.equal(clampSimulationDeltaSeconds(1 / 144), 1 / 144);
  assert.equal(clampSimulationDeltaSeconds(0.5), MAX_SIMULATION_DELTA_SECONDS);
});

test('time-based motion is equivalent at 60Hz and 144Hz', () => {
  const simulate = (fps: number) => {
    let distance = 0;
    for (let frame = 0; frame < fps * 10; frame += 1) {
      distance += 5.6 * clampSimulationDeltaSeconds(1 / fps);
    }
    return distance;
  };

  assert.ok(Math.abs(simulate(60) - simulate(144)) < 0.000001);
});

test('random direction interval depends on elapsed time, not frame count', () => {
  const countTriggers = (fps: number) => {
    const timer = new ElapsedInterval(() => 0.5);
    let triggers = 0;
    for (let index = 0; index < Math.ceil(fps * 1.01); index += 1) {
      if (timer.tick(1 / fps)) triggers += 1;
    }
    return triggers;
  };
  assert.equal(countTriggers(60), countTriggers(144));
  assert.equal(countTriggers(60), 2);
});

test('frame quality summary preserves raw stalls for diagnostics', () => {
  const sampler = new FrameQualitySampler();
  [0.01, 0.016, 0.02, 0.08].forEach((value) => sampler.record(value));
  assert.deepEqual(sampler.summarize(), {
    frameCount: 4,
    frameDeltaP50Ms: 16,
    frameDeltaP95Ms: 80,
    framesOver50Ms: 1,
  });
});

test('canvas bitmap size respects DPR while retaining logical coordinates', () => {
  assert.deepEqual(calculateCanvasBitmapSize(800, 450, 2), { width: 1600, height: 900, dpr: 2 });
  assert.deepEqual(calculateCanvasBitmapSize(800, 450, 9), { width: 2400, height: 1350, dpr: 3 });
});
