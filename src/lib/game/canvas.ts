import { calculateCanvasBitmapSize } from './runtime';

export function getCanvasLogicalSize(canvas: HTMLCanvasElement) {
  return {
    width: Math.max(1, canvas.clientWidth || canvas.width),
    height: Math.max(1, canvas.clientHeight || canvas.height),
  };
}

export function resizeCanvasToDisplaySize(
  canvas: HTMLCanvasElement,
  devicePixelRatio = window.devicePixelRatio || 1
) {
  const logical = getCanvasLogicalSize(canvas);
  const bitmap = calculateCanvasBitmapSize(logical.width, logical.height, devicePixelRatio);
  const changed = canvas.width !== bitmap.width || canvas.height !== bitmap.height;

  if (changed) {
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
  }

  canvas.getContext('2d')?.setTransform(bitmap.dpr, 0, 0, bitmap.dpr, 0, 0);
  return { ...logical, devicePixelRatio: bitmap.dpr, changed };
}
