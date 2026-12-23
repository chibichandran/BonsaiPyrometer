import { CoreIntegrityModel } from '@/thermal/CoreIntegrityModel';
import { BaseScene } from './BaseScene';
import { ENTANGLED_GARDEN_LAYOUT } from '@/environment/EntangledGardenLayout';
import { CoupledThermalNetwork } from '@/thermal/CoupledThermalNetwork';
import { FilamentEngine } from '@/filaments/FilamentEngine';
import type { FilamentHudSnapshot } from '@/filaments/FilamentTypes';
import { ChuteBalancer } from '@/production/ChuteBalancer';
import { ProductionEngine, type ProductionSnapshot } from '@/production/ProductionEngine';
import { PruningEngine } from '@/pruning/PruningEngine';
import {
  calculateLevel2Score,
  evaluateLevel2Victory,
  Level2Timer,
  type Level2ScoreBreakdown,
} from '@/progression/Level2Manager';
import { PyrometerController } from '@/pyrometer/PyrometerController';
import type { PyrometerHudStatus } from '@/pyrometer/PyrometerTypes';
import type { KilnThermalSnapshot, SensorSnapshot } from '@/thermal/ThermalTypes';
import { KilnRenderer } from '@/rendering/KilnRenderer';
import { PyrometerRenderer } from '@/rendering/PyrometerRenderer';
import { FilamentRenderer } from '@/rendering/FilamentRenderer';
import { FilamentConnectionRenderer } from '@/rendering/FilamentConnectionRenderer';
import { SupplyRenderer } from '@/rendering/SupplyRenderer';
import { ChuteRenderer } from '@/rendering/ChuteRenderer';
import { PyrometerProbeRenderer } from '@/rendering/PyrometerProbeRenderer';
import { EntangledGardenRenderer } from '@/rendering/EntangledGardenRenderer';
import { CopperCableRenderer } from '@/rendering/CopperCableRenderer';
import { isActionActive } from '@/input/InputBindings';
import type { InputSnapshot } from '@/input/InputTypes';
import type { DisplaySettings } from '@/types/settings';

export interface GardenStatus {
  seconds: number;
  ratio: number;
  x: number;
  y: number;
  dock: string | null;
  source: string | null;
  matches: number;
  last: string | null;
  nodes: { id: string; x: number; y: number; cooldown: number }[];
  kilns: { id: string; temp: number; core: number; loaded: boolean; progress: number; mode: string; left: number }[];
}

export interface Level2Callbacks {
  onGarden?: (status: GardenStatus) => void;
  getInputSnapshot: () => InputSnapshot;
  onGameOver: (reason: string) => void;
  onLevel2Victory: (score: Level2ScoreBreakdown) => void;
  onPyrometerHudChange?: (status: PyrometerHudStatus) => void;
  onThermalHudChange?: (
    kilnA: KilnThermalSnapshot,
    kilnB: KilnThermalSnapshot,
    sensor: SensorSnapshot,
  ) => void;
  onFilamentHudChange?: (status: FilamentHudSnapshot) => void;
  onProductionHudChange?: (status: ProductionSnapshot) => void;
}

export class EntangledGardenScene extends BaseScene {
  public readonly id = 'EntangledGardenScene' as const;

  private readonly network = new CoupledThermalNetwork();
  private readonly filaments = new FilamentEngine(
    ENTANGLED_GARDEN_LAYOUT.filamentNodes,
    ['kiln-a', 'kiln-b', 'kiln-c', 'kiln-d'],
  );
  private readonly balancer = new ChuteBalancer();
  private readonly production = new ProductionEngine(50, 50, [
    'kiln-a',
    'kiln-b',
    'kiln-c',
    'kiln-d',
  ]);
  private readonly pruning = new PruningEngine();
  private readonly timer = new Level2Timer();
  private readonly pyrometer = new PyrometerController(
    [],
    ENTANGLED_GARDEN_LAYOUT,
  );

  private readonly kilnRenderer = new KilnRenderer();
  private readonly pyroRenderer = new PyrometerRenderer();
  private readonly filamentRenderer = new FilamentRenderer();
  private readonly connectionRenderer = new FilamentConnectionRenderer();
  private readonly supplyRenderer = new SupplyRenderer();
  private readonly chuteRenderer = new ChuteRenderer();
  private readonly probeRenderer = new PyrometerProbeRenderer();
  private readonly gardenRenderer = new EntangledGardenRenderer();
  private readonly cableRenderer = new CopperCableRenderer();

  private readonly isReducedMotion: () => boolean;
  private readonly getDisplaySettings: () => DisplaySettings;
  private readonly callbacks: Level2Callbacks;

  private readonly cores = new Map(ENTANGLED_GARDEN_LAYOUT.kilns.map(({ id }) =>
    [id, new CoreIntegrityModel(id + '-slot', id)] as const));
  private totalHealth = 0;
  private loadedTime = 0;
  private optimalTime = 0;
  private elapsed = 0;
  private hudSyncTimer = 0;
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
    this.hudSyncTimer = 0;
    this.finished = false;
    this.totalHealth = this.loadedTime = this.optimalTime = 0;
    for (const core of this.cores.values()) core.reset();
    this.network.engine.reset();
    this.filaments.reset();
    this.balancer.reset();
    this.production.reset();
    this.production.update(
      0,
      { 'kiln-a': 25, 'kiln-b': 25, 'kiln-c': 25, 'kiln-d': 25 },
      false,
    );
    this.pruning.reset();
    this.timer.reset();
    this.pyrometer.reset();
    this.syncHud();
  }

  public override update(dt: number): void {
    if (this.finished) return;
    this.elapsed += dt;

    const input = this.callbacks.getInputSnapshot();

    if (
      input.enabled &&
      input.context === 'gameplay' &&
      input.leftButtonPressed &&
      input.pointerInsideCanvas
    ) {
      this.pyrometer.setDestination(input.pointerPosition);
    }

    this.pyrometer.update(dt, input);
    const activeId = this.pyrometer.getDockedId() ?? this.pyrometer.getTargetId();
    const kilnMap: Record<string, 'kiln-a' | 'kiln-b' | 'kiln-c' | 'kiln-d'> = {
      'kiln-a': 'kiln-a', A1: 'kiln-a', A2: 'kiln-a', A3: 'kiln-a',
      'kiln-b': 'kiln-b', B1: 'kiln-b', B2: 'kiln-b', B3: 'kiln-b',
      'kiln-c': 'kiln-c', C1: 'kiln-c', C2: 'kiln-c', C3: 'kiln-c',
      'kiln-d': 'kiln-d', D1: 'kiln-d', D2: 'kiln-d', D3: 'kiln-d',
    };
    const sensorKilnId = activeId ? (kilnMap[activeId] ?? null) : null;

    const docked = this.pyrometer.getDockedId();
    if (input.enabled && input.context === 'gameplay') {
      if (isActionActive('inspect', input.pressedKeys) && docked) {
        if (this.filaments.getNode(docked)) {
          this.filaments.selectNode(docked, this.network.engine);
          this.callbacks.onFilamentHudChange?.(this.filaments.getHudSnapshot());
        }
      }
      if (input.rightButtonPressed || isActionActive('returnHome', input.pressedKeys)) {
        this.filaments.cancelSelection();
      }
      if (input.pressedKeys.has('KeyQ')) this.balancer.shiftTowardA(10);
      if (input.pressedKeys.has('KeyF')) this.balancer.shiftTowardB(10);
      if (input.pressedKeys.has('Space')) {
        this.pruning.pruneNearest(this.pyrometer.getPosition(), 70);
      }
    }

    this.filaments.update(dt, this.network.engine);
    this.network.update(dt, sensorKilnId);
    this.pruning.update(dt);
    this.timer.update(dt, false);

    const temps: Record<string, number> = {};
    for (const k of ENTANGLED_GARDEN_LAYOUT.kilns) {
      temps[k.id] = this.network.engine.getKilnSnapshot(k.id)?.coreTemperature ?? 25;
    }
    for (const [id, core] of this.cores) {
      const { state } = this.production.readSlot(id);
      if (state !== 'LOADED' && state !== 'PROCESSING') continue;
      this.loadedTime += dt;
      if (temps[id] >= 600 && temps[id] <= 750) this.optimalTime += dt;
      if (core.update(dt, temps[id])) {
        this.production.markCoreDestroyed(id);
        this.finished = true;
        this.syncHud();
        this.callbacks.onGameOver(id.toUpperCase() + ' lost a ceramic core.');
        return;
      }
    }
    this.production.update(dt, temps, false);
    for (const { id } of ENTANGLED_GARDEN_LAYOUT.kilns) {
      if (this.production.readSlot(id).state === 'COMPLETED') {
        const core = this.cores.get(id)!;
        this.totalHealth += core.getSnapshot(temps[id]).health;
        core.reset();
        this.production.deliverToChute(id, this.balancer.nextChute());
      }
    }

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.1) {
      this.hudSyncTimer = 0;
      this.syncHud();
    }

    if (this.timer.isExpired()) {
      this.finished = true;
      this.callbacks.onGameOver('Level 2 time limit (6:00) expired.');
      return;
    }

    const pSnap = this.production.getSnapshot();
    if (pSnap.collectedTotal === 50 &&
        !ChuteBalancer.isWithinBalanceLimit(pSnap.chuteACount, pSnap.chuteBCount)) {
      this.finished = true;
      this.syncHud();
      this.callbacks.onGameOver('Chute imbalance exceeded 10%. Restart to retry.');
      return;
    }
    if (
      evaluateLevel2Victory({
        chuteA: pSnap.chuteACount,
        chuteB: pSnap.chuteBCount,
        meltdown: pSnap.destroyedCount > 0,
        remainingSeconds: this.timer.getRemainingSeconds(),
      })
    ) {
      this.finished = true;
      this.syncHud();
      this.callbacks.onLevel2Victory(
        calculateLevel2Score({
          optimalTimeRatio: this.optimalTime / Math.max(this.loadedTime, dt),
          deliveredCores: pSnap.collectedTotal,
          chuteA: pSnap.chuteACount,
          chuteB: pSnap.chuteBCount,
          accuracyPercent: this.filaments.getHudSnapshot().stats.accuracyPercent ?? 100,
          averageCoreHealth: this.totalHealth / pSnap.collectedTotal,
          prunedCount: this.pruning.getPrunedCount(),
          remainingSeconds: this.timer.getRemainingSeconds(),
        }),
      );
    }
  }

  public override render(ctx: CanvasRenderingContext2D): void {
    const animate =
      !this.isReducedMotion() && this.getDisplaySettings().ambientAnimations;

    this.gardenRenderer.render(ctx, this.elapsed, animate);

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

    this.filamentRenderer.render(
      ctx,
      ENTANGLED_GARDEN_LAYOUT.filamentNodes,
      this.filaments.getNodes(),
      this.filaments.getSourceNodeId(),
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
    const srcId = this.filaments.getSourceNodeId();
    this.connectionRenderer.render(
      ctx,
      srcId ? this.filaments.getNode(srcId) : null,
      probePos,
      this.filaments.getAnimations(),
      this.elapsed,
      animate,
    );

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

  private syncHud(): void {
    const stats = this.filaments.getHudSnapshot().stats;
    this.callbacks.onGarden?.({
      seconds: this.timer.getRemainingSeconds(),
      ratio: this.balancer.getRatioA(),
      ...this.pyrometer.getPosition(),
      dock: this.pyrometer.getDockedId(),
      source: this.filaments.getSourceNodeId(),
      matches: stats.successfulMatches,
      last: stats.lastMatchSummary,
      nodes: this.filaments.getNodes().map(n => ({
        id: n.id, ...n.position, cooldown: n.cooldownRemaining,
      })),
      kilns: ENTANGLED_GARDEN_LAYOUT.kilns.map(({ id }) => {
        const k = this.network.engine.getKilnSnapshot(id)!;
        const slot = this.production.readSlot(id);
        const effect = this.filaments.readEffect(id);
        return {
          id: id.slice(-1).toUpperCase(), temp: k.temperature, core: k.coreTemperature,
          loaded: slot.state === 'LOADED' || slot.state === 'PROCESSING',
          progress: slot.progressSeconds, mode: effect.mode, left: effect.remainingSeconds,
        };
      }),
    });
    this.callbacks.onPyrometerHudChange?.(this.pyrometer.getHudStatus());
    const kilnA = this.network.engine.getKilnSnapshot('kiln-a');
    const kilnB = this.network.engine.getKilnSnapshot('kiln-b');
    if (kilnA && kilnB) {
      this.callbacks.onThermalHudChange?.(
        kilnA,
        kilnB,
        this.network.engine.getSensorSnapshot(),
      );
    }
    this.callbacks.onFilamentHudChange?.(this.filaments.getHudSnapshot());
    this.callbacks.onProductionHudChange?.(this.production.getSnapshot());
  }
}
