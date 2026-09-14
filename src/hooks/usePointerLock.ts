import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { acquirePointerLock, type PointerLockResult } from '@/lib/pointer-lock-request';

export type PointerLockMode = PointerLockResult['mode'];
export function usePointerLock(elementRef: RefObject<HTMLElement | null>) {
  const [isLocked, setIsLocked] = useState(false);
  const [lockMode, setLockMode] = useState<PointerLockMode>('none');
  const [rawInputSupported, setRawInputSupported] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const failureReason = useRef<PointerLockResult['reason']>('none');
  const pending = useRef<{ controller: AbortController; promise: Promise<PointerLockMode> } | null>(null);

  const requestLock = useCallback((): Promise<PointerLockMode> => {
    if (pending.current) return pending.current.promise;
    const element = elementRef.current;
    if (!element) { failureReason.current = 'unsupported'; return Promise.resolve('none'); }
    const controller = new AbortController();
    const promise = acquirePointerLock(element, document, controller.signal).then((result) => {
      if (controller.signal.aborted) { failureReason.current = 'cancelled'; return 'none' as const; }
      failureReason.current = result.reason;
      setLockMode(result.mode);
      setIsLocked(result.mode !== 'none' && document.pointerLockElement === element);
      setRawInputSupported(result.mode === 'raw' ? true : result.mode === 'standard' ? false : null);
      setError(result.mode === 'none' ? result.reason : null);
      return result.mode;
    }).finally(() => { if (pending.current?.controller === controller) pending.current = null; });
    pending.current = { controller, promise };
    return promise;
  }, [elementRef]);

  const exitLock = useCallback(() => {
    if (document.pointerLockElement === elementRef.current) document.exitPointerLock();
  }, [elementRef]);

  useEffect(() => {
    const changed = () => {
      // The request owns acquisition state; do not start training with an unconfirmed input tier.
      if (pending.current) return;
      const locked = document.pointerLockElement === elementRef.current;
      setIsLocked(locked);
      if (!locked) setLockMode('none');
    };
    document.addEventListener('pointerlockchange', changed);
    return () => {
      pending.current?.controller.abort();
      document.removeEventListener('pointerlockchange', changed);
    };
  }, [elementRef]);

  return { isLocked, lockMode, rawInputSupported, requestLock, exitLock, error, failureReason };
}
