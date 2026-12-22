import type { Point2D } from '@/types/game';

/**
 * Tracks pointer position (browser & logical 1280x720), button states,
 * and canvas entry/exit.
 */
export class PointerInput {
  private logicalPos: Point2D = { x: 640, y: 365 };
  private browserPos: Point2D = { x: 0, y: 0 };
  private insideCanvas = false;
  private moved = false;
  private leftHeld = false;
  private leftPressed = false;
  private leftReleased = false;
  private rightPressed = false;

  private readonly toCanvas: (clientX: number, clientY: number) => Point2D;

  constructor(toCanvas: (clientX: number, clientY: number) => Point2D) {
    this.toCanvas = toCanvas;
  }

  public handlePointerMove = (e: PointerEvent): void => {
    this.browserPos = { x: e.clientX, y: e.clientY };
    this.logicalPos = this.toCanvas(e.clientX, e.clientY);
    this.insideCanvas = true;
    this.moved = true;
  };

  public handlePointerDown = (e: PointerEvent): void => {
    this.browserPos = { x: e.clientX, y: e.clientY };
    this.logicalPos = this.toCanvas(e.clientX, e.clientY);
    this.insideCanvas = true;

    if (e.button === 0) {
      if (!this.leftHeld) {
        this.leftPressed = true;
      }
      this.leftHeld = true;
    } else if (e.button === 2) {
      this.rightPressed = true;
    }
  };

  public handlePointerUp = (e: PointerEvent): void => {
    if (e.button === 0 && this.leftHeld) {
      this.leftHeld = false;
      this.leftReleased = true;
    }
  };

  public handlePointerLeave = (): void => {
    this.insideCanvas = false;
    this.leftHeld = false;
  };

  public handleContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  public clearAll(): void {
    this.insideCanvas = false;
    this.moved = false;
    this.leftHeld = false;
    this.leftPressed = false;
    this.leftReleased = false;
    this.rightPressed = false;
  }

  public consumeTransient(): void {
    this.moved = false;
    this.leftPressed = false;
    this.leftReleased = false;
    this.rightPressed = false;
  }

  public getState() {
    return {
      logicalPos: this.logicalPos,
      browserPos: this.browserPos,
      insideCanvas: this.insideCanvas,
      moved: this.moved,
      leftHeld: this.leftHeld,
      leftPressed: this.leftPressed,
      leftReleased: this.leftReleased,
      rightPressed: this.rightPressed,
    };
  }
}
