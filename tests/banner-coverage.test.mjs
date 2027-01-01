import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const source = readFileSync(new URL('../src/components/ads/BannerCoverage.tsx', import.meta.url), 'utf8');
const js = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

// Run a single page lifecycle with no storage, network or third-party code.
function sample({ enabled = true, path = '/commands', state = {}, choice = 'ask',
  width = 896, started = false, allowed = true, early = false, host = true, online = true } = {}) {
  const sent = [], attrs = new Map(), exports = {};
  let timer, exit, cleanup;
  const window = {
    setTimeout(fn, delay) { assert.equal(delay, 2000); timer = fn; return 1; },
    clearTimeout() { timer = null; },
    addEventListener(name, fn) { assert.equal(name, 'pagehide'); exit = fn; },
    removeEventListener(name, fn) { assert.equal(fn, exit); exit = null; },
  };
  window.top = window;
  const document = {
    documentElement: { clientWidth: 1366, hasAttribute: key => attrs.has(key), setAttribute: (k,v) => attrs.set(k,v) },
    querySelector: () => host ? { dataset: {}, clientWidth: Math.round(width), getBoundingClientRect: () => ({width}) } : null,
  };
  const modules = {
    react: { useEffect: fn => { cleanup = fn(); }, useRef: current => ({current}) },
    'next/navigation': { usePathname: () => path },
    '@/lib/entitlements/context': {useEntitlements: () => ({loaded:true,adMode:'notice',...state})},
    '@/lib/measurement': {basicAllowed: () => allowed},
    '@/lib/site-events': {reportSiteEvent: (name, props) => sent.push([name, props.checkpoint])},
    './AdChoice': {useAdChoice: () => choice},
  };
  runInNewContext(js, {
    exports, window, document, location:{pathname:path}, navigator:{onLine:online},
    process:{env:{NEXT_PUBLIC_BUILD_ENV:'production'}}, require:id=>modules[id],
  });
  exports.default({enabled});
  if (started) attrs.set('data-placement-started','');
  if (early) exit();
  timer();
  exit();
  cleanup();
  assert.equal(timer,null);
  assert.equal(exit,null);
  return sent;
}

test('before-request diagnostics separate route, policy, width, training and network once',()=>{
  for(const [args,reason] of [
    [{enabled:false},'no_placement'],
    [{state:{loaded:false}},'policy_pending'],
    [{state:{unavailable:true}},'policy_unavailable'],
    [{state:{isPro:true}},'pro'],
    [{state:{adMode:'off'}},'off'],
    [{choice:'denied'},'declined'],
    [{host:false,path:'/play/flicking'},'await_result'],
    [{host:false},'not_mounted'],
    [{width:727.9},'narrow'],
    [{state:{adMode:'ask'}},'await_consent'],
    [{online:false},'offline'],
  ]) assert.deepEqual(sample(args),[['ad_skip_'+reason,'2s']]);
  assert.deepEqual(sample({early:true,width:380}),[['ad_skip_narrow','exit']]);
});

test('a recorded request or a privacy opt-out cannot also create a skip sample',()=>{
  for (const params of [{started:true},{allowed:false},{choice:'gpc'}]) assert.deepEqual(sample(params),[]);
});
