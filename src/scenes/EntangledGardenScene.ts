import { BaseScene } from './BaseScene';
import { ENTANGLED_GARDEN_LAYOUT } from '@/environment/EntangledGardenLayout';
import { CoupledThermalNetwork } from '@/thermal/CoupledThermalNetwork';
import { ChuteBalancer } from '@/production/ChuteBalancer';
import { ProductionEngine } from '@/production/ProductionEngine';
import { PruningEngine } from '@/pruning/PruningEngine';
import {
  calculateLevel2Score,
  evaluateLevel2Victory,
  Level2Timer,
  type Level2ScoreBreakdown,
} from '@/progression/Level2Manager';
import { PyrometerController } from '@/pyrometer/PyrometerController';
import { KilnRenderer } from '@/rendering/KilnRenderer';
import { PyrometerRenderer } from '@/rendering/PyrometerRenderer';
import { SupplyRenderer } from '@/rendering/SupplyRenderer';
import { ChuteRenderer } from '@/rendering/ChuteRenderer';
import { PyrometerProbeRenderer } from '@/rendering/PyrometerProbeRenderer';
import { CopperCableRenderer } from '@/rendering/CopperCableRenderer';
import type { InputSnapshot } from '@/input/InputTypes';
import type { DisplaySettings } from '@/types/settings';

export interface Level2Callbacks {
  getInputSnapshot: () => InputSnapshot;
  onGameOver: (reason: string) => void;
  onLevel2Victory: (score: Level2ScoreBreakdown) => void;
}

export class EntangledGardenScene extends BaseScene {
  public readonly id = 'EntangledGardenScene' as const;

  private readonly network = new CoupledThermalNetwork();
  private readonly balancer = new ChuteBalancer();
  private readonly production = new ProductionEngine(50, 50, [
    'kiln-a',
    'kiln-b',
    'kiln-c',
    'kiln-d',
  ]);
  private readonly pruning = new PruningEngine();
  private readonly timer = new Level2Timer();
  private readonly pyrometer = new PyrometerController();

  private readonly kilnRenderer = new KilnRenderer();
  private readonly pyroRenderer = new PyrometerRenderer();
  private readonly supplyRenderer = new SupplyRenderer();
  private readonly chuteRenderer = new ChuteRenderer();
  private readonly probeRenderer = new PyrometerProbeRenderer();
  private readonly cableRenderer = new CopperCableRenderer();

  private readonly isReducedMotion: () => boolean;
  private readonly getDisplaySettings: () => DisplaySettings;
  private readonly callbacks: Level2Callbacks;

  private elapsed = 0;
  private finished = false;

  constructor(
    isReducedMotion: () => boolean,
    getDisplaySettings: () => DisplaySettings,
    callbacks: Level2Callbacks,
  ) {
    super();
    this.isReducedMotion = isReducedMotion;
    this.getDisplaySettings = getDisplaySettings;
    this.callbacks = callbacks;
  }

  public override enter(): void {
    this.elapsed = 0;
    this.finished = false;
    this.network.engine.reset();
    this.balancer.reset();
    this.production.reset();
    this.pruning.reset();
    this.timer.reset();
    this.pyrometer.reset();
  }

  public override update(dt: number): void {
    if (this.finished) return;
    this.elapsed += dt;

    const input = this.callbacks.getInputSnapshot();
    this.pyrometer.update(dt, input);

    if (input.enabled && input.context === 'gameplay') {
      if (input.pressedKeys.has('KeyQ')) this.balancer.shiftTowardA(10);
      if (input.pressedKeys.has('KeyF')) this.balancer.shiftTowardB(10);
      if (input.pressedKeys.has('Space')) {
        this.pruning.pruneNearest(this.pyrometer.getPosition(), 70);
      }
    }

    const docked = this.pyrometer.getDockedId();
    this.network.update(dt, docked);
    this.pruning.update(dt);
    this.timer.update(dt, false);

    const temps: Record<string, number> = {};
    for (const k of ENTANGLED_GARDEN_LAYOUT.kilns) {
      temps[k.id] = this.network.engine.getKilnSnapshot(k.id)?.coreTemperature ?? 25;
    }
    this.production.update(dt, temps, true);

    if (this.timer.isExpired()) {
      this.finished = true;
      this.callbacks.onGameOver('Level 2 time limit (6:00) expired.');
      return;
    }

    const pSnap = this.production.getSnapshot();
    if (
      evaluateLevel2Victory({
        chuteA: pSnap.chuteACount,
        chuteB: pSnap.chuteBCount,
        meltdown: false,
        remainingSeconds: this.timer.getRemainingSeconds(),
      })
    ) {
      this.finished = true;
      this.callbacks.onLevel2Victory(
        calculateLevel2Score({
          optimalTimeRatio: 0.85,
          deliveredCores: pSnap.collectedTotal,
          chuteA: pSnap.chuteACount,
          chuteB: pSnap.chuteBCount,
          accuracyPercent: 90,
          averageCoreHealth: 95,
          prunedCount: this.pruning.getPrunedCount(),
          remainingSeconds: this.timer.getRemainingSeconds(),
        }),
      );
    }
  }

  public override render(ctx: CanvasRenderingContext2D): void {
    const animate =
      !this.isReducedMotion() && this.getDisplaySettings().ambientAnimations;

    // Moonlit twilight background
    ctx.fillStyle = '#081822';
    ctx.fillRect(0, 0, 1280, 720);

    for (const k of ENTANGLED_GARDEN_LAYOUT.kilns) {
      this.kilnRenderer.render(
        ctx,
        k,
        this.network.engine.getKilnSnapshot(k.id),
        this.elapsed,
        animate,
      );
    }

    this.pyroRenderer.render(
      ctx,
      ENTANGLED_GARDEN_LAYOUT.pyrometer,
      this.network.engine.getSensorSnapshot(),
      this.elapsed,
      animate,
    );

    const pSnap = this.production.getSnapshot();
    this.supplyRenderer.render(
      ctx,
      ENTANGLED_GARDEN_LAYOUT.supply,
      pSnap.remainingSupply,
    );
    this.chuteRenderer.render(
      ctx,
      ENTANGLED_GARDEN_LAYOUT.chutes,
      pSnap.chuteACount,
      pSnap.chuteBCount,
    );

    const probePos = this.pyrometer.getPosition();
    this.cableRenderer.render(ctx, probePos);
    this.probeRenderer.render(
      ctx,
      probePos,
      this.pyrometer.getAngle(),
      this.pyrometer.getState(),
      this.elapsed,
      animate,
    );
  }
}
