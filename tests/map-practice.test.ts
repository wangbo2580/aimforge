import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calloutMaps, trainingMaps, mapRoutes, workshopUrl, calloutOptions, compatibilityState } from '../src/data/map-practice.ts';

test('map learning sets have unique answers, valid route references and explicit sources',()=>{
  assert.equal(calloutMaps.length,2);
  for(const map of calloutMaps){
    assert.equal(map.callouts.length,18);
    const ids=new Set(map.callouts.map(c=>c.id));
    assert.equal(ids.size,map.callouts.length);
    assert.equal(new Set(map.callouts.map(c=>c.name)).size,map.callouts.length);
    assert.equal(new Set(map.callouts.map(c=>c.clue.en)).size,map.callouts.length);
    for(const route of map.routes) for(const id of route.stops) assert.ok(ids.has(id));
    for(const c of map.callouts){assert.ok(c.clue.en && c.clue.zh);assert.ok(['A','Mid','B'].includes(c.area));}
    assert.ok(map.sources.length>=2);
    assert.ok(mapRoutes.includes(`/maps/${map.slug}/callouts`));
  }
});
test('quiz options contain one correct answer and no duplicates for every position and retry',()=>{
  for(const map of calloutMaps) for(const c of map.callouts) for(let i=0;i<40;i++){
    const options=calloutOptions(map,c.id,i);
    assert.equal(options.length,4);
    assert.equal(new Set(options.map(x=>x.id)).size,4);
    assert.equal(options.filter(x=>x.id===c.id).length,1);
    assert.equal(options[i%4].id,c.id);
  }
  assert.deepEqual(calloutOptions(calloutMaps[0],'unknown',0),[]);
});
test('Workshop records never turn source checks into runtime certification',()=>{
  assert.equal(trainingMaps.length,5);
  assert.equal(new Set(trainingMaps.map(m=>m.id)).size,5);
  for(const m of trainingMaps){
    assert.match(m.id,/^\d+$/);assert.equal(m.runtime,'NOT_TESTED');
    assert.equal(new URL(workshopUrl(m.id)).hostname,'steamcommunity.com');
    assert.ok(m.sourceChecked && m.caveat.en && m.caveat.zh);
    if(m.map) assert.ok(calloutMaps.some(c=>c.slug===m.map));
  }
  assert.equal(trainingMaps.find(m=>m.id==='3105821815')!.issue,true);
});
test('acceptance needs five actual passes plus build and remains self-reported',()=>{
  assert.equal(compatibilityState([],''),'INCOMPLETE');
  assert.equal(compatibilityState(Array(5).fill('pass'),' '),'INCOMPLETE');
  assert.equal(compatibilityState(Array(4).fill('pass'),'test build'),'INCOMPLETE');
  assert.equal(compatibilityState(['pass','pass','unknown','pass','pass'],'test build'),'INCOMPLETE');
  assert.equal(compatibilityState(Array(5).fill('pass'),'test build'),'SELF_REPORTED_PASS');
  assert.equal(compatibilityState(['fail','unknown','unknown','unknown','unknown'],''),'SELF_REPORTED_FAILURE');
});
test('routes are indexed without query variants and navigation does not depend on search engines',()=>{
  assert.equal(mapRoutes.length,6);assert.equal(new Set(mapRoutes).size,6);
  assert.ok(mapRoutes.every(path=>!path.includes('?')));
  const sitemap=readFileSync(new URL('../src/app/sitemap.ts',import.meta.url),'utf8');
  assert.match(sitemap,/mapRoutes\.map/);
  const tools=readFileSync(new URL('../src/app/tools/page.tsx',import.meta.url),'utf8');
  assert.ok(tools.includes("href:'/maps'"));
  const detail=readFileSync(new URL('../src/app/maps/[map]/callouts/page.tsx',import.meta.url),'utf8');
  assert.match(detail,/notFound\(\)/);assert.match(detail,/dynamicParams = false/);
});
