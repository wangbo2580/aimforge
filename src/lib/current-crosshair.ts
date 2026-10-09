import { decodeCrosshairShareCode, encodeCrosshair, type CrosshairV1 } from 'csgo-sharecode';

export const CURRENT_CROSSHAIR: CrosshairV1 = {
  format: 'cs2-v1', style: 4, followRecoil: false, centerDotEnabled: false,
  tStyleEnabled: false, red: 0, green: 255, blue: 255, alpha: 255,
  gap: 4, length: 8, thickness: 1, outlineMode: 0, screenHeight: 1080,
  dynamicSpreadLimit: 64, splitDistance: 7, innerSplitAlpha: 1,
  outerSplitAlpha: 0.5, splitSizeRatio: 0.3,
  outlineRed: 0, outlineGreen: 0, outlineBlue: 0, outlineAlpha: 255,
  scopeDotScale: 1, scopeDotUseCrosshairColor: false,
};

export function crosshairFormat(code: string) {
  try { return decodeCrosshairShareCode(code.trim()).format; }
  catch { return 'invalid' as const; }
}

export function readCurrentCrosshair(code: string): CrosshairV1 {
  const c = decodeCrosshairShareCode(code.trim());
  if (c.format === 'legacy-v1') throw new Error('This is a legacy V1 code, not a current CS code. Use the legacy inspector below for reference; old units cannot be copied one-for-one.');
  if (c.format === 'cs2-v1') { writeCurrentCrosshair(c); return c; }
  // V3/V4 already use reference-height pixels. New fields start with explicit
  // defaults; out-of-range legacy parameters are rejected, never silently clamped.
  const upgraded: CrosshairV1 = { ...CURRENT_CROSSHAIR, ...c, format: 'cs2-v1', outlineMode: c.format === 'legacy-v3' ? (c.outlineEnabled ? 1 : 0) : c.outlineMode };
  if ('outlineEnabled' in upgraded) delete upgraded.outlineEnabled;
  writeCurrentCrosshair(upgraded);
  return upgraded;
}

export function writeCurrentCrosshair(c: CrosshairV1): string {
  if (c.format !== 'cs2-v1') throw new Error('Current exports must use cs2-v1');
  for (const [key, min, max] of [
    ['style', 0, 9], ['red', 0, 255], ['green', 0, 255], ['blue', 0, 255],
    ['alpha', 0, 255], ['gap', -3840, 3840], ['length', 0, 255], ['thickness', 0, 32],
    ['outlineMode', 0, 2], ['screenHeight', 240, 65535],
    ['outlineRed', 0, 255], ['outlineGreen', 0, 255], ['outlineBlue', 0, 255], ['outlineAlpha', 0, 255],
    ['dynamicSpreadLimit', 0, 255], ['splitDistance', 0, 127],
  ] as const) {
    if (!Number.isInteger(c[key]) || c[key] < min || c[key] > max) throw new Error(`Invalid ${key}`);
  }
  for (const [key, min, max] of [['innerSplitAlpha',0,1],['outerSplitAlpha',0.3,1],['splitSizeRatio',0,1],['scopeDotScale',0.1,2]] as const) {
    if (!Number.isFinite(c[key]) || c[key] < min || c[key] > max || Math.abs(c[key] * 100 - Math.round(c[key] * 100)) > 1e-8) throw new Error(`Invalid ${key}: use ${min}–${max} in 0.01 steps`);
  }
  return encodeCrosshair(c);
}
