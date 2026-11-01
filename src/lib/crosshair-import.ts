// Classify and normalize crosshair imports for the current editor and the legacy inspector.
// Analytics may receive the closed format/reason enums only — never the pasted text.

import {
  decodeCrosshairShareCode,
  InvalidCrosshairShareCode,
  InvalidShareCode,
  type CrosshairV1,
} from 'csgo-sharecode';
import { CURRENT_CROSSHAIR, readCurrentCrosshair, writeCurrentCrosshair } from './current-crosshair.ts';
import {
  DEFAULT_CROSSHAIR,
  decodeShareCode,
  encodeShareCode,
  type CS2Crosshair,
} from './crosshair-sharecode.ts';

export type CrosshairImportEntry = 'current_editor' | 'generator';

/** Formats the codecs actually distinguish. `console` is a cvar block, not a share code. */
export type CrosshairImportFormat =
  | 'cs2-v1'
  | 'legacy-v1'
  | 'legacy-v3'
  | 'legacy-v4'
  | 'console'
  | 'unknown';

export type CrosshairImportReason =
  | 'empty'
  | 'malformed'
  | 'version_unsupported'
  | 'checksum_or_range'
  | 'clipboard'
  | 'other';

export type CrosshairImportSuccess =
  | {
      ok: true;
      entry: 'current_editor';
      format: 'cs2-v1' | 'legacy-v3' | 'legacy-v4' | 'console';
      crosshair: CrosshairV1;
    }
  | {
      ok: true;
      entry: 'generator';
      format: 'legacy-v1' | 'console';
      crosshair: CS2Crosshair;
    };

export interface CrosshairImportFailure {
  ok: false;
  format: CrosshairImportFormat;
  reason: CrosshairImportReason;
  message: string;
}

export type CrosshairImportResult = CrosshairImportSuccess | CrosshairImportFailure;

const FORMATS = new Set<CrosshairImportFormat>([
  'cs2-v1',
  'legacy-v1',
  'legacy-v3',
  'legacy-v4',
  'console',
  'unknown',
]);

const REASONS = new Set<CrosshairImportReason>([
  'empty',
  'malformed',
  'version_unsupported',
  'checksum_or_range',
  'clipboard',
  'other',
]);

const DICTIONARY = 'ABCDEFGHJKLMNOPQRSTUVWXYZabcdefhijkmnopqrstuvwxyz23456789';

const CURRENT_ONLY = new Set([
  'cl_crosshair_length',
  'cl_crosshair_gap',
  'cl_crosshair_thickness',
  'cl_crosshair_screen_height',
  'cl_crosshaircolor_a',
  'cl_crosshairoutline_r',
  'cl_crosshairoutline_g',
  'cl_crosshairoutline_b',
  'cl_crosshairoutline_a',
  'cl_ironsight_dot_scale',
  'cl_ironsight_usecrosshaircolor',
  'cl_crosshair_dynamic_spread_limit',
]);

const LEGACY_ONLY = new Set([
  'cl_crosshairsize',
  'cl_crosshairthickness',
  'cl_crosshairgap',
  'cl_crosshairalpha',
  'cl_crosshairusealpha',
  'cl_crosshair_outlinethickness',
  'cl_crosshaircolor',
  'cl_crosshairgap_useweaponvalue',
  'cl_fixedcrosshairgap',
]);

const CVAR_PATTERN =
  /\b(cl_crosshair[a-z0-9_]*|cl_ironsight_[a-z0-9_]*|cl_fixedcrosshairgap)\b\s*("?)(-?\d+(?:\.\d+)?)\2/gi;

export function crosshairImportHint(entry: CrosshairImportEntry): string {
  if (entry === 'current_editor') {
    return 'Paste a current CS code (CS plus 44 characters, no dashes), a CSGO- code, or current commands such as cl_crosshair_length. Spaces, line breaks, and surrounding words are ignored.';
  }
  return 'Paste a legacy code (CSGO-xxxxx-xxxxx-xxxxx-xxxxx-xxxxx) or older commands such as cl_crosshairsize and cl_crosshairgap. A current CS code belongs in the editor above.';
}

/** Closed enums only. Drops anything that is not a known format or reason. */
export function crosshairImportEventParams(result: {
  format: string;
  reason?: string;
}): { format: CrosshairImportFormat; reason?: CrosshairImportReason } {
  const format = FORMATS.has(result.format as CrosshairImportFormat)
    ? (result.format as CrosshairImportFormat)
    : 'unknown';
  const reason = result.reason && REASONS.has(result.reason as CrosshairImportReason)
    ? (result.reason as CrosshairImportReason)
    : undefined;
  return reason ? { format, reason } : { format };
}

export function importCrosshair(raw: string, entry: CrosshairImportEntry): CrosshairImportResult {
  try {
    return importPrepared(raw, entry);
  } catch (error) {
    return failure('unknown', reasonForImportError(error), messageFor(entry, 'other'));
  }
}

/** Map a thrown error onto a reason. Clipboard is only for a clipboard read, not for typed text. */
export function reasonForImportError(error: unknown): CrosshairImportReason {
  if (!(error instanceof Error)) return 'other';
  const text = `${error.name} ${error.message}`;
  if (/clipboard|notallowederror|notallowed/i.test(text)) return 'clipboard';
  if (error instanceof InvalidCrosshairShareCode || /checksum|out of range|invalid /i.test(error.message)) {
    return 'checksum_or_range';
  }
  if (error instanceof InvalidShareCode || /format|malformed/i.test(error.message)) return 'malformed';
  if (/unsupported|legacy v1|current-format/i.test(error.message)) return 'version_unsupported';
  return 'other';
}

function importPrepared(raw: string, entry: CrosshairImportEntry): CrosshairImportResult {
  const normalized = normalizePastedText(raw);
  if (!normalized) return failure('unknown', 'empty', messageFor(entry, 'empty'));

  const share = extractShareCode(normalized);
  if (share) return importShareCode(share.code, entry);

  const commands = extractCommands(normalized);
  if (commands) return importCommands(commands, entry, normalized);

  return failure('unknown', 'malformed', messageFor(entry, 'malformed'));
}

function importShareCode(code: string, entry: CrosshairImportEntry): CrosshairImportResult {
  let decodedFormat: CrosshairImportFormat;
  try {
    const decoded = decodeCrosshairShareCode(code);
    decodedFormat = decoded.format;
  } catch (error) {
    if (error instanceof InvalidShareCode) return failure('unknown', 'malformed', messageFor(entry, 'malformed'));
    return failure('unknown', 'checksum_or_range', messageFor(entry, 'checksum_or_range'));
  }

  if (entry === 'generator') {
    if (decodedFormat !== 'legacy-v1') {
      return failure(decodedFormat, 'version_unsupported', messageFor(entry, 'version_unsupported', decodedFormat));
    }
    const legacy = decodeShareCode(code);
    if (!legacy.valid) return failure('legacy-v1', 'checksum_or_range', messageFor(entry, 'checksum_or_range'));
    const { valid: _valid, ...crosshair } = legacy;
    void _valid;
    return { ok: true, entry, format: 'legacy-v1', crosshair };
  }

  if (decodedFormat === 'legacy-v1') {
    return failure('legacy-v1', 'version_unsupported', messageFor(entry, 'version_unsupported', 'legacy-v1'));
  }

  try {
    const crosshair = readCurrentCrosshair(code);
    if (decodedFormat !== 'cs2-v1' && decodedFormat !== 'legacy-v3' && decodedFormat !== 'legacy-v4') {
      return failure(decodedFormat, 'version_unsupported', messageFor(entry, 'version_unsupported', decodedFormat));
    }
    return { ok: true, entry, format: decodedFormat, crosshair };
  } catch (error) {
    return failure(decodedFormat, reasonForImportError(error), messageFor(entry, reasonForImportError(error), decodedFormat));
  }
}

type CommandGeneration = 'current' | 'legacy' | 'mixed' | 'shared';

function importCommands(
  commands: Map<string, number>,
  entry: CrosshairImportEntry,
  normalized: string,
): CrosshairImportResult {
  if (commands.size === 0) {
    return /cl_crosshair|cl_ironsight_|cl_fixedcrosshairgap/i.test(normalized)
      ? failure('console', 'malformed', messageFor(entry, 'malformed', 'console'))
      : failure('unknown', 'malformed', messageFor(entry, 'malformed'));
  }

  const generation = commandGeneration(commands);
  if (generation === 'mixed') return failure('console', 'other', messageFor(entry, 'other'));

  if (entry === 'current_editor') {
    if (generation === 'legacy') {
      return failure('console', 'version_unsupported', messageFor(entry, 'version_unsupported', 'console-legacy'));
    }
    return applyCurrentCommands(commands);
  }

  if (generation === 'current') {
    return failure('console', 'version_unsupported', messageFor(entry, 'version_unsupported', 'console-current'));
  }
  return applyLegacyCommands(commands);
}

function applyCurrentCommands(commands: Map<string, number>): CrosshairImportResult {
  const crosshair: CrosshairV1 = { ...CURRENT_CROSSHAIR };
  const reject = () => failure('console', 'checksum_or_range', messageFor('current_editor', 'checksum_or_range'));
  let appliedAny = false;
  for (const [name, value] of commands) {
    const applied = assignCurrentCvar(crosshair, name, value);
    if (applied === 'invalid') return reject();
    if (applied === 'ok') appliedAny = true;
  }
  if (!appliedAny) return failure('console', 'malformed', messageFor('current_editor', 'malformed', 'console'));
  try {
    const code = writeCurrentCrosshair(crosshair);
    return { ok: true, entry: 'current_editor', format: 'console', crosshair: readCurrentCrosshair(code) };
  } catch {
    return reject();
  }
}

function applyLegacyCommands(commands: Map<string, number>): CrosshairImportResult {
  const crosshair: CS2Crosshair = { ...DEFAULT_CROSSHAIR };
  let sawRgb = false;
  let appliedAny = false;
  for (const [name, value] of commands) {
    const applied = assignLegacyCvar(crosshair, name, value);
    if (applied === 'invalid') {
      return failure('console', 'checksum_or_range', messageFor('generator', 'checksum_or_range'));
    }
    if (applied === 'rgb') sawRgb = true;
    if (applied === 'ok' || applied === 'rgb') appliedAny = true;
  }
  if (!appliedAny) return failure('console', 'malformed', messageFor('generator', 'malformed', 'console'));
  if (sawRgb && !commands.has('cl_crosshaircolor')) crosshair.color = 5;
  try {
    const decoded = decodeShareCode(encodeShareCode(crosshair));
    if (!decoded.valid) return failure('console', 'checksum_or_range', messageFor('generator', 'checksum_or_range'));
    const { valid: _valid, ...stored } = decoded;
    void _valid;
    return { ok: true, entry: 'generator', format: 'console', crosshair: stored };
  } catch {
    return failure('console', 'checksum_or_range', messageFor('generator', 'checksum_or_range'));
  }
}

function assignCurrentCvar(crosshair: CrosshairV1, name: string, value: number): 'ok' | 'invalid' | 'ignored' {
  const bool = asBool(value);
  switch (name) {
    case 'cl_crosshairstyle':
      return setInt(value, 0, 9, (n) => { crosshair.style = n; });
    case 'cl_crosshair_drawoutline':
      return setInt(value, 0, 2, (n) => { crosshair.outlineMode = n; });
    case 'cl_crosshair_dynamic_maxdist_splitratio':
      return setStep(value, 0, 1, (n) => { crosshair.splitSizeRatio = n; });
    case 'cl_crosshair_dynamic_splitalpha_innermod':
      return setStep(value, 0, 1, (n) => { crosshair.innerSplitAlpha = n; });
    case 'cl_crosshair_dynamic_splitalpha_outermod':
      return setStep(value, 0.3, 1, (n) => { crosshair.outerSplitAlpha = n; });
    case 'cl_crosshair_dynamic_splitdist':
      return setInt(value, 0, 127, (n) => { crosshair.splitDistance = n; });
    case 'cl_crosshair_dynamic_spread_limit':
      return setInt(value, 0, 255, (n) => { crosshair.dynamicSpreadLimit = n; });
    case 'cl_crosshair_gap':
      return setInt(value, -3840, 3840, (n) => { crosshair.gap = n; });
    case 'cl_crosshair_length':
      return setInt(value, 0, 255, (n) => { crosshair.length = n; });
    case 'cl_crosshair_recoil':
      return setBool(bool, (n) => { crosshair.followRecoil = n; });
    case 'cl_crosshair_screen_height':
      return setInt(value, 240, 65535, (n) => { crosshair.screenHeight = n; });
    case 'cl_crosshair_t':
      return setBool(bool, (n) => { crosshair.tStyleEnabled = n; });
    case 'cl_crosshair_thickness':
      return setInt(value, 0, 32, (n) => { crosshair.thickness = n; });
    case 'cl_crosshaircolor_a':
      return setInt(value, 0, 255, (n) => { crosshair.alpha = n; });
    case 'cl_crosshaircolor_b':
      return setInt(value, 0, 255, (n) => { crosshair.blue = n; });
    case 'cl_crosshaircolor_g':
      return setInt(value, 0, 255, (n) => { crosshair.green = n; });
    case 'cl_crosshaircolor_r':
      return setInt(value, 0, 255, (n) => { crosshair.red = n; });
    case 'cl_crosshairdot':
      return setBool(bool, (n) => { crosshair.centerDotEnabled = n; });
    case 'cl_crosshairoutline_a':
      return setInt(value, 0, 255, (n) => { crosshair.outlineAlpha = n; });
    case 'cl_crosshairoutline_b':
      return setInt(value, 0, 255, (n) => { crosshair.outlineBlue = n; });
    case 'cl_crosshairoutline_g':
      return setInt(value, 0, 255, (n) => { crosshair.outlineGreen = n; });
    case 'cl_crosshairoutline_r':
      return setInt(value, 0, 255, (n) => { crosshair.outlineRed = n; });
    case 'cl_ironsight_dot_scale':
      return setStep(value, 0.1, 2, (n) => { crosshair.scopeDotScale = n; });
    case 'cl_ironsight_usecrosshaircolor':
      return setBool(bool, (n) => { crosshair.scopeDotUseCrosshairColor = n; });
    default:
      return 'ignored';
  }
}

function assignLegacyCvar(crosshair: CS2Crosshair, name: string, value: number): 'ok' | 'invalid' | 'ignored' | 'rgb' {
  const bool = asBool(value);
  switch (name) {
    case 'cl_crosshairsize':
      return setStep(value, 0, 25.5, (n) => { crosshair.length = n; });
    case 'cl_crosshairthickness':
      return setStep(value, 0, 25.5, (n) => { crosshair.thickness = n; });
    case 'cl_crosshairgap':
      return setStep(value, -12.8, 12.7, (n) => { crosshair.gap = n; });
    case 'cl_crosshairdot':
      return setBool(bool, (n) => { crosshair.centerDotEnabled = n; });
    case 'cl_crosshair_drawoutline':
      return setBool(bool, (n) => { crosshair.outlineEnabled = n; });
    case 'cl_crosshair_outlinethickness':
      return setStep(value, 0, 127.5, (n) => { crosshair.outline = n; });
    case 'cl_crosshaircolor':
      return setInt(value, 0, 5, (n) => { crosshair.color = n; });
    case 'cl_crosshaircolor_r':
      crosshair.red = value;
      return setInt(value, 0, 255, (n) => { crosshair.red = n; }) === 'ok' ? 'rgb' : 'invalid';
    case 'cl_crosshaircolor_g':
      return setInt(value, 0, 255, (n) => { crosshair.green = n; }) === 'ok' ? 'rgb' : 'invalid';
    case 'cl_crosshaircolor_b':
      return setInt(value, 0, 255, (n) => { crosshair.blue = n; }) === 'ok' ? 'rgb' : 'invalid';
    case 'cl_crosshairusealpha':
      return setBool(bool, (n) => { crosshair.alphaEnabled = n; });
    case 'cl_crosshairalpha':
      return setInt(value, 0, 255, (n) => { crosshair.alpha = n; });
    case 'cl_crosshair_t':
      return setBool(bool, (n) => { crosshair.tStyleEnabled = n; });
    case 'cl_crosshairstyle':
      return setInt(value, 0, 5, (n) => { crosshair.style = n; });
    case 'cl_crosshairgap_useweaponvalue':
      return setBool(bool, (n) => { crosshair.deployedWeaponGapEnabled = n; });
    case 'cl_fixedcrosshairgap':
      return setStep(value, -12.8, 12.7, (n) => { crosshair.fixedCrosshairGap = n; });
    case 'cl_crosshair_recoil':
      return setBool(bool, (n) => { crosshair.followRecoil = n; });
    case 'cl_crosshair_dynamic_splitdist':
      return setInt(value, 0, 127, (n) => { crosshair.splitDistance = n; });
    case 'cl_crosshair_dynamic_splitalpha_innermod':
      return setStep(value, 0, 1.5, (n) => { crosshair.innerSplitAlpha = n; });
    case 'cl_crosshair_dynamic_splitalpha_outermod':
      return setStep(value, 0, 1.5, (n) => { crosshair.outerSplitAlpha = n; });
    case 'cl_crosshair_dynamic_maxdist_splitratio':
      return setStep(value, 0, 1.5, (n) => { crosshair.splitSizeRatio = n; });
    default:
      return 'ignored';
  }
}

function commandGeneration(commands: Map<string, number>): CommandGeneration {
  let current = false;
  let legacy = false;
  for (const name of commands.keys()) {
    if (CURRENT_ONLY.has(name)) current = true;
    if (LEGACY_ONLY.has(name)) legacy = true;
    if (name === 'cl_crosshair_drawoutline') {
      const value = commands.get(name) ?? 0;
      if (value > 1) current = true;
    }
  }
  if (current && legacy) return 'mixed';
  if (current) return 'current';
  if (legacy) return 'legacy';
  return 'shared';
}

function extractCommands(normalized: string): Map<string, number> | null {
  const commands = new Map<string, number>();
  for (const match of normalized.matchAll(CVAR_PATTERN)) {
    const name = match[1].toLowerCase();
    const value = Number(match[3]);
    if (!Number.isFinite(value)) continue;
    commands.set(name, value);
  }
  if (commands.size === 0 && !/cl_crosshair|cl_ironsight_|cl_fixedcrosshairgap/i.test(normalized)) return null;
  return commands;
}

function extractShareCode(normalized: string): { code: string } | null {
  const compact = normalized.replace(/\s+/g, '');
  const whole = asCurrentCode(compact) ?? asCurrentCode(compact.replace(/-/g, '')) ?? asLegacyCode(compact);
  if (whole) return { code: whole };

  const embedded = earliestShareCode(normalized);
  if (embedded) return { code: embedded };

  const wrapped = extractWrappedCode(normalized);
  return wrapped ? { code: wrapped } : null;
}

function earliestShareCode(text: string): string | null {
  const current = findCurrentCode(text);
  const legacy = findLegacyCode(text);
  if (current && legacy) return current.index <= legacy.index ? current.code : legacy.code;
  return current?.code ?? legacy?.code ?? null;
}

function extractWrappedCode(text: string): string | null {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const codeLike = (line: string) => /^[A-Za-z0-9-]+$/.test(line.replace(/\s+/g, '')) && line.replace(/[\s-]/g, '').length >= 8;
  for (let start = 0; start < lines.length; start += 1) {
    if (!codeLike(lines[start])) continue;
    let joined = '';
    for (let end = start; end < Math.min(lines.length, start + 4); end += 1) {
      if (!codeLike(lines[end])) break;
      joined += lines[end].replace(/\s+/g, '');
      const code = asCurrentCode(joined.replace(/-/g, '')) ?? asLegacyCode(joined);
      if (code) return code;
    }
  }
  return null;
}

function asCurrentCode(compact: string): string | null {
  if (compact.length !== 46 || compact.slice(0, 2).toLowerCase() !== 'cs') return null;
  const body = compact.slice(2);
  if (![...body].every((char) => DICTIONARY.includes(char))) return null;
  return `CS${body}`;
}

function asLegacyCode(compact: string): string | null {
  if (compact.slice(0, 4).toLowerCase() !== 'csgo') return null;
  const rest = compact.slice(4);
  const groups = rest.includes('-') ? rest.split('-') : [rest];
  if (rest.includes('-')) {
    if (groups.some((group) => group.length === 0)) return null;
  }
  const body = groups.join('');
  if (groups.length !== 1 && groups.length !== 5) return null;
  if (groups.length === 5 && groups.some((group) => group.length !== 5)) return null;
  if (body.length !== 25 || ![...body].every((char) => DICTIONARY.includes(char))) return null;
  return `CSGO${body}`;
}

function findCurrentCode(text: string): { code: string; index: number } | null {
  for (const match of text.matchAll(/cs/gi)) {
    const start = match.index ?? 0;
    const prev = text[start - 1];
    if (prev && /[A-Za-z0-9]/.test(prev)) continue;
    const body = text.slice(start + 2, start + 46);
    if (body.length !== 44 || ![...body].every((char) => DICTIONARY.includes(char))) continue;
    const next = text[start + 46];
    if (next && /[A-Za-z0-9]/.test(next)) continue;
    return { code: `CS${body}`, index: start };
  }
  return null;
}

function findLegacyCode(text: string): { code: string; index: number } | null {
  for (const match of text.matchAll(/csgo/gi)) {
    const start = match.index ?? 0;
    const prev = text[start - 1];
    if (prev && /[A-Za-z0-9]/.test(prev)) continue;
    let index = start + 4;
    let body = '';
    let valid = true;
    for (let group = 0; group < 5; group += 1) {
      while (text[index] === ' ' || text[index] === '\t') index += 1;
      if (text[index] === '-') {
        index += 1;
        while (text[index] === ' ' || text[index] === '\t') index += 1;
      }
      const chunk = text.slice(index, index + 5);
      if (chunk.length !== 5 || ![...chunk].every((char) => DICTIONARY.includes(char))) {
        valid = false;
        break;
      }
      body += chunk;
      index += 5;
    }
    if (!valid) continue;
    const next = text[index];
    if (next && /[A-Za-z0-9]/.test(next)) continue;
    return { code: `CSGO${body}`, index: start };
  }
  return null;
}

export function normalizePastedText(raw: string): string {
  if (typeof raw !== 'string') return '';
  const normalized = raw
    .normalize('NFKC')
    .replace(/[\u200b\u200c\u200d\ufeff\u2060]/g, '')
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212\ufe58\ufe63]/g, '-');
  const trimmed = normalized.trim();
  const unwrapped = trimmed.replace(/^(["'`“”‘’「」『』])+|(["'`“”‘’「」『』])+$/g, '').trim();
  return unwrapped;
}

function failure(
  format: CrosshairImportFormat,
  reason: CrosshairImportReason,
  message: string,
): CrosshairImportFailure {
  return { ok: false, format, reason, message };
}

function messageFor(
  entry: CrosshairImportEntry,
  reason: CrosshairImportReason,
  detail?: string,
): string {
  if (reason === 'empty') return `Nothing to import. ${crosshairImportHint(entry)}`;
  if (reason === 'clipboard') return 'The clipboard could not be read. Click the field and paste the code there.';
  if (reason === 'checksum_or_range') {
    return entry === 'current_editor'
      ? 'That code or value could not be stored. Copy the whole share code again, or keep each command inside its allowed range. Capitalization inside a code is part of the code.'
      : 'That code or value could not be stored. Copy the whole CSGO- code again, or keep each older command inside the legacy range.';
  }
  if (reason === 'version_unsupported') {
    if (detail === 'legacy-v1') {
      return 'This is an original V1 code. Open the legacy inspector below. Its old units are not copied into the current editor.';
    }
    if (detail === 'console-legacy') {
      return 'These are older console commands (cl_crosshairsize, cl_crosshairgap). Paste a share code here, or open the legacy inspector for those commands.';
    }
    if (detail === 'console-current') {
      return 'These are current console commands (cl_crosshair_length, cl_crosshair_gap). Paste them into the current editor above.';
    }
    if (detail === 'cs2-v1' || detail === 'legacy-v3' || detail === 'legacy-v4') {
      return 'This is a current-era share code. Use the current editor above. This inspector only reads original V1 codes.';
    }
    return entry === 'current_editor'
      ? 'This editor cannot use that crosshair version. Paste a current CS code or a legacy V3/V4 code.'
      : 'This inspector only reads original V1 codes. Use the current editor above for newer codes.';
  }
  if (reason === 'other') {
    return 'This paste mixes older commands (cl_crosshairsize) and current commands (cl_crosshair_length). Paste one set, or paste the share code.';
  }
  if (detail === 'console') {
    return 'A crosshair command was found, but not a usable number. Example: cl_crosshair_length 2 or cl_crosshairsize 2.';
  }
  return `No share code or crosshair command found. ${crosshairImportHint(entry)}`;
}

function asBool(value: number): boolean | null {
  if (value === 0) return false;
  if (value === 1) return true;
  return null;
}

function setInt(value: number, min: number, max: number, apply: (value: number) => void): 'ok' | 'invalid' {
  if (!Number.isInteger(value) || value < min || value > max) return 'invalid';
  apply(value);
  return 'ok';
}

function setStep(value: number, min: number, max: number, apply: (value: number) => void): 'ok' | 'invalid' {
  if (!Number.isFinite(value) || value < min || value > max) return 'invalid';
  apply(Math.round(value * 100) / 100);
  return 'ok';
}

function setBool(value: boolean | null, apply: (value: boolean) => void): 'ok' | 'invalid' {
  if (value === null) return 'invalid';
  apply(value);
  return 'ok';
}
