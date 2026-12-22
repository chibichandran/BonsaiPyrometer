import type { Point2D } from '@/types/game';

export type InputMethod = 'keyboard' | 'pointer';

export type InputContext = 'menu' | 'gameplay' | 'modal' | 'paused';

export type InputAction =
  | 'moveUp'
  | 'moveDown'
  | 'moveLeft'
  | 'moveRight'
  | 'select'
  | 'inspect'
  | 'cancel'
  | 'pause'
  | 'quickKilnA'
  | 'quickKilnB'
  | 'returnHome'
  | 'precisionMode'
  | 'toggleDebug'
  // Reserved for future phases
  | 'pruneBranch'
  | 'redirectLeft'
  | 'redirectRight'
  | 'restartLevel'
  | 'quickKilnC'
  | 'quickKilnD';

export interface InputSnapshot {
  enabled: boolean;
  context: InputContext;
  activeMethod: InputMethod;
  heldKeys: ReadonlySet<string>;
  pressedKeys: ReadonlySet<string>;
  releasedKeys: ReadonlySet<string>;
  pointerPosition: Point2D;
  browserPointerPosition: Point2D;
  pointerInsideCanvas: boolean;
  pointerMoved: boolean;
  leftButtonHeld: boolean;
  leftButtonPressed: boolean;
  leftButtonReleased: boolean;
  rightButtonPressed: boolean;
}
