import type { IScene, SceneId } from '@/types/game';

/**
 * Abstract base class for all game scenes.
 */
export abstract class BaseScene implements IScene {
  public abstract readonly id: SceneId;

  public enter(): void {
    // Override in subclasses
  }

  public abstract update(dt: number): void;

  public abstract render(ctx: CanvasRenderingContext2D): void;

  public exit(): void {
    // Override in subclasses
  }

  public destroy(): void {
    // Override in subclasses
  }
}
