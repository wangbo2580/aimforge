'use client';

import { useEffect, useState } from 'react';
import type { BaselineRun } from '@/lib/baseline';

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
          return (trainingType === 'gridshot' || trainingType === 'tracking' || trainingType === 'flicking')
            && typeof score === 'number'
            && typeof accuracy === 'number'
            && Number.isFinite(timestamp)
            ? [{ trainingType, score, accuracy, timestamp } satisfies BaselineRun]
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
