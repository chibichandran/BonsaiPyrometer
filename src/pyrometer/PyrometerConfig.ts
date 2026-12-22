import type { Rect, Vector2 } from '@/environment/EnvironmentTypes';

export const PYROMETER_CONFIG = {
  maxSpeed: 280, // logical px/s
  precisionSpeed: 110, // logical px/s
  acceleration: 1100, // px/s^2
  deceleration: 1400, // px/s^2
  arrivalTolerance: 3, // logical px
  interactionRange: 70, // logical px
  dockingRange: 28, // logical px
  collisionRadius: 15, // logical px
  probeWidth: 54,
  probeHeight: 72,
  homePosition: { x: 640, y: 425 } as Vector2,
  cableAnchor: { x: 640, y: 405 } as Vector2,
  movementBounds: {
    x: 40,
    y: 95,
    width: 1200,
    height: 555,
  } as Rect,
} as const;
