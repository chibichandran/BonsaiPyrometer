import { describe, expect, it } from 'vitest';
import { EntangledGardenScene } from '@/scenes/EntangledGardenScene';
import { DEFAULT_SETTINGS } from '@/types/settings';
import type { InputSnapshot } from '@/input/InputTypes';

const idleInput: InputSnapshot = {
  enabled: true,
  context: 'gameplay',
  activeMethod: 'keyboard',
  heldKeys: new Set(),
  pressedKeys: new Set(),
  releasedKeys: new Set(),
  pointerPosition: { x: 640, y: 365 },
  browserPointerPosition: { x: 640, y: 365 },
  pointerInsideCanvas: false,
  pointerMoved: false,
  leftButtonHeld: false,
  leftButtonPressed: false,
  leftButtonReleased: false,
  rightButtonPressed: false,
};

describe('v1.0.3: EntangledGardenScene Level 2', () => {
  it('initializes and updates 4-kiln Level 2 scene cleanly', () => {
    const scene = new EntangledGardenScene(
      () => false,
      () => DEFAULT_SETTINGS.display,
      {
        getInputSnapshot: () => idleInput,
        onGameOver: () => {},
        onLevel2Victory: () => {},
      },
    );
    scene.enter();
    scene.update(1 / 60);
    expect(scene.id).toBe('EntangledGardenScene');
  });
});
