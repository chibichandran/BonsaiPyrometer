import { describe, expect, it } from 'vitest';
import { GAME_VERSION } from '@/config/constants';
import { PyrometerController } from '@/pyrometer/PyrometerController';
import { FilamentEngine } from '@/filaments/FilamentEngine';
import { ThermalEngine } from '@/thermal/ThermalEngine';
import type { InputSnapshot } from '@/input/InputTypes';

function makeSnapshot(overrides: Partial<InputSnapshot> = {}): InputSnapshot {
  return {
    enabled: true,
    context: 'gameplay',
    activeMethod: 'keyboard',
    heldKeys: new Set<string>(),
    pressedKeys: new Set<string>(),
    releasedKeys: new Set<string>(),
    pointerPosition: { x: 0, y: 0 },
    browserPointerPosition: { x: 0, y: 0 },
    pointerInsideCanvas: false,
    pointerMoved: false,
    leftButtonHeld: false,
    leftButtonPressed: false,
    leftButtonReleased: false,
    rightButtonPressed: false,
    ...overrides,
  };
}

describe('v1.0.7: Gameplay Bug Fixes & UI Consistency', () => {
  it('uses a valid semver single-source GAME_VERSION', () => {
    expect(GAME_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('allows docked filament selection even when crosshair overshoots', () => {
    const pyro = new PyrometerController();
    const filaments = new FilamentEngine();
    const thermal = new ThermalEngine();

    // Move probe to B1 anchor and dock
    const b1 = pyro.getAnchors().find((a) => a.objectId === 'B1')!;
    pyro.setDestination(b1.position, 'B1');
    for (let i = 0; i < 120; i++) {
      pyro.update(1 / 60, makeSnapshot());
    }
    expect(pyro.tryDock()).toBe(true);
    expect(pyro.getDockedId()).toBe('B1');

    // Simulate E press prioritized via dockedId
    const res = filaments.selectNode(pyro.getDockedId()!, thermal);
    expect(res.matched).toBe(false);
    expect(filaments.getSourceNodeId()).toBe('B1');
  });
});
