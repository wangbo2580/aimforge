export type TrainingCapability = 'mouse-ready' | 'touch-only' | 'capture-unavailable';

/** Capability detection, not a browser/OS blacklist; a tablet with a mouse can qualify. */
export function trainingCapability(input: { pointerLock: boolean; coarsePointer: boolean; finePointer: boolean }): TrainingCapability {
  if (input.coarsePointer && !input.finePointer) return 'touch-only';
  return input.pointerLock ? 'mouse-ready' : 'capture-unavailable';
}

export function readTrainingCapability(): TrainingCapability {
  return trainingCapability({
    pointerLock: typeof document.documentElement.requestPointerLock === 'function',
    coarsePointer: window.matchMedia('(any-pointer: coarse)').matches,
    finePointer: window.matchMedia('(any-pointer: fine)').matches,
  });
}

export function pointerLockOutcomeEvent(reason: string) {
  if (reason === 'cancelled') return 'pointer_lock_cancelled';
  if (reason === 'unsupported') return 'pointer_lock_unavailable';
  return 'pointer_lock_failed';
}
