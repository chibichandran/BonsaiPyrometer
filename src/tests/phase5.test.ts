import { describe, expect, it } from 'vitest';
import { PyrometerController } from '@/pyrometer/PyrometerController';
import { PYROMETER_CONFIG } from '@/pyrometer/PyrometerConfig';
import { resolvePyrometerMovement } from '@/physics/MovementCollision';
import { distanceBetween } from '@/physics/Geometry';
import type { InputSnapshot } from '@/input/InputTypes';

function makeSnapshot(overrides: Partial<InputSnapshot> = {}): InputSnapshot {
  return {
    enabled: true,
    context: 'gameplay',
    activeMethod: 'keyboard',
    heldKeys: new Set<string>(),
    pressedKeys: new Set<string>(),
    releasedKeys: new Set<string>(),
    pointerPosition: { x: 640, y: 425 },
    browserPointerPosition: { x: 640, y: 425 },
    pointerInsideCanvas: false,
    pointerMoved: false,
    leftButtonHeld: false,
    leftButtonPressed: false,
    leftButtonReleased: false,
    rightButtonPressed: false,
    ...overrides,
  };
}

describe('Phase 5: PyrometerController & Movement', () => {
  it('spawns at home station in AT_HOME state', () => {
    const ctrl = new PyrometerController();
    expect(ctrl.getPosition()).toEqual(PYROMETER_CONFIG.homePosition);
    expect(ctrl.getState()).toBe('AT_HOME');
    expect(ctrl.getDockedId()).toBe('central-pyrometer');
  });

  it('moves horizontally, vertically, and normalizes diagonal speed', () => {
    const ctrl = new PyrometerController();
    for (let i = 0; i < 30; i++) {
      ctrl.update(1 / 60, makeSnapshot({ heldKeys: new Set(['KeyD', 'KeyS']) }));
    }
    expect(ctrl.getSpeed()).toBeLessThanOrEqual(PYROMETER_CONFIG.maxSpeed + 0.01);
    expect(ctrl.getPosition().x).toBeGreaterThan(PYROMETER_CONFIG.homePosition.x);
    expect(ctrl.getPosition().y).toBeGreaterThan(PYROMETER_CONFIG.homePosition.y);
  });

  it('enforces precision mode speed when Shift is held', () => {
    const ctrl = new PyrometerController();
    for (let i = 0; i < 30; i++) {
      ctrl.update(
        1 / 60,
        makeSnapshot({ heldKeys: new Set(['KeyD', 'ShiftLeft']) }),
      );
    }
    expect(ctrl.getSpeed()).toBeLessThanOrEqual(
      PYROMETER_CONFIG.precisionSpeed + 0.01,
    );
  });

  it('clamps movement to playable bounds and slides along obstacles', () => {
    const blocker = { x: 660, y: 400, width: 40, height: 60 };
    const res = resolvePyrometerMovement(
      { x: 640, y: 425 },
      { x: 10, y: 10 },
      15,
      PYROMETER_CONFIG.movementBounds,
      [blocker],
    );
    expect(res.blocked).toBe(true);
    expect(res.position.x).toBe(640);
    expect(res.position.y).toBe(435);
  });

  it('moves to mouse destination, arrives without overshooting, and allows keyboard override', () => {
    const ctrl = new PyrometerController();
    const target = { x: 740, y: 425 };
    ctrl.setDestination(target);
    for (let i = 0; i < 60; i++) {
      ctrl.update(1 / 60, makeSnapshot());
    }
    expect(distanceBetween(ctrl.getPosition(), target)).toBeLessThanOrEqual(
      PYROMETER_CONFIG.arrivalTolerance,
    );

    ctrl.setDestination({ x: 900, y: 425 });
    ctrl.update(1 / 60, makeSnapshot({ heldKeys: new Set(['KeyA']) }));
    expect(ctrl.getDestination()).toBeNull();
  });

  it('docks at valid in-range targets, rejects out-of-range, and disengages on right-click', () => {
    const ctrl = new PyrometerController();
    // Move away from home
    ctrl.setDestination({ x: 500, y: 300 });
    for (let i = 0; i < 60; i++) {
      ctrl.update(1 / 60, makeSnapshot());
    }
    expect(ctrl.tryDock()).toBe(false);

    // Move to Kiln A anchor
    const kilnA = ctrl.getAnchors().find((a) => a.objectId === 'kiln-a')!;
    ctrl.setDestination(kilnA.position, 'kiln-a');
    for (let i = 0; i < 120; i++) {
      ctrl.update(1 / 60, makeSnapshot());
    }
    expect(ctrl.tryDock()).toBe(true);
    expect(ctrl.getDockedId()).toBe('kiln-a');
    expect(ctrl.getState()).toBe('DOCKED');

    ctrl.update(1 / 60, makeSnapshot({ rightButtonPressed: true }));
    expect(ctrl.getDockedId()).toBeNull();
    expect(ctrl.getState()).toBe('IDLE');
  });

  it('returns home on H and docks automatically, and blocks movement when paused', () => {
    const ctrl = new PyrometerController();
    ctrl.setDestination({ x: 400, y: 300 });
    for (let i = 0; i < 60; i++) {
      ctrl.update(1 / 60, makeSnapshot());
    }
    const posBeforePause = ctrl.getPosition();
    ctrl.update(
      1 / 60,
      makeSnapshot({ context: 'paused', heldKeys: new Set(['KeyD']) }),
    );
    expect(ctrl.getPosition()).toEqual(posBeforePause);

    ctrl.update(1 / 60, makeSnapshot({ pressedKeys: new Set(['KeyH']) }));
    for (let i = 0; i < 180; i++) {
      ctrl.update(1 / 60, makeSnapshot());
    }
    expect(ctrl.getDockedId()).toBe('central-pyrometer');
    expect(ctrl.getState()).toBe('AT_HOME');
  });

  it('provides valid PyrometerHudStatus on initialization and after updates', () => {
    const ctrl = new PyrometerController();
    const initialHud = ctrl.getHudStatus();
    expect(initialHud).toBeDefined();
    expect(initialHud.rangeStatus).toBe('DOCKED');
    expect(initialHud.targetName).toBe('Central Pyrometer');
    expect(typeof initialHud.precisionMode).toBe('boolean');
  });
});
