export const PRACTICE_PRESETS = ['aim', 'grenades', 'combined'] as const;
export type PracticePreset = typeof PRACTICE_PRESETS[number];

// Fixed command vocabulary: no user-supplied console text or automatic key overrides.
export function buildPracticeConfig(preset: PracticePreset, restart = false) {
  if (!PRACTICE_PRESETS.includes(preset)) throw new Error('Unsupported practice preset');
  const aim = preset !== 'grenades';
  const grenades = preset !== 'aim';
  const setup = [
    '// CS2 Practice: private server only. Back up your config first.',
    '// No bindings are changed. This does not load a map or grant server permissions.',
    'sv_cheats 1', 'sv_infinite_ammo 1',
    `sv_showimpacts ${aim ? 1 : 0}`,
    `sv_grenade_trajectory_prac_pipreview ${grenades ? 1 : 0}`,
    `ammo_grenade_limit_total ${grenades ? 5 : 4}`,
    ...(restart ? ['// Warning: ends warmup and restarts the current round.', 'mp_warmup_end', 'mp_restartgame 1'] : []),
  ].join('\n') + '\n';
  const disable = [
    '// Disables helpers; does NOT restore your previous custom values.',
    'sv_infinite_ammo 0', 'sv_showimpacts 0',
    'sv_grenade_trajectory_prac_pipreview 0', 'ammo_grenade_limit_total 4', 'sv_cheats 0',
  ].join('\n') + '\n';
  return { setup, disable, filename: `cs2practice-${preset}.cfg` };
}
