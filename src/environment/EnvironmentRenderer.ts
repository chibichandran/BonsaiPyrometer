import type { LevelEnvironmentDefinition } from './EnvironmentTypes';
import type { KilnThermalSnapshot, SensorSnapshot } from '@/thermal/ThermalTypes';
import type { FilamentNodeRuntime } from '@/filaments/FilamentTypes';
import type { ProductionSnapshot } from '@/production/ProductionEngine';
import type { BranchNode } from '@/pruning/PruningEngine';
import { SunriseSkyRenderer } from '@/rendering/SunriseSkyRenderer';
import { MountainRenderer } from '@/rendering/MountainRenderer';
import { TerraceRenderer } from '@/rendering/TerraceRenderer';
import { TerraceBonsaiRenderer } from '@/rendering/TerraceBonsaiRenderer';
import { KilnRenderer } from '@/rendering/KilnRenderer';
import { PyrometerRenderer } from '@/rendering/PyrometerRenderer';
import { FilamentRenderer } from '@/rendering/FilamentRenderer';
import { SupplyRenderer } from '@/rendering/SupplyRenderer';
import { ChuteRenderer } from '@/rendering/ChuteRenderer';
import { EnvironmentParticles } from '@/rendering/EnvironmentParticles';
import { DebugOverlay } from '@/rendering/DebugOverlay';

/**
 * Orchestrates the 6 visual Canvas layers for Level 1 (The Silent Terrace).
 */
export class EnvironmentRenderer {
  private readonly sky = new SunriseSkyRenderer();
  private readonly mountains = new MountainRenderer();
  private readonly terraces = new TerraceRenderer();
  private readonly bonsais = new TerraceBonsaiRenderer();
  private readonly kiln = new KilnRenderer();
  private readonly pyrometer = new PyrometerRenderer();
  private readonly filaments = new FilamentRenderer();
  private readonly supply = new SupplyRenderer();
  private readonly chutes = new ChuteRenderer();
  private readonly particles = new EnvironmentParticles();
  private readonly debug = new DebugOverlay();

  public update(dt: number, elapsed: number, animate: boolean, particlesEnabled: boolean): void {
    this.particles.update(dt, elapsed, animate && particlesEnabled);
    if (import.meta.env.DEV) {
      this.debug.update(dt);
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    env: LevelEnvironmentDefinition,
    elapsed: number,
    animate: boolean,
    particlesEnabled: boolean,
    showDebug: boolean,
    kilnSnapshots: Record<string, KilnThermalSnapshot | null> = {},
    sensorSnapshot: SensorSnapshot | null = null,
    filamentRuntime: readonly FilamentNodeRuntime[] = [],
    sourceNodeId: string | null = null,
    productionSnapshot: ProductionSnapshot | null = null,
    branches: readonly BranchNode[] = [],
  ): void {
    // Layer 1: Sky
    this.sky.render(ctx, elapsed, animate);
    // Layer 2 & 3: Distant Mountains & Japanese Garden
    this.mountains.render(ctx, elapsed, animate);
    // Layer 4: Stone Terraces
    this.terraces.render(ctx);
    // Layer 5: Gameplay Equipment
    for (const b of env.bonsais) {
      this.bonsais.render(ctx, b, elapsed, animate);
    }
    for (const k of env.kilns) {
      this.kiln.render(
        ctx,
        k,
        kilnSnapshots[k.id] ?? null,
        elapsed,
        animate,
      );
    }
    this.pyrometer.render(ctx, env.pyrometer, sensorSnapshot, elapsed, animate);
    this.filaments.render(
      ctx,
      env.filamentNodes,
      filamentRuntime,
      sourceNodeId,
      elapsed,
      animate,
    );
    this.supply.render(
      ctx,
      env.supply,
      productionSnapshot?.remainingSupply ?? env.supply.initialCount,
    );
    this.chutes.render(
      ctx,
      env.chutes,
      productionSnapshot?.chuteACount ?? 0,
      productionSnapshot?.chuteBCount ?? 0,
    );
    for (const br of branches) {
      if (br.growthPercent >= 15) {
        ctx.save();
        ctx.fillStyle = br.stage === 'Obstructing' ? '#B83232' : '#548C45';
        ctx.beginPath();
        ctx.arc(br.anchor.x, br.anchor.y, 6 + (br.growthPercent / 100) * 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    // Layer 6: Foreground Particles
    if (particlesEnabled) {
      this.particles.render(ctx, elapsed);
    }
    // Optional Dev Debug Overlay
    if (showDebug && import.meta.env.DEV) {
      this.debug.render(ctx, env);
    }
  }
}
