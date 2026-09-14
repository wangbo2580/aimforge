// 游戏类型定义

export type TrainingType = 'gridshot' | 'tracking' | 'flicking';

export type GameState = 'idle' | 'countdown' | 'playing' | 'paused' | 'finished';

export type TargetSize = 'micro' | 'small' | 'medium' | 'large';

export type TrackingPattern = 'linear' | 'curve' | 'random' | 'strafe';

export type Speed = 'slow' | 'medium' | 'fast' | 'extreme';

export type DifficultyLevel = 'foundation' | 'standard' | 'advanced' | 'challenge' | 'custom';

export type SoundPreset = 'pistol' | 'rifle' | 'smg' | 'shotgun';

// 目标对象
export interface Target {
  id: string;
  x: number;
  y: number;
  radius: number;
  createdAt: number;
  isHit: boolean;
  yaw?: number;
  pitch?: number;
  angularRadius?: number;
  // Tracking专用
  velocityX?: number;
  velocityY?: number;
}

// 训练配置
export interface TrainingConfig {
  // 通用配置
  duration: number; // 训练时长(秒)
  targetSize: TargetSize;
  difficultyLevel?: DifficultyLevel;
  targetLifetimeMs?: number;

  // Gridshot配置
  targetCount?: number; // 同时目标数

  // Tracking配置
  movePattern?: TrackingPattern;
  speed?: Speed;

  // Flicking配置
  targetDistance?: 'close' | 'medium' | 'far' | 'extreme';
}

// 训练结果
export interface TrainingResult {
  aimEvidence?: import('../lib/game/aim-evidence').AimEvidence;
  trainingType: TrainingType;
  score: number;
  accuracy: number;
  avgReactionTime: number;
  bestReactionTime: number;
  totalTargets: number;
  hits: number;
  misses: number;
  clickMisses?: number;
  expiredTargets?: number;
  trackingTime?: number;
  totalActiveTime?: number;
  duration: number;
  timestamp: number;
  config: TrainingConfig;
  inputMode?: 'raw' | 'pointer-lock' | 'browser-fallback';
  calibrationMultiplier?: number;
  sensitivityFactor?: number;
  sensitivityProfile?: SensitivityProfile;
  aimEngine?: 'cursor' | 'angular';
  routineId?: string;
  routineStepId?: string;
  routineStepName?: string;
  engineVersion?: string;
  scoringVersion?: string;
  comparisonKey?: string;
  frameCount?: number;
  frameDeltaP50Ms?: number;
  frameDeltaP95Ms?: number;
  framesOver50Ms?: number;
  viewportWidth?: number;
  viewportHeight?: number;
  devicePixelRatio?: number;
  runValidity?: 'valid' | 'low-confidence' | 'incomplete';
  invalidReason?: 'no_tracking_input' | 'not_enough_attempts';
}

// 敏感度配置
export interface SensitivityConfig {
  game: 'cs2' | 'valorant' | 'custom';
  sensitivity: number;
  dpi: number;
  mYaw?: number; // CS2专用
  cm360?: number; // 计算值
  calibrationMultiplier?: number;
}

// Immutable snapshot attached to a completed run. Coach and comparison logic
// must use the setting that produced the run, not whatever is selected later.
export interface SensitivityProfile {
  game: SensitivityConfig['game'];
  sensitivity: number;
  dpi: number;
  edpi?: number;
  cm360: number;
  calibrationMultiplier: number;
}

// 游戏设置
export interface GameSettings {
  sensitivity: SensitivityConfig;
  crosshairColor: string;
  crosshairSize: number;
  targetSize: TargetSize;
  soundEnabled: boolean;
  soundPreset: SoundPreset;
  soundVolume: number;
}

// 目标大小映射
export const TARGET_SIZES: Record<TargetSize, number> = {
  micro: 16,
  small: 25,
  medium: 40,
  large: 60,
};

// 速度映射
export const SPEED_VALUES: Record<Speed, number> = {
  slow: 2,
  medium: 4,
  fast: 7,
  extreme: 10.5,
};

// 默认训练配置
export const DEFAULT_TRAINING_CONFIG: TrainingConfig = {
  duration: 30,
  targetSize: 'medium',
  difficultyLevel: 'standard',
  targetCount: 3,
  movePattern: 'strafe',
  speed: 'medium',
  targetDistance: 'medium',
};

// 默认设置
export const DEFAULT_SETTINGS: GameSettings = {
  sensitivity: {
    game: 'cs2',
    sensitivity: 2.0,
    dpi: 800,
    mYaw: 0.022,
    calibrationMultiplier: 1,
  },
  crosshairColor: '#ffffff',
  crosshairSize: 10,
  targetSize: 'medium',
  soundEnabled: true,
  soundPreset: 'pistol',
  soundVolume: 0.5,
};
