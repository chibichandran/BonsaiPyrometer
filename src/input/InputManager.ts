import type { Point2D } from '@/types/game';
import { KeyboardInput } from './KeyboardInput';
import { PointerInput } from './PointerInput';
import type { InputContext, InputMethod, InputSnapshot } from './InputTypes';

/**
 * Centralized input manager coordinating keyboard and pointer inputs,
 * context switching, focus-loss clearing, and single-consumption snapshots.
 */
export class InputManager {
  private readonly keyboard = new KeyboardInput();
  private readonly pointer: PointerInput;
  private readonly canvas: HTMLCanvasElement;
  private enabled = true;
  private context: InputContext = 'menu';
  private activeMethod: InputMethod = 'pointer';
  private attached = false;

  constructor(
    canvas: HTMLCanvasElement,
    toCanvas: (clientX: number, clientY: number) => Point2D,
  ) {
    this.canvas = canvas;
    this.pointer = new PointerInput(toCanvas);
    this.attach();
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.keyboard.clearAll();
      this.pointer.clearAll();
    }
  }

  public setContext(context: InputContext): void {
    this.context = context;
    this.keyboard.setPreventGameplayDefaults(context === 'gameplay');
  }

  public getSnapshot(): InputSnapshot {
    const p = this.pointer.getState();

    if (p.moved) {
      this.activeMethod = 'pointer';
    } else if (this.keyboard.getPressed().size > 0 || this.keyboard.getHeld().size > 0) {
      this.activeMethod = 'keyboard';
    }

    return {
      enabled: this.enabled,
      context: this.context,
      activeMethod: this.activeMethod,
      heldKeys: this.keyboard.getHeld(),
      pressedKeys: this.keyboard.getPressed(),
      releasedKeys: this.keyboard.getReleased(),
      pointerPosition: p.logicalPos,
      browserPointerPosition: p.browserPos,
      pointerInsideCanvas: p.insideCanvas,
      pointerMoved: p.moved,
      leftButtonHeld: p.leftHeld,
      leftButtonPressed: p.leftPressed,
      leftButtonReleased: p.leftReleased,
      rightButtonPressed: p.rightPressed,
    };
  }

  public consumeTransient(): void {
    this.keyboard.consumeTransient();
    this.pointer.consumeTransient();
  }

  public clearAll(): void {
    this.keyboard.clearAll();
    this.pointer.clearAll();
  }

  private readonly handleWindowBlur = (): void => {
    this.clearAll();
  };

  private readonly handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearAll();
    }
  };

  private attach(): void {
    if (this.attached) return;
    this.attached = true;

    window.addEventListener('keydown', this.keyboard.handleKeyDown);
    window.addEventListener('keyup', this.keyboard.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    this.canvas.addEventListener('pointermove', this.pointer.handlePointerMove);
    this.canvas.addEventListener('pointerdown', this.pointer.handlePointerDown);
    window.addEventListener('pointerup', this.pointer.handlePointerUp);
    this.canvas.addEventListener('pointerleave', this.pointer.handlePointerLeave);
    this.canvas.addEventListener('contextmenu', this.pointer.handleContextMenu);
  }

  public destroy(): void {
    if (!this.attached) return;
    this.attached = false;

    window.removeEventListener('keydown', this.keyboard.handleKeyDown);
    window.removeEventListener('keyup', this.keyboard.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);

    this.canvas.removeEventListener('pointermove', this.pointer.handlePointerMove);
    this.canvas.removeEventListener('pointerdown', this.pointer.handlePointerDown);
    window.removeEventListener('pointerup', this.pointer.handlePointerUp);
    this.canvas.removeEventListener('pointerleave', this.pointer.handlePointerLeave);
    this.canvas.removeEventListener('contextmenu', this.pointer.handleContextMenu);
  }
}
