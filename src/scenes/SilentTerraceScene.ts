import { BaseScene } from './BaseScene';
import {
  SILENT_TERRACE_LAYOUT,
  validateLevelEnvironment,
} from '@/environment/SilentTerraceLayout';
import { EnvironmentRenderer } from '@/environment/EnvironmentRenderer';
import type { DisplaySettings } from '@/types/settings';

/**
 * Phase 3 Scene for Level 1 — The Silent Terrace (Environment Preview).
 */
export class SilentTerraceScene extends BaseScene {
  public readonly id = 'SilentTerraceScene' as const;

  private readonly renderer = new EnvironmentRenderer();
  private readonly isReducedMotion: () => boolean;
  private readonly getDisplaySettings: () => DisplaySettings;
  private elapsed = 0;
  private showDebug = false;

  constructor(
    isReducedMotion: () => boolean,
    getDisplaySettings: () => DisplaySettings,
  ) {
    super();
    this.isReducedMotion = isReducedMotion;
    this.getDisplaySettings = getDisplaySettings;

    if (import.meta.env.DEV) {
      const validation = validateLevelEnvironment(SILENT_TERRACE_LAYOUT);
      if (!validation.valid) {
        console.warn('SilentTerraceLayout validation issues:', validation.errors);
      }
    }
  }

  public override enter(): void {
    this.elapsed = 0;
  }

  public toggleDebug(): void {
    if (import.meta.env.DEV) {
      this.showDebug = !this.showDebug;
    }
  }

  public override update(dt: number): void {
    const settings = this.getDisplaySettings();
    const animate = !this.isReducedMotion() && settings.ambientAnimations;
    if (animate) {
      this.elapsed += dt;
    }
    this.renderer.update(dt, this.elapsed, animate, settings.particles);
  }

  public override render(ctx: CanvasRenderingContext2D): void {
    const settings = this.getDisplaySettings();
    const animate = !this.isReducedMotion() && settings.ambientAnimations;

    this.renderer.render(
      ctx,
      SILENT_TERRACE_LAYOUT,
      this.elapsed,
      animate,
      settings.particles,
      this.showDebug,
    );
  }
}
