import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acquirePointerLock } from '../src/lib/pointer-lock-request.ts';

class LockDocument extends EventTarget { pointerLockElement: unknown = null; }
test('legacy void request waits for lock and never claims confirmed raw input', async () => {
  const doc = new LockDocument();
  const element = { requestPointerLock() { setTimeout(() => { doc.pointerLockElement = element; doc.dispatchEvent(new Event('pointerlockchange')); }, 5); } };
  assert.deepEqual(await acquirePointerLock(element, doc), { mode: 'standard', reason: 'none' });
});
test('Promise resolution alone is not a lock', async () => {
  assert.deepEqual(await acquirePointerLock({ requestPointerLock: async () => {} }, new LockDocument(), undefined, 10), { mode: 'none', reason: 'timeout' });
});
test('raw Promise API succeeds only with matching element', async () => {
  const doc = new LockDocument();
  const element = { async requestPointerLock() { doc.pointerLockElement = element; } };
  assert.deepEqual(await acquirePointerLock(element, doc), { mode: 'raw', reason: 'none' });
});
test('raw unsupported retries standard once', async () => {
  const doc = new LockDocument(); let calls = 0;
  const element = { async requestPointerLock() { calls++; if (calls === 1) throw new DOMException('unsupported', 'NotSupportedError'); doc.pointerLockElement = element; } };
  assert.deepEqual(await acquirePointerLock(element, doc), { mode: 'standard', reason: 'none' });
  assert.equal(calls, 2);
});
test('denied activation does not trigger an automatic retry', async () => {
  let calls = 0;
  const element = { async requestPointerLock() { calls++; throw new DOMException('denied', 'NotAllowedError'); } };
  assert.deepEqual(await acquirePointerLock(element, new LockDocument()), { mode: 'none', reason: 'permission' });
  assert.equal(calls, 1);
});
test('legacy error event resolves failure instead of false success', async () => {
  const doc = new LockDocument();
  const element = { requestPointerLock() { setTimeout(() => doc.dispatchEvent(new Event('pointerlockerror')), 1); } };
  assert.deepEqual(await acquirePointerLock(element, doc), { mode: 'none', reason: 'browser_error' });
});
test('abort cleans up a pending request', async () => {
  const controller = new AbortController();
  const result = acquirePointerLock({ requestPointerLock() {} }, new LockDocument(), controller.signal);
  controller.abort();
  assert.deepEqual(await result, { mode: 'none', reason: 'cancelled' });
});

test('late raw error cannot reject the following standard Promise request', async () => {
  const doc = new LockDocument();
  let count = 0;
  const element = { async requestPointerLock() {
    if (++count === 1) {
      setTimeout(() => doc.dispatchEvent(new Event('pointerlockerror')), 1);
      throw new DOMException('raw unavailable', 'NotSupportedError');
    }
    await new Promise(resolve => setTimeout(resolve, 20));
    doc.pointerLockElement = element;
    doc.dispatchEvent(new Event('pointerlockchange'));
  }};
  assert.deepEqual(await acquirePointerLock(element,doc),{mode:'standard',reason:'none'});
  assert.equal(count,2);
});
