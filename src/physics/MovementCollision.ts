import type { Rect, Vector2 } from '@/environment/EnvironmentTypes';
import { clampToBounds } from '@/physics/Geometry';
import { circleOverlapsRect } from '@/physics/HitTest';

/**
 * Resolves axis-separated movement with boundary clamping and
 * sliding along physical obstacle rectangles.
 */
export function resolvePyrometerMovement(
  pos: Vector2,
  delta: Vector2,
  radius: number,
  bounds: Rect,
  blockers: readonly Rect[],
): { position: Vector2; blocked: boolean } {
  let blocked = false;
  let nextX = pos.x + delta.x;
  let nextY = pos.y;

  const innerBounds: Rect = {
    x: bounds.x + radius,
    y: bounds.y + radius,
    width: Math.max(0, bounds.width - radius * 2),
    height: Math.max(0, bounds.height - radius * 2),
  };

  // X axis
  const clampedX = clampToBounds({ x: nextX, y: nextY }, innerBounds).x;
  if (clampedX !== nextX) blocked = true;
  nextX = clampedX;

  for (const b of blockers) {
    if (circleOverlapsRect({ x: nextX, y: nextY, radius }, b)) {
      nextX = pos.x;
      blocked = true;
      break;
    }
  }

  // Y axis
  nextY = pos.y + delta.y;
  const clampedY = clampToBounds({ x: nextX, y: nextY }, innerBounds).y;
  if (clampedY !== nextY) blocked = true;
  nextY = clampedY;

  for (const b of blockers) {
    if (circleOverlapsRect({ x: nextX, y: nextY, radius }, b)) {
      nextY = pos.y;
      blocked = true;
      break;
    }
  }

  return { position: { x: nextX, y: nextY }, blocked };
}
