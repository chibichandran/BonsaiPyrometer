import { BaseScene } from './BaseScene';
import { GardenBackground } from '@/rendering/GardenBackground';
import { LanternRenderer } from '@/rendering/LanternRenderer';
import { BonsaiRenderer } from '@/rendering/BonsaiRenderer';
import { ParticleSystem } from '@/rendering/ParticleSystem';
import type { DisplaySettings } from '@/types/settings';

/**
 * Main Menu background scene rendering the twilight Japanese bonsai garden,
 * lanterns, handcrafted bonsai tree, and ambient particles.
 */
export class MainMenuScene extends BaseScene {
  public readonly id = 'MainMenuScene' as const;

  private readonly background = new GardenBackground();
  private readonly lantern = new LanternRenderer();
  private readonly bonsai = new BonsaiRenderer();
  private readonly particles = new ParticleSystem(16, 10, 8);
  private readonly getDisplaySettings: () => DisplaySettings;
  private readonly isReducedMotion: () => boolean;
  private elapsed = 0;

  constructor(
    isReducedMotion: () => boolean,
    getDisplaySettings: () => DisplaySettings,
  ) {
    super();
    this.isReducedMotion = isReducedMotion;
    this.getDisplaySettings = getDisplaySettings;
  }

  public override enter(): void {
    this.elapsed = 0;
  }

  public override update(dt: number): void {
    const settings = this.getDisplaySettings();
    const animate = !this.isReducedMotion() && settings.ambientAnimations;
    if (animate) {
      this.elapsed += dt;
    }
    this.particles.update(dt, this.elapsed, animate && settings.particles);
  }

  public override render(ctx: CanvasRenderingContext2D): void {
    const settings = this.getDisplaySettings();
    const animate = !this.isReducedMotion() && settings.ambientAnimations;

    this.background.render(ctx, this.elapsed, animate);
    this.lantern.render(ctx, 480, 560, 0.72, this.elapsed, animate);
    this.lantern.render(ctx, 118, 595, 0.92, this.elapsed, animate);
    this.bonsai.render(ctx, 35, 35, this.elapsed, animate);

    if (settings.particles) {
      this.particles.render(ctx, this.elapsed);
    }
  }
}
