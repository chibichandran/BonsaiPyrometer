import { describe, expect, it } from 'vitest';
import {
  clampToBounds,
  distanceBetween,
  normalizeVector,
} from '@/physics/Geometry';
import {
  circleOverlapsRect,
  circlesOverlap,
  pointInCircle,
  pointInRect,
  rectsOverlap,
} from '@/physics/HitTest';
import { buildSilentTerraceRegistry } from '@/interaction/InteractionRegistry';
import {
  InteractionManager,
  KEYBOARD_CURSOR_SPEED,
  PLAYABLE_CURSOR_BOUNDS,
} from '@/interaction/InteractionManager';
import { KeyboardInput } from '@/input/KeyboardInput';
import type { InputSnapshot } from '@/input/InputTypes';
import { canTransitionState } from '@/state/RuntimeState';
import {
  SILENT_TERRACE_LAYOUT,
  validateLevelEnvironment,
} from '@/environment/SilentTerraceLayout';

function makeSnapshot(overrides: Partial<InputSnapshot> = {}): InputSnapshot {
  return {
    enabled: true,
    context: 'gameplay',
    activeMethod: 'keyboard',
    heldKeys: new Set<string>(),
    pressedKeys: new Set<string>(),
    releasedKeys: new Set<string>(),
    pointerPosition: { x: 640, y: 365 },
    browserPointerPosition: { x: 640, y: 365 },
    pointerInsideCanvas: false,
    pointerMoved: false,
    leftButtonHeld: false,
    leftButtonPressed: false,
    leftButtonReleased: false,
    rightButtonPressed: false,
    ...overrides,
  };
}

describe('Phase 4: Geometry & HitTest', () => {
  const rect = { x: 100, y: 100, width: 50, height: 40 };

  it('detects point inside, outside, and on boundary of rectangle', () => {
    expect(pointInRect({ x: 120, y: 120 }, rect)).toBe(true);
    expect(pointInRect({ x: 100, y: 100 }, rect)).toBe(true);
    expect(pointInRect({ x: 150, y: 140 }, rect)).toBe(true);
    expect(pointInRect({ x: 99, y: 120 }, rect)).toBe(false);
    expect(pointInRect({ x: 151, y: 120 }, rect)).toBe(false);
  });

  it('detects point inside and outside circle', () => {
    const circle = { x: 200, y: 200, radius: 20 };
    expect(pointInCircle({ x: 200, y: 200 }, circle)).toBe(true);
    expect(pointInCircle({ x: 220, y: 200 }, circle)).toBe(true);
    expect(pointInCircle({ x: 221, y: 200 }, circle)).toBe(false);
  });

  it('detects circle, rect, and circle-rect overlaps', () => {
    expect(
      circlesOverlap({ x: 0, y: 0, radius: 10 }, { x: 15, y: 0, radius: 10 }),
    ).toBe(true);
    expect(
      circlesOverlap({ x: 0, y: 0, radius: 10 }, { x: 25, y: 0, radius: 10 }),
    ).toBe(false);
    expect(
      rectsOverlap(
        { x: 0, y: 0, width: 20, height: 20 },
        { x: 15, y: 15, width: 20, height: 20 },
      ),
    ).toBe(true);
    expect(
      circleOverlapsRect({ x: 95, y: 120, radius: 10 }, rect),
    ).toBe(true);
  });

  it('computes distance, normalization, and boundary clamping', () => {
    expect(distanceBetween({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
    const diag = normalizeVector({ x: 1, y: 1 });
    expect(Math.hypot(diag.x, diag.y)).toBeCloseTo(1, 5);
    const clamped = clampToBounds({ x: -50, y: 900 }, PLAYABLE_CURSOR_BOUNDS);
    expect(clamped.x).toBe(PLAYABLE_CURSOR_BOUNDS.x);
    expect(clamped.y).toBe(
      PLAYABLE_CURSOR_BOUNDS.y + PLAYABLE_CURSOR_BOUNDS.height,
    );
  });
});

describe('Phase 4: KeyboardInput & Consumption', () => {
  it('tracks pressed vs held and consumes transient state once', () => {
    const kb = new KeyboardInput();
    kb.handleKeyDown({ code: 'KeyW', preventDefault: () => {} } as KeyboardEvent);
    expect(kb.getPressed().has('KeyW')).toBe(true);
    expect(kb.getHeld().has('KeyW')).toBe(true);

    kb.consumeTransient();
    expect(kb.getPressed().has('KeyW')).toBe(false);
    expect(kb.getHeld().has('KeyW')).toBe(true);

    kb.clearAll();
    expect(kb.getHeld().size).toBe(0);
  });
});

describe('Phase 4: InteractionRegistry & InteractionManager', () => {
  it('registers exactly 14 unique selectable objects and valid layout', () => {
    const registry = buildSilentTerraceRegistry();
    expect(registry.length).toBe(14);
    const ids = new Set(registry.map((o) => o.id));
    expect(ids.size).toBe(14);
    expect(validateLevelEnvironment(SILENT_TERRACE_LAYOUT).valid).toBe(true);
  });

  it('moves cursor frame-rate independently and normalizes diagonal speed', () => {
    const mgr = new InteractionManager(buildSilentTerraceRegistry());
    const start = mgr.getCursorPosition();
    mgr.update(
      0.5,
      makeSnapshot({ heldKeys: new Set(['KeyD', 'KeyS']) }),
    );
    const end = mgr.getCursorPosition();
    const movedDist = distanceBetween(start, end);
    expect(movedDist).toBeCloseTo(KEYBOARD_CURSOR_SPEED * 0.5, 2);
  });

  it('supports quick-select kilns, right-click cancel, and pause blocking', () => {
    const mgr = new InteractionManager(buildSilentTerraceRegistry());

    mgr.update(1 / 60, makeSnapshot({ pressedKeys: new Set(['Digit1']) }));
    expect(mgr.getSelectedObject()?.id).toBe('kiln-a');

    mgr.update(1 / 60, makeSnapshot({ pressedKeys: new Set(['Digit2']) }));
    expect(mgr.getSelectedObject()?.id).toBe('kiln-b');

    mgr.update(1 / 60, makeSnapshot({ rightButtonPressed: true }));
    expect(mgr.getSelectedObject()).toBeNull();

    mgr.update(
      1 / 60,
      makeSnapshot({
        context: 'paused',
        pressedKeys: new Set(['Digit1']),
      }),
    );
    expect(mgr.getSelectedObject()).toBeNull();
  });

  it('validates runtime state transitions', () => {
    expect(canTransitionState('TERRACE_PREVIEW', 'INSPECTION')).toBe(true);
    expect(canTransitionState('PAUSED', 'SETTINGS')).toBe(true);
    expect(canTransitionState('BOOT', 'TERRACE_PREVIEW')).toBe(false);
  });
});
