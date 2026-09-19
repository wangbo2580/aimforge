// Local-only browser checks. External requests and all API writes are blocked.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const require=createRequire(`${process.env.CS2_QA_PACKAGE_ROOT}/package.json`);
const { chromium }=require('playwright');
const base=process.env.CS2_QA_BASE??'http://localhost:3108';
if(new URL(base).hostname!=='localhost')throw Error('Localhost only');
const out='docs/audits/2026-09-19-activation';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
const report={capturedAt:new Date().toISOString(),scope:'LOCAL_BROWSER; synthetic local history; external calls and API writes blocked; not production auth/payment',checks:[],errors:[]};
async function context(options={}){
  const ctx=await browser.newContext({viewport:{width:1365,height:1000},...options});
  await ctx.route('**/*',route=>{
    const request=route.request(),url=new URL(request.url());
    if(url.origin!==base)return route.fulfill({status:204,body:''});
    if(url.pathname==='/api/me')return route.fulfill({json:{isPro:false,signedIn:false,emailHint:null}});
    if(request.method()!=='GET'&&url.pathname.startsWith('/api/'))return route.fulfill({status:403,json:{error:'local_qa_writes_blocked'}});
    return route.continue();
  });
  await ctx.addInitScript(()=>{
    window.__qaEvents=[];window.gtag=(command,name,params)=>{if(command==='event')window.__qaEvents.push({name,params});};
    if(!localStorage.getItem('aimforge-storage'))localStorage.setItem('aimforge-storage',JSON.stringify({state:{settings:{sensitivity:{game:'cs2',sensitivity:2,dpi:800,mYaw:0.022,calibrationMultiplier:1},crosshairColor:'#ffffff',crosshairSize:10,targetSize:'medium',soundEnabled:false,soundPreset:'pistol',soundVolume:0},trainingConfig:{duration:15,targetSize:'medium',difficultyLevel:'custom',targetCount:3,targetLifetimeMs:2000,movePattern:'strafe',speed:'medium',targetDistance:'medium'},trainingHistory:[]},version:0}));
  });
  const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(e.message));
  return {ctx,page};
}
try{
  const {ctx,page}=await context();
  await page.goto(`${base}/`,{waitUntil:'domcontentloaded'});
  assert.ok((await page.locator('body').innerText()).length>100);report.checks.push('home renders');
  await page.goto(`${base}/tools/viewmodel-generator`,{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'After copying: apply, verify, then practice'}).waitFor();
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked');}}}));
  await page.getByRole('button',{name:'Copy',exact:true}).click();
  await page.getByRole('status').filter({hasText:'Clipboard access was blocked'}).waitFor();
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{}}}));
  await page.getByRole('button',{name:'Copy',exact:true}).click();
  await page.getByRole('status').filter({hasText:'Copied. Apply'}).waitFor();
  report.checks.push('viewmodel clipboard failure and success; no false success');
  await page.getByRole('link',{name:/Values reset or do not load/}).click();
  await page.waitForURL('**/commands/config-troubleshooter');report.checks.push('viewmodel config workflow navigation');
  await page.goto(`${base}/play/gridshot`,{waitUntil:'domcontentloaded'});
  async function playRun(){
    await page.getByText('Raw mouse input will be requested first.',{exact:false}).locator('..').locator('..').click();
    await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
    // Wait for countdown to become actual training; no fabricated result injection.
    await page.waitForFunction(()=>window.__qaEvents.some(e=>e.name==='start_training'),{timeout:10000});
    for(let i=0;i<12;i++){await page.mouse.move(200+i*40,300+i*12);await page.mouse.click(200+i*40,300+i*12);}
    await page.getByText('Your plan preview · local data only',{exact:true}).waitFor({timeout:25000});
  }
  await playRun();
  await page.getByRole('heading',{name:'One useful action now — no upgrade needed'}).waitFor();
  const first=await page.evaluate(()=>JSON.parse(localStorage.getItem('aimforge-storage')).state.trainingHistory[0]);
  assert.equal(first.runValidity,'valid');
  await page.getByRole('button',{name:'Load same setup & repeat 15s'}).scrollIntoViewIfNeeded();
  await page.screenshot({path:`${out}/first-run-desktop.png`});
  await page.evaluate(()=>{window.__qaEvents=[];});
  await page.getByRole('button',{name:'Load same setup & repeat 15s'}).click();
  await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
  // Esc during countdown must cancel the pending engine start.
  await page.evaluate(()=>document.exitPointerLock());
  await page.getByText('Raw mouse input will be requested first.',{exact:false}).waitFor();
  await page.waitForTimeout(3500);
  assert.equal(await page.evaluate(()=>window.__qaEvents.filter(e=>e.name==='start_training').length),0);
  report.checks.push('valid first run → focused cue → same-setup repeat; countdown release cancels start');
  // Seed only this isolated browser with previous-day copies to verify qualified UI, not real retention.
  await page.evaluate(first=>{
    const stored=JSON.parse(localStorage.getItem('aimforge-storage'));
    stored.state.trainingHistory=[first,{...first,timestamp:first.timestamp-86400000},{...first,timestamp:first.timestamp-86401000}];
    localStorage.setItem('aimforge-storage',JSON.stringify(stored));
  },first);
  await page.reload({waitUntil:'domcontentloaded'});
  await playRun();
  const offer=page.getByRole('link',{name:'See Pro: saved schedule, guided runs & reassessment'});
  if(await offer.count()){
    await offer.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>window.__qaEvents.some(e=>e.name==='qualified_pro_offer_view'),{timeout:5000});
    await offer.click();await page.waitForURL('**/upgrade#personal-program');
    assert.ok(await page.evaluate(()=>window.__qaEvents.some(e=>e.name==='qualified_pro_offer_click')));
    report.checks.push('synthetic cross-day eligible offer generates visible-view and click events');
  }else report.checks.push('qualified offer NOT_VERIFIED: local public offer flag disabled');
  await page.goto(`${base}/play`,{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>{
    const stored=JSON.parse(localStorage.getItem('aimforge-storage'));
    stored.state.settings.sensitivity.sensitivity=8;
    stored.state.trainingConfig.duration=120;
    localStorage.setItem('aimforge-storage',JSON.stringify(stored));
  });
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('link',{name:'Load last setup · Gridshot',exact:true}).click();
  await page.waitForURL('**/play/gridshot');
  const resumed=await page.evaluate(()=>JSON.parse(localStorage.getItem('aimforge-storage')).state);
  assert.equal(resumed.trainingConfig.duration,first.duration);
  assert.equal(resumed.settings.sensitivity.sensitivity,first.sensitivityProfile.sensitivity);
  assert.equal(resumed.settings.sensitivity.sensitivity*resumed.settings.sensitivity.mYaw*resumed.settings.sensitivity.calibrationMultiplier,first.sensitivityFactor);
  report.checks.push('play hub continuation restores original duration and exact sensitivity after settings were changed');
  await page.goto(`${base}/maps/dust2/callouts`,{waitUntil:'domcontentloaded'});
  await page.getByRole('navigation',{name:'Map learning navigation'}).getByRole('link',{name:'Mirage callouts',exact:true}).click();
  await page.waitForURL('**/maps/mirage/callouts');report.checks.push('map family reciprocal navigation');
  await ctx.close();
  const mobile=await context({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await mobile.page.goto(`${base}/play/gridshot`,{waitUntil:'domcontentloaded'});
  await mobile.page.getByRole('heading',{name:'Open this drill with a desktop mouse'}).waitFor();
  await mobile.page.getByRole('button',{name:'Copy desktop drill link'}).click();
  await mobile.page.screenshot({path:`${out}/touch-input-gate.png`});
  const events=await mobile.page.evaluate(()=>window.__qaEvents);
  assert.equal(events.filter(e=>e.name==='pointer_lock_failed').length,0);
  assert.equal(events.filter(e=>e.name==='start_training').length,0);
  assert.equal(events.filter(e=>e.name==='training_input_unavailable').length,1);
  assert.ok(await mobile.page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  report.checks.push('390px touch-only gate, capability event once, zero false failures or training starts');
  await mobile.ctx.close();
  assert.equal(report.errors.length,0);report.status='PASS';
}catch(error){report.status='FAIL';report.failure=String(error);throw error;}
finally{writeFileSync(`${out}/browser-results.json`,JSON.stringify(report,null,2));await browser.close();console.log(JSON.stringify(report));}
