import type { IScene, SceneId } from '@/types/game';

/**
 * Manages scene registration, transitions, and lifecycle delegation.
 */
export class SceneManager {
  private readonly scenes = new Map<SceneId, IScene>();
  private currentScene: IScene | null = null;

  public register(scene: IScene): void {
    this.scenes.set(scene.id, scene);
  }

  public switchTo(id: SceneId): void {
    const nextScene = this.scenes.get(id);
    if (!nextScene) {
      throw new Error(`Scene "${id}" is not registered.`);
    }

    if (this.currentScene) {
      this.currentScene.exit();
    }

    this.currentScene = nextScene;
    this.currentScene.enter();
  }

  public getCurrentSceneId(): SceneId | null {
    return this.currentScene?.id ?? null;
  }

  public update(dt: number): void {
    this.currentScene?.update(dt);
  }

  public render(ctx: CanvasRenderingContext2D): void {
    this.currentScene?.render(ctx);
  }

  public destroy(): void {
    if (this.currentScene) {
      this.currentScene.exit();
      this.currentScene = null;
    }

    for (const scene of this.scenes.values()) {
      scene.destroy();
    }
    this.scenes.clear();
  }
}
