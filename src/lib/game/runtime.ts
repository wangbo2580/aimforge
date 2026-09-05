export const AIM_ENGINE_VERSION = 'angular-v2';
export const MAX_SIMULATION_DELTA_SECONDS = 0.05;

export const SCORING_VERSION = {
  gridshot: 'gridshot-v1',
  tracking: 'tracking-v1',
  flicking: 'flicking-v1',
} as const;

export function clampSimulationDeltaSeconds(rawDeltaSeconds: number): number {
  if (!Number.isFinite(rawDeltaSeconds) || rawDeltaSeconds <= 0) return 0;
  return Math.min(rawDeltaSeconds, MAX_SIMULATION_DELTA_SECONDS);
}

export class ElapsedInterval {
  private elapsedSeconds = 0;
  private intervalSeconds: number;
  private nextIntervalSeconds: () => number;

  constructor(nextIntervalSeconds: () => number) {
    this.nextIntervalSeconds = nextIntervalSeconds;
    this.intervalSeconds = Math.max(0.001, nextIntervalSeconds());
  }

  tick(deltaSeconds: number): boolean {
    this.elapsedSeconds += Math.max(0, deltaSeconds);
    if (this.elapsedSeconds < this.intervalSeconds) return false;
    this.elapsedSeconds %= this.intervalSeconds;
    this.intervalSeconds = Math.max(0.001, this.nextIntervalSeconds());
    return true;
  }

  reset() {
    this.elapsedSeconds = 0;
    this.intervalSeconds = Math.max(0.001, this.nextIntervalSeconds());
  }
}

export interface FrameQualitySummary {
  frameCount: number;
  frameDeltaP50Ms: number;
  frameDeltaP95Ms: number;
  framesOver50Ms: number;
}

function percentile(sortedValues: number[], ratio: number): number {
  if (sortedValues.length === 0) return 0;
  const index = Math.min(sortedValues.length - 1, Math.ceil(sortedValues.length * ratio) - 1);
  return sortedValues[index];
}

export class FrameQualitySampler {
  private samplesMs: number[] = [];
  private framesOver50Ms = 0;
  private maxSamples: number;

  constructor(maxSamples = 30_000) {
    this.maxSamples = maxSamples;
  }

  record(deltaSeconds: number) {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
    const deltaMs = deltaSeconds * 1000;
    if (deltaMs > 50) this.framesOver50Ms += 1;
    if (this.samplesMs.length < this.maxSamples) this.samplesMs.push(deltaMs);
  }

  summarize(): FrameQualitySummary {
    const sorted = [...this.samplesMs].sort((a, b) => a - b);
    return {
      frameCount: this.samplesMs.length,
      frameDeltaP50Ms: Number(percentile(sorted, 0.5).toFixed(2)),
      frameDeltaP95Ms: Number(percentile(sorted, 0.95).toFixed(2)),
      framesOver50Ms: this.framesOver50Ms,
    };
  }
}

export function calculateCanvasBitmapSize(
  logicalWidth: number,
  logicalHeight: number,
  devicePixelRatio: number
) {
  const dpr = Math.min(3, Math.max(1, Number.isFinite(devicePixelRatio) ? devicePixelRatio : 1));
  return {
    width: Math.max(1, Math.round(logicalWidth * dpr)),
    height: Math.max(1, Math.round(logicalHeight * dpr)),
    dpr,
  };
}
