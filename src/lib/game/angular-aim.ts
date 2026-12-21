import type { Target, TargetSize } from '@/types/game';
import { getCanvasLogicalSize } from './canvas';

export interface AngularCamera {
  yaw: number;
  pitch: number;
}

export interface ProjectedTarget {
  x: number;
  y: number;
  radius: number;
  visible: boolean;
  deltaYaw: number;
  deltaPitch: number;
}

const HORIZONTAL_FOV_DEGREES = 90;
export const MAX_PITCH_DEGREES = 45;

const ANGULAR_TARGET_RADIUS: Record<TargetSize, number> = {
  micro: 0.72,
  small: 1.2,
  medium: 1.8,
  large: 2.5,
};

export function getAngularTargetRadius(size: TargetSize): number {
  return ANGULAR_TARGET_RADIUS[size];
}

export function rotateCamera(
  camera: AngularCamera,
  movementX: number,
  movementY: number,
  degreesPerInputUnit: number
): AngularCamera {
  if (![movementX, movementY, degreesPerInputUnit].every(Number.isFinite)) {
    return camera;
  }

  return {
    yaw: camera.yaw + movementX * degreesPerInputUnit,
    pitch: Math.max(
      -MAX_PITCH_DEGREES,
      Math.min(MAX_PITCH_DEGREES, camera.pitch - movementY * degreesPerInputUnit)
    ),
  };
}

export function projectTarget(
  canvas: HTMLCanvasElement,
  camera: AngularCamera,
  target: Target
): ProjectedTarget {
  const yaw = target.yaw ?? 0;
  const pitch = target.pitch ?? 0;
  const angularRadius = target.angularRadius ?? 1.8;
  const { width, height } = getCanvasLogicalSize(canvas);
  const deltaYaw = yaw - camera.yaw;
  const deltaPitch = pitch - camera.pitch;
  const focalLength =
    (width / 2) / Math.tan((HORIZONTAL_FOV_DEGREES * Math.PI) / 360);
  const x = width / 2 + Math.tan((deltaYaw * Math.PI) / 180) * focalLength;
  const y = height / 2 - Math.tan((deltaPitch * Math.PI) / 180) * focalLength;
  const radius = Math.max(
    6,
    Math.min(72, Math.tan((angularRadius * Math.PI) / 180) * focalLength)
  );

  return {
    x,
    y,
    radius,
    visible:
      Math.abs(deltaYaw) < HORIZONTAL_FOV_DEGREES / 2 + angularRadius &&
      y > -radius &&
      y < height + radius,
    deltaYaw,
    deltaPitch,
  };
}

export function isTargetCentered(target: Target, camera: AngularCamera): boolean {
  const yaw = target.yaw ?? 0;
  const pitch = target.pitch ?? 0;
  const angularRadius = target.angularRadius ?? 1.8;
  const deltaYaw = yaw - camera.yaw;
  const deltaPitch = pitch - camera.pitch;

  return Math.sqrt(deltaYaw ** 2 + deltaPitch ** 2) <= angularRadius;
}

export function randomAngularTarget(
  targetSize: TargetSize,
  range: { yawMin: number; yawMax: number; pitchMin: number; pitchMax: number }
): Pick<Target, 'yaw' | 'pitch' | 'angularRadius'> {
  const angularRadius = getAngularTargetRadius(targetSize);
  const playableMin = -MAX_PITCH_DEGREES + angularRadius;
  const playableMax = MAX_PITCH_DEGREES - angularRadius;
  const pitchMin = Math.max(playableMin, range.pitchMin);
  const pitchMax = Math.min(playableMax, range.pitchMax);
  return {
    yaw: range.yawMin + Math.random() * (range.yawMax - range.yawMin),
    pitch: pitchMin + Math.random() * Math.max(0, pitchMax - pitchMin),
    angularRadius,
  };
}

export function clampTargetPitch(pitch: number, angularRadius: number): number {
  return Math.max(
    -MAX_PITCH_DEGREES + angularRadius,
    Math.min(MAX_PITCH_DEGREES - angularRadius, pitch)
  );
}

