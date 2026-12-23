import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

// Run the real component effects with a local clock and inert script elements.
// No requests, impressions or publisher code are involved.
const source = readFileSync(new URL('../src/components/ads/AdsterraAdSlot.tsx', import.meta.url), 'utf8');
const js = ts.transpileModule(source + '\nexport { Banner, SizedSlot };', {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function fixture({ viewport = 1440, width = 900, phone = false, blocked = false, choice = 'granted' } = {}) {
  const events = [], scripts = [], timers = new Map(), listeners = new Map(), states = [];
  let observe, cleanup, now = 0;
  const root = {
    clientWidth: width,
    getBoundingClientRect: () => ({ width, left: (viewport - width) / 2, top: 400 }),
    appendChild: node => scripts.push(node),
    replaceChildren: () => { scripts.length = 0; },
    querySelector: () => root.frame,
    addEventListener: (key, fn) => listeners.set(key, fn),
    removeEventListener: key => listeners.delete(key),
  };
  const window = {
    ...root, innerHeight: 800, matchMedia: () => ({ matches: phone }),
    setTimeout(fn, ms) { timers.set(fn, now + ms); return fn; },
    clearTimeout(fn) { timers.delete(fn); },
  };
  const document = { ...root, documentElement: { clientWidth: viewport }, createElement: () => ({ setAttribute() {} }) };
  const hooks = {
    useRef: () => ({ current: root }),
    useState(init) {
      const i = states.length;
      states.push(typeof init === 'function' ? init() : init);
      return [states[i], value => { states[i] = value; }];
    },
    useEffect(fn) { cleanup = fn(); },
    useLayoutEffect(fn) { cleanup = fn(); },
  };
  const modules = {
    react: hooks, 'react/jsx-runtime': { jsx: () => null, jsxs: () => null },
    '@/lib/site-events': { reportSiteEvent(name, props) {
      if (blocked) throw Error('analytics disabled');
      events.push({ name, ...props });
    } },
  };
  const exports = {};
  runInNewContext(js, {
    exports, require: id => modules[id] ?? {}, window, document, navigator: { onLine: true },
    performance: { now: () => now, getEntriesByName: () => [{ transferSize: 300, decodedBodySize: 0 }] },
    MutationObserver: class { constructor(fn) { observe = fn; } observe() {} disconnect() {} },
  });
  return {
    events, scripts, listeners, states,
    measure() { exports.SizedSlot({ choice, automatic: false }); return states; },
    mount() { exports.Banner({ id: 'test', width, delivery: 'consent' }); return scripts[1]; },
    frame(doc) { root.frame = { isConnected: true, contentDocument: doc }; observe(); },
    tick(ms) {
      now += ms;
      for (const [fn, due] of timers) if (due <= now) { timers.delete(fn); fn(); }
    },
    stop() { cleanup(); },
  };
}

test('mobile can use centered gutters without overflowing or requesting before permission', () => {
  assert.deepEqual(fixture({ viewport: 320, width: 256 }).measure(), [320, true]);
  assert.deepEqual(fixture({ viewport: 319, width: 287 }).measure(), [319, false]);
  assert.deepEqual(fixture({ viewport: 390, width: 358, choice: 'ask' }).measure(), [358, false]);
  assert.deepEqual(fixture({ viewport: 390, width: 0 }).measure(), [0, false]);
  for (const [width, phone, expected] of [[320, false, 320], [727, false, 320], [728, false, 728], [812, true, 320]]) {
    const f = fixture({ width, phone });
    const tag = f.mount();
    assert.ok(f.scripts[0].text.includes('"width":' + expected + ','));
    assert.equal(tag.fetchPriority, 'high');
    assert.equal(f.scripts.length, 2);
    f.stop();
  }
});

test('slow script gets its own frame deadline and masked resource sizes do not remove a creative', () => {
  const f = fixture();
  const tag = f.mount();
  f.tick(19000);
  tag.onload();
  f.tick(3000);
  f.frame(null);
  f.tick(21000);
  f.stop();
  assert.deepEqual(f.events.map(e => e.name), ['ad_slot_eligible','ad_slot_request','ad_slot_script_loaded','ad_slot_frame']);
});

test('page exit and SPA teardown record the last stage once, without inventing impressions', () => {
  for (const phase of ['request', 'script', 'frame']) {
    const f = fixture(), tag = f.mount();
    if (phase !== 'request') tag.onload();
    if (phase === 'frame') f.frame(null);
    f.listeners.get('pagehide')({ persisted: true });
    f.tick(1200);
    f.listeners.get('pagehide')({ persisted: false });
    f.stop();
    assert.equal(f.events.filter(e => e.reason).length, 1);
    assert.equal(f.events.at(-1).name, phase === 'frame' ? 'ad_slot_exit_after_frame' : 'ad_slot_aborted');
    assert.equal(f.events.at(-1).phase, phase);
    assert.equal(f.events.at(-1).elapsed_ms, 1200);
    assert.equal(f.listeners.size, 0);
  }
});

test('a missing frame fails once and analytics failures do not block or re-request the tag', () => {
  const f = fixture();
  f.mount().onload();
  f.tick(20001);
  f.stop();
  assert.equal(f.events.filter(e => e.name === 'ad_slot_error' && e.reason === 'no_frame').length, 1);
  const blocked = fixture({ blocked: true });
  blocked.mount().onerror();
  blocked.tick(1);
  assert.equal(blocked.states[1], true);
  assert.equal(blocked.scripts.length, 2);
  blocked.stop();
});
