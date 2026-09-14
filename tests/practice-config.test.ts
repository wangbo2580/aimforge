import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPracticeConfig, PRACTICE_PRESETS, type PracticePreset } from '../src/lib/practice-config.ts';

test('every preset is deterministic, has no binding or automatic restart, and includes a truthful disable block', () => {
  for (const preset of PRACTICE_PRESETS) {
    const config = buildPracticeConfig(preset);
    assert.deepEqual(config, buildPracticeConfig(preset));
    assert.doesNotMatch(config.setup, /^(bind|unbind|alias|mp_restartgame|mp_warmup_end)\b/m);
    assert.match(config.disable, /does NOT restore/);
    assert.match(config.filename, /^cs2practice-[a-z]+\.cfg$/);
  }
});
test('switching presets explicitly turns the other helper off', () => {
  assert.match(buildPracticeConfig('aim').setup, /sv_grenade_trajectory_prac_pipreview 0/);
  assert.match(buildPracticeConfig('grenades').setup, /sv_showimpacts 0/);
  assert.match(buildPracticeConfig('combined').setup, /sv_showimpacts 1/);
});
test('restart requires explicit opt-in', () => {
  assert.match(buildPracticeConfig('aim', true).setup, /mp_warmup_end\nmp_restartgame 1/);
});
test('unknown or injected presets are rejected', () => {
  for (const value of ['unknown', 'aim\nbind x +attack', '__proto__']) assert.throws(() => buildPracticeConfig(value as PracticePreset));
});
