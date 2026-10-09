import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crosshairFormat, CURRENT_CROSSHAIR, readCurrentCrosshair, writeCurrentCrosshair } from '../src/lib/current-crosshair.ts';

const source = (path: string) => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');
test('legacy V4 migration preserves pixel dimensions and declares new defaults', () => {
  const old = 'CSGO-sP6xU-TSyN9-sZcO5-2D48M-UppkP';
  assert.equal(crosshairFormat(old), 'legacy-v4');
  const current = readCurrentCrosshair(old);
  assert.equal(current.screenHeight, 768);
  assert.equal(current.length, 5);
  assert.equal(current.outlineAlpha, 255);
  assert.equal(current.scopeDotScale, 1);
  const code = writeCurrentCrosshair(current);
  assert.match(code, /^CS[^-]{44}$/);
  assert.deepEqual(readCurrentCrosshair(code), current);
});
test('current fields round-trip negative gaps, new style, outline color and scoped dot', () => {
  const value = {...CURRENT_CROSSHAIR, style:9, gap:-32, thickness:32, outlineMode:2, outlineRed:17, outlineGreen:33, outlineBlue:201, outlineAlpha:120, scopeDotScale:1.75, scopeDotUseCrosshairColor:true};
  assert.deepEqual(readCurrentCrosshair(writeCurrentCrosshair(value)), value);
  assert.equal(crosshairFormat('not-a-share-code'), 'invalid');
  for (const value of [-1, 0, 2.01, 1.111, NaN]) assert.throws(() => writeCurrentCrosshair({...CURRENT_CROSSHAIR,scopeDotScale:value}));
});
test('collection and dot page do not promise universal legacy compatibility', () => {
  const pages = ['app/crosshairs/page.tsx','app/crosshairs/CrosshairsClient.tsx','app/crosshairs/dot/page.tsx','app/crosshairs/pro/page.tsx'];
  for (const page of pages) assert.doesNotMatch(source(page), /CSGO codes work|same share code format|cl_crosshair_sharecode|Every code on this page starts/);
  assert.match(source('app/crosshairs/dot/page.tsx'), /category === 'dot'/);
});
test('Bhop and browser warmups no longer promise in-game validation', () => {
  assert.doesNotMatch(source('app/commands/bhop-console/page.tsx'), /timing windows match real games|guarantees at least one|roughly 200x|Practice on default-speed values and the skill transfers/);
  assert.match(source('app/crosshairs/CrosshairsClient.tsx'), /does not import your copied crosshair/);
  assert.match(source('app/commands/bhop-console/page.tsx'), /Restore your own settings/);
});
test('viewmodel command output does not automatically write the active config', () => {
  const client = source('app/tools/viewmodel-generator/ViewmodelGeneratorClient.tsx');
  assert.doesNotMatch(client.slice(client.indexOf('const commands'), client.indexOf('const update')), /host_writeconfig/);
  assert.doesNotMatch(source('data/pro-players.ts'), /m_rawinput "|\x60host_writeconfig/);
});
