import { FIXED_TIMESTEP, MAX_FRAME_DELTA } from '@/config/constants';

export interface GameLoopCallbacks {
  onUpdate: (dt: number) => void;
  onRender: () => void;
}

/**
 * Fixed-timestep requestAnimationFrame loop with tab-switch delta clamping
 * and duplicate-loop protection.
 */
export class GameLoop {
  private readonly callbacks: GameLoopCallbacks;
  private rafId: number | null = null;
  private lastTimestamp: number | null = null;
  private accumulator = 0;
  private running = false;
  private paused = false;

  constructor(callbacks: GameLoopCallbacks) {
    this.callbacks = callbacks;
  }

  public start(): void {
    if (this.running) {
      return;
    }
    this.running = true;
    this.paused = false;
    this.lastTimestamp = null;
    this.accumulator = 0;
    this.scheduleNextFrame();
  }

  public pause(): void {
    if (!this.running || this.paused) {
      return;
    }
    this.paused = true;
    this.cancelFrame();
    this.lastTimestamp = null;
  }

  public resume(): void {
    if (!this.running || !this.paused) {
      return;
    }
    this.paused = false;
    this.lastTimestamp = null;
    this.accumulator = 0;
    this.scheduleNextFrame();
  }

  public stop(): void {
    this.running = false;
    this.paused = false;
    this.cancelFrame();
    this.lastTimestamp = null;
    this.accumulator = 0;
  }

  public isRunning(): boolean {
    return this.running;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  private scheduleNextFrame(): void {
    if (this.rafId !== null) {
      return;
    }
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  private cancelFrame(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private readonly tick = (timestamp: number): void => {
    this.rafId = null;

    if (!this.running || this.paused) {
      return;
    }

    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestamp;
    }

    const rawDelta = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;

    const clampedDelta = Math.min(Math.max(rawDelta, 0), MAX_FRAME_DELTA);
    this.accumulator += clampedDelta;

    while (this.accumulator >= FIXED_TIMESTEP) {
      this.callbacks.onUpdate(FIXED_TIMESTEP);
      this.accumulator -= FIXED_TIMESTEP;
    }

    this.callbacks.onRender();
    this.scheduleNextFrame();
  };
}
