import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(file:string)=>readFileSync(new URL(`../${file}`,import.meta.url),'utf8');
test('personal offer is opt-in and incomplete records get a free baseline path',()=>{
 assert.match(read('src/lib/program-release.ts'),/NEXT_PUBLIC_PERSONAL_PROGRAM_OFFER_ENABLED === 'true'/);
 const card=read('src/components/training/PersonalProgramPreview.tsx');
 assert.match(card,/buildProgramPreview/);assert.match(card,/PERSONAL_PROGRAM_OFFER_ENABLED/);assert.match(card,/FirstSessionAction/);
 assert.match(read('src/components/training/FirstSessionAction.tsx'),/no upgrade needed/);
 assert.doesNotMatch(card,/fetch\(/);
});
test('owner-approved task pages are indexable and linked in the sitemap and parent pages',()=>{
 for(const file of ['src/app/crosshairs/funny/page.tsx','src/app/commands/config-troubleshooter/page.tsx'])assert.match(read(file),/index:true,follow:true/);
 const sitemap=read('src/app/sitemap.ts');assert.match(sitemap,/crosshairs\/funny/);assert.match(sitemap,/commands\/config-troubleshooter/);
 assert.match(read('src/app/crosshairs/page.tsx'),/\/crosshairs\/funny/);
 assert.match(read('src/app/commands/page.tsx'),/\/commands\/config-troubleshooter/);
});
test('program saves require authenticated Pro, same origin and server-selected seed',()=>{
 const route=read('src/app/api/personal-program/route.ts');
 assert.match(route,/!ent.userId/);assert.match(route,/!ent.isPro/);assert.match(route,/origin !== new URL\(request.url\).origin/);
 assert.match(route,/seed:program.baselineRuns/);assert.doesNotMatch(route,/request.json\(/);
});
