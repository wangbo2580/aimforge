import test from 'node:test';
import assert from 'node:assert/strict';
import { crosshairToConVars, encodeCrosshair } from 'csgo-sharecode';
import { CURRENT_CROSSHAIR, readCurrentCrosshair } from '../src/lib/current-crosshair.ts';
import { DEFAULT_CROSSHAIR, decodeShareCode, encodeShareCode } from '../src/lib/crosshair-sharecode.ts';
import {
  crosshairImportEventParams,
  importCrosshair,
  reasonForImportError,
} from '../src/lib/crosshair-import.ts';
import { trackEvent } from '../src/lib/analytics.ts';

const CURRENT = 'CSvbPubOq37zTGqtsPTP5QTrp5CB4xFXiKRLfzJsm49ZRe';
const LEGACY_V4 = 'CSGO-sP6xU-TSyN9-sZcO5-2D48M-UppkP';
const LEGACY_V1 = encodeShareCode(DEFAULT_CROSSHAIR);

function fullwidth(value: string): string {
  return [...value].map((char) => {
    const code = char.charCodeAt(0);
    if (char === '-') return '－';
    if (code >= 33 && code <= 126) return String.fromCharCode(code + 0xfee0);
    return char;
  }).join('');
}

test('current and legacy codes survive spaces, breaks, case, dashes and surrounding text', () => {
  const expected = readCurrentCrosshair(CURRENT);
  const wrapped = `${CURRENT.slice(0, 20)}\n${CURRENT.slice(20)}`;
  for (const raw of [
    `  ${CURRENT}  `,
    `\n${CURRENT}\n`,
    wrapped,
    `cs${CURRENT.slice(2)}`,
    `“${CURRENT}”`,
    `${CURRENT.slice(0, 10)}\u200b${CURRENT.slice(10)}`,
    `My crosshair: ${CURRENT}.`,
    `https://www.cs2practice.com/tools/crosshair-generator?code=${CURRENT}`,
  ]) {
    const result = importCrosshair(raw, 'current_editor');
    assert.equal(result.ok, true, raw);
    if (!result.ok) continue;
    assert.equal(result.format, 'cs2-v1');
    assert.deepEqual(result.crosshair, expected);
  }

  const legacy = importCrosshair(`  csgo-${LEGACY_V1.slice(5).replace(/-/g, ' – ')} \n`, 'generator');
  assert.equal(legacy.ok, true);
  if (legacy.ok) {
    assert.equal(legacy.format, 'legacy-v1');
    const { valid: _valid, ...fields } = decodeShareCode(LEGACY_V1);
    void _valid;
    assert.deepEqual(legacy.crosshair, fields);
  }

  const wide = importCrosshair(fullwidth(LEGACY_V1), 'generator');
  assert.equal(wide.ok, true);
  if (wide.ok) assert.equal(wide.format, 'legacy-v1');
});

test('a wrapped code under a label still imports, and a sentence does not', () => {
  const result = importCrosshair(`here you go\n${CURRENT.slice(0, 24)}\n${CURRENT.slice(24)}\nthanks`, 'current_editor');
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.format, 'cs2-v1');
  const sentence = importCrosshair('please share the crosshair settings when you can', 'current_editor');
  assert.equal(sentence.ok, false);
  if (!sentence.ok) {
    assert.equal(sentence.format, 'unknown');
    assert.equal(sentence.reason, 'malformed');
  }
});

test('editors keep their version boundary and name the format', () => {
  const v1InCurrent = importCrosshair(LEGACY_V1, 'current_editor');
  assert.equal(v1InCurrent.ok, false);
  if (!v1InCurrent.ok) {
    assert.equal(v1InCurrent.format, 'legacy-v1');
    assert.equal(v1InCurrent.reason, 'version_unsupported');
    assert.match(v1InCurrent.message, /legacy inspector/i);
    assert.equal(v1InCurrent.message.includes(LEGACY_V1), false);
  }

  const v4InCurrent = importCrosshair(` ${LEGACY_V4} `, 'current_editor');
  assert.equal(v4InCurrent.ok, true);
  if (v4InCurrent.ok) assert.equal(v4InCurrent.format, 'legacy-v4');

  const currentInLegacy = importCrosshair(CURRENT, 'generator');
  assert.equal(currentInLegacy.ok, false);
  if (!currentInLegacy.ok) {
    assert.equal(currentInLegacy.format, 'cs2-v1');
    assert.equal(currentInLegacy.reason, 'version_unsupported');
    assert.match(currentInLegacy.message, /current editor/i);
  }

  const v4InLegacy = importCrosshair(LEGACY_V4, 'generator');
  assert.equal(v4InLegacy.ok, false);
  if (!v4InLegacy.ok) {
    assert.equal(v4InLegacy.format, 'legacy-v4');
    assert.equal(v4InLegacy.reason, 'version_unsupported');
  }
});

test('checksum and empty pastes get stable reasons and never echo the code', () => {
  const broken = `${CURRENT.slice(0, -1)}X`;
  const result = importCrosshair(broken, 'current_editor');
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, 'checksum_or_range');
    assert.equal(result.format, 'unknown');
    assert.equal(JSON.stringify(result).includes(broken), false);
  }
  const empty = importCrosshair('  \n', 'generator');
  assert.equal(empty.ok, false);
  if (!empty.ok) assert.equal(empty.reason, 'empty');
  assert.equal(reasonForImportError(new DOMException('denied', 'NotAllowedError')), 'clipboard');
});

test('console commands import in the editor that uses the same units', () => {
  const currentCommands = crosshairToConVars(CURRENT_CROSSHAIR);
  const current = importCrosshair(`backup\n${currentCommands}`, 'current_editor');
  assert.equal(current.ok, true);
  if (current.ok && current.entry === 'current_editor') {
    assert.equal(current.format, 'console');
    assert.deepEqual(current.crosshair, CURRENT_CROSSHAIR);
  }
  const legacyCommands = [
    'cl_crosshairsize "2"',
    'cl_crosshairgap -3',
    'cl_crosshairthickness 1',
    'cl_crosshairstyle 4',
    'cl_crosshaircolor 4',
    'cl_crosshairdot 1',
  ].join('\n');
  const legacy = importCrosshair(legacyCommands, 'generator');
  assert.equal(legacy.ok, true);
  if (legacy.ok && legacy.entry === 'generator') {
    assert.equal(legacy.format, 'console');
    assert.equal(legacy.crosshair.length, 2);
    assert.equal(legacy.crosshair.gap, -3);
    assert.equal(legacy.crosshair.color, 4);
    assert.equal(legacy.crosshair.centerDotEnabled, true);
  }

  const oldInCurrent = importCrosshair(legacyCommands, 'current_editor');
  assert.equal(oldInCurrent.ok, false);
  if (!oldInCurrent.ok) {
    assert.equal(oldInCurrent.format, 'console');
    assert.equal(oldInCurrent.reason, 'version_unsupported');
    assert.match(oldInCurrent.message, /cl_crosshairsize/);
  }
  const newInLegacy = importCrosshair('cl_crosshair_length 5\ncl_crosshair_gap 0', 'generator');
  assert.equal(newInLegacy.ok, false);
  if (!newInLegacy.ok) {
    assert.equal(newInLegacy.format, 'console');
    assert.equal(newInLegacy.reason, 'version_unsupported');
  }
  const mixed = importCrosshair('cl_crosshairsize 2\ncl_crosshair_length 5', 'current_editor');
  assert.equal(mixed.ok, false);
  if (!mixed.ok) assert.equal(mixed.reason, 'other');
  const tooBig = importCrosshair('cl_crosshair_length 300', 'current_editor');
  assert.equal(tooBig.ok, false);
  if (!tooBig.ok) assert.equal(tooBig.reason, 'checksum_or_range');
});

test('event params are closed enums and analytics drops pasted codes', () => {
  assert.deepEqual(crosshairImportEventParams({ format: 'legacy-v4', reason: 'version_unsupported' }), {
    format: 'legacy-v4',
    reason: 'version_unsupported',
  });
  assert.deepEqual(crosshairImportEventParams({ format: CURRENT, reason: 'nope' }), { format: 'unknown' });
  const encoded = encodeCrosshair({ ...CURRENT_CROSSHAIR, gap: -4 });
  assert.equal(JSON.stringify(crosshairImportEventParams({ format: 'console' })).includes(encoded), false);

  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const gtag: { name: string; params: Record<string, unknown> }[] = [];
  const plausible: { name: string; props?: Record<string, unknown> }[] = [];
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      location: { pathname: '/', search: '', hostname: 'localhost' },
      fetch: async () => ({ ok: true }),
      gtag: (_command: string, name: string, params: Record<string, unknown>) => gtag.push({ name, params }),
      plausible: (name: string, options?: { props?: Record<string, unknown> }) => plausible.push({ name, props: options?.props }),
    },
  });
  try {
    trackEvent('crosshair_import_failed', {
      source: 'generator',
      format: 'legacy-v1',
      reason: 'checksum_or_range',
      pasted: LEGACY_V1,
    });
    trackEvent('crosshair_import', { source: 'current_editor', format: 'cs2-v1', code: CURRENT });
    assert.equal(gtag[0]?.params.format, 'legacy-v1');
    assert.equal(gtag[0]?.params.reason, 'checksum_or_range');
    assert.equal(gtag[0]?.params.ui_source, 'generator');
    assert.equal(gtag[0]?.params.pasted, undefined);
    assert.equal(JSON.stringify(gtag).includes(LEGACY_V1), false);
    assert.equal(JSON.stringify(gtag).includes(CURRENT), false);
    assert.equal(plausible[0]?.name, 'crosshair_import_failed');
    assert.equal(plausible[0]?.props?.format, 'legacy-v1');
    assert.equal(plausible[0]?.props?.reason, 'checksum_or_range');
    assert.equal(plausible[1]?.props?.format, 'cs2-v1');
    assert.equal(plausible[1]?.props?.code, undefined);
  } finally {
    if (original) Object.defineProperty(globalThis, 'window', original);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});
