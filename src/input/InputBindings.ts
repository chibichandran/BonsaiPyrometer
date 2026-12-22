import type { InputAction } from './InputTypes';

export const ACTIVE_KEY_BINDINGS: Record<string, InputAction> = {
  KeyW: 'moveUp',
  ArrowUp: 'moveUp',
  KeyS: 'moveDown',
  ArrowDown: 'moveDown',
  KeyA: 'moveLeft',
  ArrowLeft: 'moveLeft',
  KeyD: 'moveRight',
  ArrowRight: 'moveRight',
  Enter: 'select',
  KeyE: 'inspect',
  Escape: 'cancel',
  KeyP: 'pause',
  Digit1: 'quickKilnA',
  Digit2: 'quickKilnB',
  KeyH: 'returnHome',
  ShiftLeft: 'precisionMode',
  ShiftRight: 'precisionMode',
  F3: 'toggleDebug',
};

export const RESERVED_KEY_BINDINGS: Record<string, InputAction> = {
  Space: 'pruneBranch',
  KeyQ: 'redirectLeft',
  KeyF: 'redirectRight',
  KeyR: 'restartLevel',
  Digit3: 'quickKilnC',
  Digit4: 'quickKilnD',
};

export function isActionActive(
  action: InputAction,
  pressedKeys: ReadonlySet<string>,
): boolean {
  for (const [code, bound] of Object.entries(ACTIVE_KEY_BINDINGS)) {
    if (bound === action && pressedKeys.has(code)) {
      return true;
    }
  }
  return false;
}

export function isActionHeld(
  action: InputAction,
  heldKeys: ReadonlySet<string>,
): boolean {
  for (const [code, bound] of Object.entries(ACTIVE_KEY_BINDINGS)) {
    if (bound === action && heldKeys.has(code)) {
      return true;
    }
  }
  return false;
}
