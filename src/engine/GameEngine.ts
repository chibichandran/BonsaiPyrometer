import { CanvasManager } from './CanvasManager';
import { GameLoop } from './GameLoop';
import { SceneManager } from './SceneManager';
import { InputManager } from '@/input/InputManager';
import type { InputContext, InputSnapshot } from '@/input/InputTypes';
import type { EngineStatus, GameStateSnapshot, IScene, Point2D, SceneId } from '@/types/game';

/**
 * Core game engine coordinating the canvas, fixed-timestep loop,
 * scene lifecycle, and browser visibility/motion preferences.
 */
export class GameEngine {
  private readonly canvasManager: CanvasManager;
  private readonly sceneManager: SceneManager;
  private readonly loop: GameLoop;
  private readonly inputManager: InputManager;
  private status: EngineStatus = 'idle';
  private osReducedMotion = false;
  private userReducedMotion: boolean | null = null;
  private motionQuery: MediaQueryList | null = null;

  constructor(canvas: HTMLCanvasElement, container: HTMLElement) {
    this.canvasManager = new CanvasManager(canvas, container);
    this.sceneManager = new SceneManager();
    this.inputManager = new InputManager(canvas, (cx, cy) =>
      this.canvasManager.screenToCanvas(cx, cy),
    );
    this.loop = new GameLoop({
      onUpdate: (dt) => this.update(dt),
      onRender: () => this.render(),
    });

    this.initReducedMotion();
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  public registerScene(scene: IScene): void {
    this.sceneManager.register(scene);
  }

  public start(initialScene: SceneId): void {
    if (this.status === 'destroyed') {
      return;
    }
    this.sceneManager.switchTo(initialScene);
    this.status = 'running';
    this.loop.start();
  }

  public pause(): void {
    if (this.status !== 'running') {
      return;
    }
    this.status = 'paused';
    this.loop.pause();
  }

  public resume(): void {
    if (this.status !== 'paused') {
      return;
    }
    this.status = 'running';
    this.loop.resume();
  }

  public isReducedMotion(): boolean {
    return this.userReducedMotion ?? this.osReducedMotion;
  }

  public setUserReducedMotion(override: boolean | null): void {
    this.userReducedMotion = override;
  }

  public screenToCanvas(clientX: number, clientY: number): Point2D {
    return this.canvasManager.screenToCanvas(clientX, clientY);
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      status: this.status,
      currentScene: this.sceneManager.getCurrentSceneId(),
      reducedMotion: this.isReducedMotion(),
    };
  }

  public setInputContext(context: InputContext): void {
    this.inputManager.setContext(context);
  }

  public setInputEnabled(enabled: boolean): void {
    this.inputManager.setEnabled(enabled);
  }

  public getInputSnapshot(): InputSnapshot {
    return this.inputManager.getSnapshot();
  }

  public destroy(): void {
    if (this.status === 'destroyed') {
      return;
    }
    this.status = 'destroyed';
    this.loop.stop();
    this.inputManager.destroy();
    this.sceneManager.destroy();
    this.canvasManager.destroy();
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);

    if (this.motionQuery) {
      this.motionQuery.removeEventListener('change', this.handleMotionChange);
      this.motionQuery = null;
    }
  }

  private update(dt: number): void {
    this.sceneManager.update(dt);
    this.inputManager.consumeTransient();
  }

  private render(): void {
    const ctx = this.canvasManager.getContext();
    this.sceneManager.render(ctx);
  }

  private initReducedMotion(): void {
    if (typeof window.matchMedia !== 'function') {
      return;
    }
    this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.osReducedMotion = this.motionQuery.matches;
    this.motionQuery.addEventListener('change', this.handleMotionChange);
  }

  private readonly handleMotionChange = (event: MediaQueryListEvent): void => {
    this.osReducedMotion = event.matches;
  };

  private readonly handleVisibilityChange = (): void => {
    if (document.hidden) {
      if (this.status === 'running') {
        this.loop.pause();
      }
    } else if (this.status === 'running') {
      this.loop.resume();
    }
  };
}
