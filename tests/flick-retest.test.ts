import test from 'node:test';
import assert from 'node:assert/strict';
import { measureShot } from '../src/lib/game/first-shot.ts';
import { buildSet, compareSet, fromMiss, readExercises, REPS, score, summarize, validExercise } from '../src/lib/game/flick-retest.ts';
import { playRetest } from '../src/lib/game/retest-canvas.ts';

const trial = {number:7,start:{yaw:3,pitch:1},target:{yaw:13,pitch:3},radius:1.7,shownMs:200};
const miss = measureShot(trial,{yaw:16,pitch:3},590)!;
const item = fromMiss(miss, 2000, 0.022)!;

test('only a missed first press creates a minimal relative exercise',()=>{
  assert.equal(fromMiss(measureShot(trial,trial.target,500)!,2000,.022),null);
  assert.deepEqual(item,{version:1,dx:10,dy:2,radius:1.7,limit:2000,factor:.022});
  assert.equal(fromMiss(miss,2000,0),null);
  assert.equal(validExercise({...item,dx:NaN}),false);
  assert.equal(validExercise({...item,version:2}),false);
  assert.throws(()=>buildSet({...item,limit:-1}));
});

test('all holdouts unseen, with matched angular distance, radius, gain and deadline',()=>{
  for (const r of [0,.24,.5,.9999]) {
    const set=buildSet(item,()=>r);
    assert.equal(set.length,2*REPS);
    assert.deepEqual(set.slice(0,REPS),Array(REPS).fill(item));
    assert.equal(new Set(set.map(x=>Math.atan2(x.dy,x.dx))).size,REPS+1);
    for (const x of set.slice(REPS)) {
      assert.ok(Math.abs(Math.hypot(x.dx,x.dy)-Math.hypot(item.dx,item.dy))<1e-9);
      assert.deepEqual({...x,dx:10,dy:2},item);
    }
  }
});

test('timeout at the exact limit, median includes misses and excludes timeouts',()=>{
  const hit=score(item,10,2,500), fail=score(item,0,0,200), late=score(item,10,2,2000);
  assert.deepEqual(summarize([fail,late,hit]),{hits:1,expired:1,median:350});
  assert.equal(compareSet([hit]),null);
  assert.equal(compareSet([...Array(6).fill(hit),...Array(6).fill(fail)])?.note,'repeat');
  assert.equal(compareSet(Array(12).fill(late))?.note,'missing');
  assert.equal(compareSet(Array(12).fill(fail))?.note,'reset');
  assert.equal(compareSet([...Array(6).fill(hit),...Array(6).fill(score(item,10,2,600))])?.note,'slower');
  assert.equal(compareSet(Array(12).fill(hit))?.note,'check');
});

test('library rejects damaged records and strips extra fields',()=>{
  assert.deepEqual(readExercises(null),[]);
  assert.throws(()=>readExercises('{'));
  assert.throws(()=>readExercises('[{}]'));
  assert.throws(()=>readExercises(JSON.stringify(Array(9).fill(item))));
  assert.deepEqual(readExercises(JSON.stringify([{...item,landing:miss.landing}])),[item]);
});

test('canvas counts a single first press per display and drops partial sessions on blur',()=>{
  const w=new EventTarget(),doc=new EventTarget();
  const c=Object.assign(new EventTarget(),{clientWidth:800,clientHeight:500,getContext:()=>new Proxy({},{get:()=>()=>{}})});
  let now=0, tick=()=>{}, done=0, fresh=0;
  const original = new Map<string,PropertyDescriptor|undefined>();
  for(const [key,val] of Object.entries({window:Object.assign(w,{devicePixelRatio:1}),document:doc,performance:{now:()=>now},
    requestAnimationFrame:(fn:()=>void)=>{tick=fn;return 1;},cancelAnimationFrame:()=>{}})){
    original.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
    Object.defineProperty(globalThis,key,{configurable:true,value:val});
  }
  const press=()=>c.dispatchEvent(Object.assign(new Event('mousedown'),{button:0}));
  try {
    const ctl=new AbortController();
    playRetest(c as unknown as HTMLCanvasElement,item,false,false,ctl.signal,rows=>{
      done++;
      assert.equal(rows?.length,12);
      assert.equal(rows?.filter(r=>r.hit).length,1);
      assert.equal(rows?.filter(r=>r.ms===null).length,1);
      ctl.abort();
    },()=>fresh++);
    press();
    for(let i=0;i<12;i++){
      now+=1600;tick();
      if(i===0)c.dispatchEvent(Object.assign(new Event('mousemove'),{movementX:455,movementY:-91}));
      now+=i===11?2000:250;
      press();press();
      if(i<11)assert.equal(done,0);
    }
    assert.equal(done,1);
    assert.equal(fresh,1);
    const again=new AbortController();
    playRetest(c as unknown as HTMLCanvasElement,item,false,false,again.signal,r=>{assert.equal(r,null);done++;again.abort();},()=>{});
    w.dispatchEvent(new Event('blur'));
    assert.equal(done,2);
  } finally {
    for(const [key,desc] of original) if(desc)Object.defineProperty(globalThis,key,desc);else Reflect.deleteProperty(globalThis,key);
  }
});
