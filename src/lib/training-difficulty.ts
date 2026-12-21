import type { DifficultyLevel, Speed, TargetSize, TrainingConfig, TrainingType } from '../types/game';

export const GUIDED_DIFFICULTIES: Exclude<DifficultyLevel, 'custom'>[] = [
  'foundation',
  'standard',
  'advanced',
  'challenge',
];

export const DIFFICULTY_LABELS: Record<Exclude<DifficultyLevel, 'custom'>, { en: string; zh: string; detailEn: string; detailZh: string }> = {
  foundation: { en: 'Foundation', zh: '基础', detailEn: 'Build clean control', detailZh: '建立稳定控制' },
  standard: { en: 'Standard', zh: '标准', detailEn: 'Recommended baseline', detailZh: '推荐基准难度' },
  advanced: { en: 'Advanced', zh: '进阶', detailEn: 'Tighter mode-specific pressure', detailZh: '当前模式更高压力' },
  challenge: { en: 'Challenge', zh: '挑战', detailEn: 'Maximum mode-specific difficulty', detailZh: '当前模式最高难度' },
};

const PRESETS: Record<TrainingType, Record<Exclude<DifficultyLevel, 'custom'>, Partial<TrainingConfig>>> = {
  gridshot: {
    foundation: { targetSize: 'large', targetCount: 2, targetLifetimeMs: 4000 },
    standard: { targetSize: 'medium', targetCount: 3, targetLifetimeMs: 3000 },
    advanced: { targetSize: 'small', targetCount: 5, targetLifetimeMs: 1800 },
    challenge: { targetSize: 'micro', targetCount: 7, targetLifetimeMs: 1100 },
  },
  tracking: {
    foundation: { targetSize: 'large', movePattern: 'linear', speed: 'slow' },
    standard: { targetSize: 'medium', movePattern: 'strafe', speed: 'medium' },
    advanced: { targetSize: 'small', movePattern: 'curve', speed: 'fast' },
    challenge: { targetSize: 'micro', movePattern: 'random', speed: 'extreme' },
  },
  flicking: {
    foundation: { targetSize: 'large', targetDistance: 'close', targetLifetimeMs: 2600 },
    standard: { targetSize: 'medium', targetDistance: 'medium', targetLifetimeMs: 2000 },
    advanced: { targetSize: 'small', targetDistance: 'far', targetLifetimeMs: 1400 },
    challenge: { targetSize: 'micro', targetDistance: 'extreme', targetLifetimeMs: 900 },
  },
};

export function getDifficultyPreset(trainingType: TrainingType, level: Exclude<DifficultyLevel, 'custom'>) {
  return { ...PRESETS[trainingType][level], difficultyLevel: level } satisfies Partial<TrainingConfig>;
}

export function resolveTrainingConfigForMode(config: TrainingConfig, trainingType: TrainingType): TrainingConfig {
  const level = config.difficultyLevel ?? 'standard';
  if (level === 'custom') {
    if (trainingType === 'tracking' || config.targetLifetimeMs != null) return config;
    return { ...config, targetLifetimeMs: trainingType === 'flicking' ? 2000 : 3000 };
  }
  return {
    ...config,
    ...PRESETS[trainingType][level],
    difficultyLevel: level,
  };
}

export function parseTrainingSpeed(value: unknown): Speed | undefined {
  return value === 'slow' || value === 'medium' || value === 'fast' || value === 'extreme'
    ? value
    : undefined;
}

const SIZE_ORDER: TargetSize[] = ['large', 'medium', 'small', 'micro'];
const SPEED_ORDER: Speed[] = ['slow', 'medium', 'fast', 'extreme'];

export function getSingleStepChallenge(config: TrainingConfig, trainingType: TrainingType): Partial<TrainingConfig> | null {
  const sizeIndex = SIZE_ORDER.indexOf(config.targetSize);
  if (sizeIndex >= 0 && sizeIndex < SIZE_ORDER.length - 1) {
    return { targetSize: SIZE_ORDER[sizeIndex + 1], difficultyLevel: 'custom' };
  }

  if (trainingType === 'tracking') {
    const speedIndex = SPEED_ORDER.indexOf(config.speed ?? 'medium');
    if (speedIndex < SPEED_ORDER.length - 1) return { speed: SPEED_ORDER[speedIndex + 1], difficultyLevel: 'custom' };
    if (config.movePattern !== 'random') return { movePattern: 'random', difficultyLevel: 'custom' };
  }

  if (trainingType === 'gridshot') {
    const targetCount = config.targetCount ?? 3;
    if (targetCount < 7) return { targetCount: Math.min(7, targetCount + 2), difficultyLevel: 'custom' };
    const lifetime = config.targetLifetimeMs ?? 3000;
    if (lifetime > 1100) return { targetLifetimeMs: Math.max(1100, lifetime - 400), difficultyLevel: 'custom' };
  }

  if (trainingType === 'flicking') {
    const distances: NonNullable<TrainingConfig['targetDistance']>[] = ['close', 'medium', 'far', 'extreme'];
    const distanceIndex = distances.indexOf(config.targetDistance ?? 'medium');
    if (distanceIndex < distances.length - 1) return { targetDistance: distances[distanceIndex + 1], difficultyLevel: 'custom' };
    const lifetime = config.targetLifetimeMs ?? 2000;
    if (lifetime > 900) return { targetLifetimeMs: Math.max(900, lifetime - 300), difficultyLevel: 'custom' };
  }

  return null;
}

export function getSingleStepRelief(config: TrainingConfig, trainingType: TrainingType): Partial<TrainingConfig> | null {
  const sizeIndex = SIZE_ORDER.indexOf(config.targetSize);
  if (sizeIndex > 0) {
    return { targetSize: SIZE_ORDER[sizeIndex - 1], difficultyLevel: 'custom' };
  }

  if (trainingType === 'tracking') {
    const speedIndex = SPEED_ORDER.indexOf(config.speed ?? 'medium');
    if (speedIndex > 0) return { speed: SPEED_ORDER[speedIndex - 1], difficultyLevel: 'custom' };
    const patterns: NonNullable<TrainingConfig['movePattern']>[] = ['linear', 'strafe', 'curve', 'random'];
    const patternIndex = patterns.indexOf(config.movePattern ?? 'strafe');
    if (patternIndex > 0) return { movePattern: patterns[patternIndex - 1], difficultyLevel: 'custom' };
  }

  if (trainingType === 'gridshot') {
    const lifetime = config.targetLifetimeMs ?? 3000;
    if (lifetime < 4000) return { targetLifetimeMs: Math.min(4000, lifetime + 400), difficultyLevel: 'custom' };
    const targetCount = config.targetCount ?? 3;
    if (targetCount > 1) return { targetCount: Math.max(1, targetCount - 2), difficultyLevel: 'custom' };
  }

  if (trainingType === 'flicking') {
    const lifetime = config.targetLifetimeMs ?? 2000;
    if (lifetime < 2600) return { targetLifetimeMs: Math.min(2600, lifetime + 300), difficultyLevel: 'custom' };
    const distances: NonNullable<TrainingConfig['targetDistance']>[] = ['close', 'medium', 'far', 'extreme'];
    const distanceIndex = distances.indexOf(config.targetDistance ?? 'medium');
    if (distanceIndex > 0) return { targetDistance: distances[distanceIndex - 1], difficultyLevel: 'custom' };
  }

  return null;
}
