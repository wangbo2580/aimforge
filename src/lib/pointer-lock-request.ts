export type PointerLockResult = {
  mode: 'none' | 'raw' | 'standard';
  reason: 'none' | 'unsupported' | 'permission' | 'timeout' | 'cancelled' | 'browser_error';
};
type LockDocument = EventTarget & { readonly pointerLockElement: unknown };
type LockElement = { requestPointerLock?: (options?: { unadjustedMovement?: boolean }) => Promise<void> | void };

function attempt(element: LockElement, doc: LockDocument, raw: boolean, signal?: AbortSignal, timeoutMs = 3000): Promise<{ locked: boolean; rawConfirmed: boolean; error: string }> {
  return new Promise((resolve) => {
    let settled = false;
    let promiseAPI = false;
    let promiseResolved = false;
    let requestReturned = false;
    let rejectionTimer: ReturnType<typeof setTimeout> | undefined;
    const finish = (locked: boolean, error = '') => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(rejectionTimer);
      doc.removeEventListener('pointerlockchange', changed);
      doc.removeEventListener('pointerlockerror', failed);
      signal?.removeEventListener('abort', cancelled);
      resolve({ locked, rawConfirmed: locked && raw && promiseAPI, error });
    };
    const changed = () => { if (requestReturned && (!promiseAPI || promiseResolved) && doc.pointerLockElement === element) finish(true); };
    // A rejected raw request can dispatch its error after the standard retry
    // starts. Only legacy void APIs need the unscoped DOM error signal.
    const failed = () => {
      clearTimeout(rejectionTimer);
      rejectionTimer = setTimeout(() => {
        if (!promiseAPI) finish(false, 'BrowserError');
      }, 0);
    };
    const cancelled = () => finish(false, 'AbortError');
    const timer = setTimeout(() => finish(false, 'TimeoutError'), timeoutMs);
    doc.addEventListener('pointerlockchange', changed);
    doc.addEventListener('pointerlockerror', failed);
    signal?.addEventListener('abort', cancelled, { once: true });
    if (signal?.aborted) { cancelled(); return; }
    try {
      const pending = element.requestPointerLock!(raw ? { unadjustedMovement: true } : undefined);
      promiseAPI = !!pending && typeof pending.then === 'function';
      requestReturned = true;
      if (promiseAPI) pending!.then(() => { promiseResolved = true; changed(); }, (error: unknown) => finish(false, error instanceof Error ? error.name : 'BrowserError'));
      changed();
    } catch (error) { finish(false, error instanceof Error ? error.name : 'BrowserError'); }
  });
}

export async function acquirePointerLock(element: LockElement, doc: LockDocument, signal?: AbortSignal, timeoutMs = 3000): Promise<PointerLockResult> {
  if (!element.requestPointerLock) return { mode: 'none', reason: 'unsupported' };
  let result = await attempt(element, doc, true, signal, timeoutMs);
  if (result.locked) return { mode: result.rawConfirmed ? 'raw' : 'standard', reason: 'none' };
  // Retry only the documented raw-input capability failure, not denied activation or policy.
  if (result.error === 'NotSupportedError') {
    result = await attempt(element, doc, false, signal, timeoutMs);
    if (result.locked) return { mode: 'standard', reason: 'none' };
  }
  const reason = result.error === 'AbortError' ? 'cancelled'
    : result.error === 'TimeoutError' ? 'timeout'
    : ['NotAllowedError', 'SecurityError'].includes(result.error) ? 'permission'
    : result.error === 'NotSupportedError' ? 'unsupported' : 'browser_error';
  return { mode: 'none', reason };
}
