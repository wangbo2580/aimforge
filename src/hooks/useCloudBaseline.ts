'use client';

import { useEffect, useState } from 'react';
import type { BaselineRun } from '@/lib/baseline';
import type { TrainingConfig } from '@/types/game';
import { parseTrainingSpeed } from '@/lib/training-difficulty';

interface CloudBaselineState {
  runs: BaselineRun[];
  total: number | null;
}

const EMPTY_STATE: CloudBaselineState = { runs: [], total: null };

export function useCloudBaseline(enabled: boolean) {
  const [state, setState] = useState<CloudBaselineState>(EMPTY_STATE);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetch('/api/sync/runs?limit=3', { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        if (!Array.isArray(data.runs)) return;
        const runs = data.runs.flatMap((run: Record<string, unknown>) => {
          const trainingType = run.training_type;
          const score = run.score;
          const accuracy = run.accuracy;
          const timestamp = typeof run.client_run_id === 'string' ? Number(run.client_run_id) : NaN;
          const duration = run.duration;
          const targetSize = run.target_size;
          const inputMode = run.input_mode;
          const aimEngine = run.aim_engine;
          const config: TrainingConfig | undefined = typeof duration === 'number'
            && (targetSize === 'micro' || targetSize === 'small' || targetSize === 'medium' || targetSize === 'large')
            ? {
                duration,
                targetSize: targetSize as TrainingConfig['targetSize'],
                targetCount: typeof run.target_count === 'number' ? run.target_count : undefined,
                movePattern: run.move_pattern === 'linear' || run.move_pattern === 'curve' || run.move_pattern === 'random' || run.move_pattern === 'strafe'
                  ? run.move_pattern
                  : undefined,
                speed: parseTrainingSpeed(run.speed),
                targetDistance: run.target_distance === 'close' || run.target_distance === 'medium' || run.target_distance === 'far' || run.target_distance === 'extreme'
                  ? run.target_distance
                  : undefined,
                targetLifetimeMs: typeof run.target_lifetime_ms === 'number' ? run.target_lifetime_ms : undefined,
                difficultyLevel: run.difficulty_level === 'foundation' || run.difficulty_level === 'standard' || run.difficulty_level === 'advanced' || run.difficulty_level === 'challenge' || run.difficulty_level === 'custom'
                  ? run.difficulty_level
                  : undefined,
              }
            : undefined;
          return (trainingType === 'gridshot' || trainingType === 'tracking' || trainingType === 'flicking')
            && typeof score === 'number'
            && typeof accuracy === 'number'
            && Number.isFinite(timestamp)
            ? [{
                trainingType,
                score,
                accuracy,
                timestamp,
                duration: typeof duration === 'number' ? duration : undefined,
                config,
                inputMode: inputMode === 'raw' || inputMode === 'pointer-lock' || inputMode === 'browser-fallback' ? inputMode : undefined,
                aimEngine: aimEngine === 'angular' || aimEngine === 'cursor' ? aimEngine : undefined,
                engineVersion: typeof run.engine_version === 'string' ? run.engine_version : undefined,
                scoringVersion: typeof run.scoring_version === 'string' ? run.scoring_version : undefined,
                comparisonKey: typeof run.comparison_key === 'string' ? run.comparison_key : undefined,
                sensitivityFactor: typeof run.sensitivity_factor === 'number' ? run.sensitivity_factor : undefined,
                runValidity: run.run_validity === 'valid' || run.run_validity === 'low-confidence' ? run.run_validity : undefined,
              } satisfies BaselineRun]
            : [];
        });
        setState({
          runs,
          total: typeof data.cloudTotal === 'number' ? data.cloudTotal : runs.length,
        });
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) {
          setState(EMPTY_STATE);
        }
      });
    return () => controller.abort();
  }, [enabled]);

  return state;
}
