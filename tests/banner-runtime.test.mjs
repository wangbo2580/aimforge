import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

// Run the real component effects with a local clock and inert script elements.
// No requests, impressions or publisher code are involved.
const source = readFileSync(new URL('../src/components/ads/NativeAdSlot.tsx', import.meta.url), 'utf8');
const js = ts.transpileModule(source + '\nexport { Banner, SizedSlot };', {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function fixture({ arm = 'native', status, duration, online = true, viewport = 1440, width = 900, phone = false, blocked = false, insertError = false, choice = 'granted' } = {}) {
  const events = [], scripts = [], timers = new Map(), listeners = new Map(), states = [];
  let observe, cleanup, now = 0;
  const root = {
    clientWidth: width,
    getBoundingClientRect: () => ({ width, left: (viewport - width) / 2, top: 400 }),
    appendChild: node => scripts.push(node),
    replaceChildren: () => { scripts.length = 0; },

    addEventListener: (key, fn) => listeners.set(key, fn),
    removeEventListener: key => listeners.delete(key),
  };
  const window = {
    ...root, innerHeight: 800, matchMedia: () => ({ matches: !phone }),
    setTimeout(fn, ms) { timers.set(fn, now + ms); return fn; },
    clearTimeout(fn) { timers.delete(fn); },
  };
  const document = { ...root, documentElement: { clientWidth: viewport }, getElementById: id => scripts.find(n => n.id === id),
    createElement: (kind) => ({
      kind, children: [], appendChild(node) {
        if (insertError && node.src) throw Error('Script insertion denied');
        this.children.push(node);
        scripts.push(node);
      },
      setAttribute(k,v) { this[k] = v; },
      querySelectorAll: () => root.item ? [root.item] : [],
    }) };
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
  const navigator = { onLine: online };
  const sessionStorage = {
    getItem: () => arm,
    setItem: (_, next) => { arm = next; },
  };
  const exports = {};
  runInNewContext(js, {
    exports, sessionStorage, require: id => modules[id] ?? {}, window, document, navigator,
    performance: { now: () => now, getEntriesByName: () => [{ startTime: now, duration, responseStatus: status, transferSize: 300, decodedBodySize: 0 }] },
    MutationObserver: class { constructor(fn) { observe = fn; } observe() {} disconnect() {} },
  });
  return {
    events, scripts, listeners, states, navigator, document,
    measure(automatic = false) { exports.SizedSlot({ choice, automatic }); return states; },
    window, sessionStorage,
    mount(trial = false) { exports.Banner({ id: 'test', trial, width, delivery: 'consent' }); return scripts[1]; },
    content(size=120) { root.item = { getBoundingClientRect: () => ({ width:size, height:size }) }; observe(); },
    tick(ms) {
      now += ms;
      for (const [fn, due] of timers) if (due <= now) { timers.delete(fn); fn(); }
    },
    stop() { cleanup(); },
  };
}

test('never request or squeeze a banner into a narrow viewport or host', () => {
  for (const width of [0, 256, 390, 720, 727, 727.9]) {
    const f = fixture({width});
    assert.deepEqual(f.measure(),[Math.floor(width),false]);
    assert.equal(fixture({width}).mount(),undefined);
  }
  assert.deepEqual(fixture({width:900,viewport:727}).measure(), [727,false]);
  for (const width of [728, 812, 1440]) {
    const f = fixture({width});
    const tag = f.mount();
    assert.equal(f.scripts[0].id, 'cs2-leaderboard-29592176');
    assert.equal(tag.fetchPriority,'high');
    assert.equal(tag.async,false);
    assert.equal(f.window.atOptions.height,90);
    assert.equal(f.window.atOptions.format,'iframe');
    f.stop();
  }
});

test('ignore tracking pixels and count a newly rendered leaderboard just once', () => {
  const f = fixture(), tag = f.mount();
  f.content(1);
  assert.equal(f.events.at(-1).name, 'ad_slot_request');
  f.content();
  tag.onload();
  f.content();
  f.tick(22000);
  f.stop();
  assert.equal(f.events.filter(e => e.name === 'ad_leaderboard_content').length, 1);
  assert.equal(f.events.filter(e => e.name === 'ad_slot_aborted' || e.name === 'ad_slot_error').length, 0);
});

test('skip a duplicate ID before any network request', () => {
  const f = fixture();
  f.document.getElementById = () => ({});
  f.mount();
  assert.equal(f.scripts.length, 0);
  assert.equal(f.events.at(-1).name, 'ad_failure_duplicate_container');
  f.stop();
});

test('slow script gets its own content deadline and masked resource sizes do not remove a creative', () => {
  const f = fixture();
  const tag = f.mount();
  f.tick(19000);
  tag.onload();
  f.tick(3000);
  f.content();
  f.tick(21000);
  f.stop();
  assert.deepEqual(f.events.map(e => e.name), ['ad_slot_eligible','ad_slot_request','ad_slot_script_loaded','ad_leaderboard_content']);
});

test('page exit and SPA teardown record the last stage once, without inventing impressions', () => {
  for (const phase of ['request', 'script']) {
    const f = fixture(), tag = f.mount();
    if (phase !== 'request') tag.onload();
    f.listeners.get('pagehide')({ persisted: true });
    f.tick(1200);
    f.listeners.get('pagehide')({ persisted: false });
    f.stop();
    assert.equal(f.events.filter(e => e.reason).length, 1);
    assert.equal(f.events.at(-1).name, 'ad_slot_aborted');
    assert.equal(f.events.at(-1).phase, phase);
    assert.equal(f.events.at(-1).elapsed_ms, 1200);
    assert.equal(f.listeners.size, 0);
  }
});

test('a missing creative fails once and analytics failures do not block or re-request the tag', () => {
  const f = fixture();
  f.mount().onload();
  f.tick(20001);
  f.stop();
  assert.equal(f.events.filter(e => e.name === 'ad_slot_error' && e.reason === 'no_content').length, 1);
  const blocked = fixture({ blocked: true });
  blocked.mount().onerror();
  blocked.tick(1);
  assert.equal(blocked.states[1], true);
  assert.equal(blocked.scripts.length, 2);
  blocked.stop();
});

test('automatic placements load without a saved grant and permission regions do not', () => {
  assert.deepEqual(fixture({ choice: 'ask' }).measure(true), [900, true]);
  assert.deepEqual(fixture({ choice: 'unavailable' }).measure(true), [900, true]);
  assert.deepEqual(fixture({ choice: 'ask' }).measure(false), [900, false]);
  assert.deepEqual(fixture({ choice: 'unavailable' }).measure(false), [900, false]);
  assert.deepEqual(fixture({ choice: 'granted' }).measure(false), [900, true]);
  for (const choice of ['denied', 'pending', 'gpc']) {
    assert.deepEqual(fixture({ choice }).measure(true), [900, false]);
  }
});

test('use the exact current publisher URLs and never rotate or retry an error without timing', () => {
  for (const width of [728, 880]) {
    const f = fixture({ width });
    const tag = f.mount();
    assert.equal(tag.src, 'https://bauval.org/22/990c69b703b175d4e350f1db4e92eb59');
    tag.onerror();
    f.tick(1);
    f.tick(50000);
    assert.equal(f.states[1], true);
    assert.equal(f.events.filter(e => e.name === 'ad_failure_script_error').length, 1);
    assert.equal(f.events.filter(e => e.name === 'ad_slot_request').length, 1);
    assert.equal(f.scripts.length, 2);
    f.stop();
  }
});

test('insertion, timeout, and CSP errors release the placement without counting a successful frame', () => {
  for (const reason of ['insert_error', 'script_timeout', 'tag_csp']) {
    const f = fixture({ insertError: reason === 'insert_error' });
    const tag = f.mount();
    if (reason === 'tag_csp') {
      f.listeners.get('securitypolicyviolation')({ disposition:'enforce', blockedURI:'https://bauval.org/', effectiveDirective:'script-src-elem' });
      tag.onerror();
    }
    f.tick(21000);
    assert.equal(f.states[1], true);
    assert.equal(f.events.filter(e => e.name === 'ad_failure_' + reason).length, 1);
    assert.equal(f.events.filter(e => e.name === 'ad_slot_request').length, reason === 'insert_error' ? 0 : 1);
    assert.equal(f.events.filter(e => e.name === 'ad_leaderboard_content').length, 0);
    f.stop();
    assert.equal(f.listeners.size, 0);
  }
});

test('defer while offline, recover once on reconnection, never refresh a loaded ad', () => {
  const f = fixture({online:false});
  f.mount();
  f.tick(45000);
  assert.equal(f.scripts.length, 0);
  f.navigator.onLine = true;
  f.listeners.get('online')();
  assert.equal(f.scripts.length, 2);
  f.navigator.onLine = false;
  f.scripts[1].onerror();
  f.tick(1);
  f.navigator.onLine = true;
  f.listeners.get('online')();
  f.scripts[1].onload();
  f.content();
  f.listeners.get('online')();
  assert.equal(f.events.filter(e => e.name === 'ad_slot_request').length, 1);
  assert.equal(f.events.filter(e => e.name === 'ad_tag_retry').length, 1);
  assert.equal(f.events.filter(e => e.name === 'ad_leaderboard_content').length, 1);
  f.stop();
  assert.equal(f.listeners.size, 0);
});

test('only gateway failures recover when a status is visible', () => {
  for (const status of [0, 200, 403, 429, 502, 503, 504]) {
    const f = fixture({status, duration: status ? 520 : 10});
    f.mount().onerror();
    f.tick(10);
    f.tick(2000);
    const retry = status >= 502;
    if (retry) {
      f.scripts[1].onerror();
      f.tick(1);
      f.tick(3000);
    }
    assert.equal(f.events.filter(e => e.name === 'ad_slot_request').length, 1);
    assert.equal(f.events.filter(e => e.name === 'ad_tag_retry').length, retry ? 1 : 0);
    assert.equal(f.events.filter(e => e.name === 'ad_slot_error').length, 1);
    f.stop();
  }
  const abandoned = fixture({status:503});
  abandoned.mount().onerror();
  abandoned.tick(5);
  abandoned.stop();
  abandoned.tick(8000);
  assert.equal(abandoned.scripts.length, 0);
});

test('a hidden tab defers the first request and a short connection reset gets only one retry', () => {
  const f = fixture({ status: 0, duration: 82 });
  f.document.hidden = true;
  f.mount();
  f.tick(30000);
  assert.equal(f.scripts.length, 0);
  f.document.hidden = false;
  f.listeners.get('visibilitychange')();
  const tag = f.scripts[1];
  tag.onerror();
  f.tick(1);
  f.tick(1801);
  assert.notEqual(f.scripts[1], tag);
  assert.equal(f.scripts[1].src, tag.src);
  f.scripts[1].onerror();
  f.tick(1);
  f.tick(5000);
  assert.equal(f.events.filter(e => e.name === 'ad_tag_retry').length, 1);
  assert.equal(f.events.filter(e => e.name === 'ad_failure_script_error').length, 1);
  f.stop();
});

test('a delayed opaque failure can recover once when visible without double counting', () => {
  const f = fixture({ status: 0, duration: 420 });
  const first = f.mount();
  first.onerror();
  f.tick(1);
  assert.equal(f.events.at(-1).reason, 'opaque_delayed');
  f.tick(100);
  f.listeners.get('online')();
  assert.equal(f.scripts[1], first);
  f.document.hidden = true;
  f.tick(2000);
  assert.equal(f.scripts[1], first);
  f.document.hidden = false;
  f.listeners.get('visibilitychange')();
  assert.notEqual(f.scripts[1], first);
  assert.equal(f.scripts[1].src, first.src);
  f.scripts[1].onload();
  f.content();
  f.listeners.get('online')();
  f.tick(30000);
  for (const event of ['ad_slot_request', 'ad_slot_eligible', 'ad_tag_retry', 'ad_leaderboard_content', 'ad_tag_recovered']) {
    assert.equal(f.events.filter(e => e.name === event).length, 1);
  }
  f.stop();
  assert.equal(f.listeners.size, 0);
});

test('stop recovery after a second failure, a late frame, CSP, page exit or withdrawal', () => {
  for (const action of ['error','frame','csp','exit','withdraw']) {
    const f = fixture({duration: 500});
    f.mount().onerror();
    f.tick(1);
    if (action === 'frame') f.content();
    if (action === 'exit') f.listeners.get('pagehide')({persisted:false});
    if (action === 'withdraw') f.stop();
    if (action === 'csp') f.listeners.get('securitypolicyviolation')({disposition:'enforce',blockedURI:'https://bauval.org'});
    f.tick(2000);
    if (action === 'error') {
      f.scripts[1].onerror();
      f.tick(1);
      f.tick(3000);
      assert.equal(f.events.filter(e => e.name === 'ad_failure_script_error').length, 1);
    }
    assert.equal(f.events.filter(e => e.name === 'ad_tag_retry').length, action === 'error' ? 1 : 0);
    if (action !== 'withdraw') f.stop();
  }
});

test('wide ad goes directly into one page slot, without a second code on error or remount', () => {
  for (const outcome of ['empty', 'error', 'filled']) {
    const f = fixture({ arm: 'leaderboard' });
    const tag = f.mount(true);
    assert.equal(tag.src, 'https://bauval.org/22/990c69b703b175d4e350f1db4e92eb59');
    assert.equal(tag['data-cfasync'], 'false');
    assert.equal(f.window.atOptions.width, 728);
    assert.deepEqual(f.scripts.map(n => n.kind), ['div', 'script']);
    if (outcome === 'error') {
      tag.onerror();
      f.tick(1);
    } else {
      tag.onload();
      if (outcome === 'filled') f.content(90);
    }
    f.tick(25000);
    assert.equal(f.sessionStorage.getItem(), 'leaderboard');
    assert.equal(f.events.filter(e => e.name === 'ad_slot_request').length, 1);
    assert.equal(f.events.some(e => e.name === 'ad_leaderboard_content'), outcome === 'filled');
    f.stop();
    assert.equal(f.window.atOptions, undefined);
    f.mount(false);
    assert.equal(f.scripts.length, 0);
    f.stop();
  }
});

test('old native assignments, prior failures and touch do not divert a fitting slot', () => {
  for (const arm of ['native','failed',null]) {
    const f = fixture({ arm, phone:true, width:728 });
    assert.match(f.mount().src,/bauval\.org\/22\//);
    assert.equal(f.window.atOptions.width,728);
    assert.equal(f.sessionStorage.getItem(),arm);
    f.stop();
  }
});

test('a partial provider insertion stops any network retry', () => {
  const f = fixture({status:503});
  const tag = f.mount();
  f.scripts[0].children.push({ kind:'div' });
  tag.onerror();
  f.tick(1);
  f.tick(5000);
  assert.equal(f.events.some(e=>e.name==='ad_tag_retry'),false);
  f.stop();
});
test('a quick disconnect followed by reconnect before the error callback recovers once', () => {
  const f=fixture({duration:4});
  const tag=f.mount();
  f.listeners.get('offline')();
  f.listeners.get('online')();
  tag.onerror();
  f.tick(1);
  f.tick(1900);
  const next=f.scripts[1];
  assert.notEqual(next,tag);
  next.onload();
  f.content();
  f.tick(30000);
  assert.equal(f.events.filter(e=>e.name==='ad_tag_recovered').length,1);
  assert.equal(f.events.filter(e=>e.name==='ad_slot_request').length,1);
  f.stop();
});

test('a partial insertion receives its own deadline but no second tag', () => {
  for(const loaded of [true,false]){
    const f=fixture();
    const tag=f.mount();
    f.scripts[0].children.push({kind:'iframe'});
    tag.onload();
    f.tick(5100);
    assert.equal(f.events.at(-1).name,'ad_content_wait');
    if(loaded)f.content(90);
    f.tick(10500);
    assert.equal(f.events.some(e=>e.name==='ad_leaderboard_content'),loaded);
    assert.equal(f.events.some(e=>e.name==='ad_failure_partial_content'),!loaded);
    assert.equal(f.events.filter(e=>e.name==='ad_tag_retry').length,0);
    f.stop();
  }
});

test('known request timeout or server failure retries once, denied and rate limited requests stop',()=>{
  for(const status of [408,500,403,429]){
    const f=fixture({status,duration:100});
    f.mount().onerror();
    f.tick(1);
    f.tick(2000);
    const transient=status===408||status===500;
    assert.equal(f.events.some(e=>e.name==='ad_tag_retry'),transient);
    if(transient){
      f.scripts[1].onerror();
      f.tick(1);
      f.tick(5000);
    }
    assert.equal(f.events.filter(e=>e.name==='ad_slot_error').length,1);
    f.stop();
  }
});

test('no masked zero-size response is labelled a confirmed empty script',()=>{
  const f=fixture({duration:55,status:0});
  f.mount().onload();
  f.tick(5100);
  assert.equal(f.events.some(e=>e.name==='ad_no_visible_child'),true);
  assert.equal(f.events.some(e=>e.name==='ad_empty_response_possible'),false);
  assert.equal(f.events.some(e=>e.name==='ad_tag_retry'),false);
  f.stop();
});

test('a late child during network backoff cannot hang the slot or produce another request',()=>{
  const f=fixture({duration:75,status:0});
  f.mount().onerror();
  f.tick(1);
  f.scripts[0].children.push({kind:'div'});
  f.tick(1900);
  f.tick(10100);
  assert.equal(f.events.filter(e=>e.name==='ad_failure_partial_content').length,1);
  assert.equal(f.events.filter(e=>e.name==='ad_tag_retry').length,0);
  f.stop();
});
