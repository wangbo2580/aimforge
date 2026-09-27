import { decodeCrosshairShareCode, encodeCrosshair, type CrosshairV4 } from 'csgo-sharecode';

export const CURRENT_CROSSHAIR: CrosshairV4 = {
  version: 4, style: 4, followRecoil: false, centerDotEnabled: false,
  tStyleEnabled: false, red: 0, green: 255, blue: 255, alpha: 255,
  gap: 4, length: 8, thickness: 1, outlineMode: 0, screenHeight: 1080,
  dynamicSpreadLimit: 64, splitDistance: 7, innerSplitAlpha: 1,
  outerSplitAlpha: 0.5, splitSizeRatio: 0.3,
};

export function readCurrentCrosshair(code: string): CrosshairV4 {
  const c = decodeCrosshairShareCode(code.trim());
  if (c.version === 1) throw new Error('This is a legacy V1 code. Use the legacy inspector below to recover its settings; pixel values cannot be copied one-for-one.');
  if (c.version === 4) { writeCurrentCrosshair(c); return c; }
  const { outlineEnabled, ...rest } = c;
  const upgraded: CrosshairV4 = { ...rest, version: 4, outlineMode: outlineEnabled ? 1 : 0 };
  writeCurrentCrosshair(upgraded);
  return upgraded;
}

export function writeCurrentCrosshair(c: CrosshairV4): string {
  for (const [key, min, max] of [
    ['style', 0, 8], ['red', 0, 255], ['green', 0, 255], ['blue', 0, 255],
    ['alpha', 0, 255], ['gap', 0, 255], ['length', 0, 255], ['thickness', 0, 31],
    ['outlineMode', 0, 2], ['screenHeight', 1, 65535],
  ] as const) {
    if (!Number.isInteger(c[key]) || c[key] < min || c[key] > max) throw new Error(`Invalid ${key}`);
  }
  return encodeCrosshair(c);
}
