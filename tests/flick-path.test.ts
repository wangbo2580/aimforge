import test from 'node:test';
import assert from 'node:assert/strict';
import { FirstShotRound } from '../src/lib/game/first-shot.ts';
import { readClips, LocalPath, PATH_LIMIT } from '../src/lib/game/flick-path.ts';

const start={yaw:5,pitch:-4};
const target={yaw:15,pitch:-4};
const over={yaw:18,pitch:-4};
function fixture(consent:boolean){
  const round=new FirstShotRound();
  if(consent)round.enablePaths();
  round.show(7,start,target,1.7,100);
  round.move({yaw:9,pitch:-3},170);
  round.press(over,250);
  round.move(target,311);
  round.press(target,337);
  return round;
}

test('default off, no reconstruction from summary or first shot',()=>{
  assert.equal(fixture(false).take()[0].path,undefined);
});
test('correction remains separate from first press, original time and angle preserved',()=>{
  const round=fixture(true);
  round.finishPath('hit');
  const [s]=round.take();
  assert.equal(s.kind,'over');
  assert.equal(s.latency,150);
  assert.deepEqual(s.path,{end:'hit',samples:[[0,0,0,false],[70,4,1,false],[150,13,0,true],[211,10,0,false],[237,10,0,true]]});
  assert.deepEqual(round.take(),[]);
});
test('pause removes current path, expired and unfinished shots retain distinct outcomes',()=>{
  const round=fixture(true);
  round.abandon();
  round.show(8,start,target,1.7,500);
  round.press(over,520);
  round.finishPath('expired');
  round.show(9,start,target,1.7,900);
  round.press(over,930);
  assert.deepEqual(round.take().map(x=>x.path?.end),[undefined,'expired','round']);
});
test('movement sampling bounded but near-simultaneous presses kept',()=>{
  const path=new LocalPath(start,0);
  for(let i=0;i<1000;i++)path.add(target,i/10,false);
  path.add(target,100,true);
  path.add(over,100,true);
  assert.equal(path.samples.length,27);
  for(let i=0;i<1200;i++)path.add(target,101+i,true);
  assert.equal(path.invalid,true);
  assert.equal(path.samples.length,PATH_LIMIT);
});
test('library rejects malformed, oversized, out of order and incompatible recordings',()=>{
  const clip={version:1,number:7,drill:{version:1,dx:10,dy:0,radius:1.7,limit:2000,factor:0.044},mode:'raw',engine:'v1',scoring:'v2',savedAt:500,...fixture(true).take()[0].path};
  assert.deepEqual(readClips(JSON.stringify([clip])),[clip]);
  assert.deepEqual(readClips(null),[]);
  assert.throws(()=>readClips(JSON.stringify(Array(9).fill(clip))));
  for(const bad of [{version:2},{drill:{}},{mode:'unknown'},{samples:[[0,0,0,false],[43,0,1,true],[5,1,2,false]]},{samples:[[0,0,0,false],[1,1,1,false]]}]){
    assert.throws(()=>readClips(JSON.stringify([{...clip,...bad}])));
  }
});
