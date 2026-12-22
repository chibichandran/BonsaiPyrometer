import type { Rect, Vector2 } from '@/environment/EnvironmentTypes';

export interface Circle {
  x: number;
  y: number;
  radius: number;
}

export function distanceBetween(a: Vector2, b: Vector2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.hypot(dx, dy);
}

export function normalizeVector(v: Vector2): Vector2 {
  const len = Math.hypot(v.x, v.y);
  if (len === 0) {
    return { x: 0, y: 0 };
  }
  return { x: v.x / len, y: v.y / len };
}

export function clampToBounds(point: Vector2, bounds: Rect): Vector2 {
  return {
    x: Math.min(Math.max(point.x, bounds.x), bounds.x + bounds.width),
    y: Math.min(Math.max(point.y, bounds.y), bounds.y + bounds.height),
  };
}
