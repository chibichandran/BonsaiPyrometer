import { BaseScene } from './BaseScene';
import {
  SILENT_TERRACE_LAYOUT,
  validateLevelEnvironment,
} from '@/environment/SilentTerraceLayout';
import { EnvironmentRenderer } from '@/environment/EnvironmentRenderer';
import { buildSilentTerraceRegistry } from '@/interaction/InteractionRegistry';
import { InteractionManager } from '@/interaction/InteractionManager';
import { PyrometerController } from '@/pyrometer/PyrometerController';
import type { PyrometerHudStatus } from '@/pyrometer/PyrometerTypes';
import { ThermalEngine } from '@/thermal/ThermalEngine';
import { CoreIntegrityModel } from '@/thermal/CoreIntegrityModel';
import { ProductionEngine, type ProductionSnapshot } from '@/production/ProductionEngine';
import { PruningEngine } from '@/pruning/PruningEngine';
import { TutorialObjectiveTracker } from '@/progression/TutorialObjectives';
import {
  calculateLevel1Score,
  type Level1ScoreBreakdown,
} from '@/progression/ScoringSystem';
import { FilamentEngine } from '@/filaments/FilamentEngine';
import type { FilamentHudSnapshot } from '@/filaments/FilamentTypes';
import { FilamentConnectionRenderer } from '@/rendering/FilamentConnectionRenderer';
import type {
  KilnThermalSnapshot,
  SensorSnapshot,
  TemperatureSample,
  ThermalCommand,
} from '@/thermal/ThermalTypes';
import { InteractionHighlightRenderer } from '@/rendering/InteractionHighlightRenderer';
import { TargetCursorRenderer } from '@/rendering/TargetCursorRenderer';
import { CopperCableRenderer } from '@/rendering/CopperCableRenderer';
import { PyrometerProbeRenderer } from '@/rendering/PyrometerProbeRenderer';
import { DestinationMarkerRenderer } from '@/rendering/DestinationMarkerRenderer';
import { DockingIndicatorRenderer } from '@/rendering/DockingIndicatorRenderer';
import { isActionActive } from '@/input/InputBindings';
import type { InputSnapshot } from '@/input/InputTypes';
import type { DisplaySettings } from '@/types/settings';

export interface TerraceCallbacks {
  getInputSnapshot: () => InputSnapshot;
  onInspectRequest: (objectId: string) => void;
  onThermalControlRequest: (kilnId: string) => void;
  onContextTextChange: (text: string) => void;
  onPyrometerHudChange: (status: PyrometerHudStatus) => void;
  onThermalHudChange: (
    kilnA: KilnThermalSnapshot,
    kilnB: KilnThermalSnapshot,
    sensor: SensorSnapshot,
  ) => void;
  onFilamentHudChange: (status: FilamentHudSnapshot) => void;
  onProductionHudChange: (status: ProductionSnapshot) => void;
  onGameOver: (reason: string) => void;
  onLevel1Victory: (score: Level1ScoreBreakdown) => void;
}

/**
 * Phase 5 Scene for Level 1 — The Silent Terrace with movable handheld
 * pyrometer probe, copper cable, docking, and interaction range feedback.
 */
export class SilentTerraceScene extends BaseScene {
  public readonly id = 'SilentTerraceScene' as const;

  private readonly renderer = new EnvironmentRenderer();
  private readonly highlightRenderer = new InteractionHighlightRenderer();
  private readonly cursorRenderer = new TargetCursorRenderer();
  private readonly cableRenderer = new CopperCableRenderer();
  private readonly probeRenderer = new PyrometerProbeRenderer();
  private readonly markerRenderer = new DestinationMarkerRenderer();
  private readonly dockingRenderer = new DockingIndicatorRenderer();
  private readonly connectionRenderer = new FilamentConnectionRenderer();

  private readonly interaction: InteractionManager;
  private readonly pyrometer: PyrometerController;
  private readonly thermal = new ThermalEngine();
  private readonly coreA = new CoreIntegrityModel('core-a', 'kiln-a');
  private readonly coreB = new CoreIntegrityModel('core-b', 'kiln-b');
  private readonly filaments = new FilamentEngine();
  private readonly production = new ProductionEngine(20, 20, ['kiln-a', 'kiln-b']);
  private readonly pruning = new PruningEngine();
  private readonly tutorial = new TutorialObjectiveTracker();
  private gameOverTriggered = false;
  private victoryTriggered = false;
  private readonly isReducedMotion: () => boolean;
  private readonly getDisplaySettings: () => DisplaySettings;
  private readonly callbacks: TerraceCallbacks;

  private elapsed = 0;
  private hudSyncTimer = 0;
  private showDebug = false;
  private lastContextText = '';
  private lastHudKey = '';

  constructor(
    isReducedMotion: () => boolean,
    getDisplaySettings: () => DisplaySettings,
    callbacks: TerraceCallbacks,
  ) {
    super();
    this.isReducedMotion = isReducedMotion;
    this.getDisplaySettings = getDisplaySettings;
    this.callbacks = callbacks;
    this.interaction = new InteractionManager(buildSilentTerraceRegistry());
    this.pyrometer = new PyrometerController();

    if (import.meta.env.DEV) {
      const validation = validateLevelEnvironment(SILENT_TERRACE_LAYOUT);
      if (!validation.valid) {
        console.warn('SilentTerraceLayout validation issues:', validation.errors);
      }
    }
  }

  public override enter(): void {
    this.elapsed = 0;
    this.hudSyncTimer = 0;
    this.interaction.resetSession();
    this.pyrometer.reset();
    this.thermal.reset();
    this.coreA.reset();
    this.coreB.reset();
    this.filaments.reset();
    this.production.reset();
    this.pruning.reset();
    this.tutorial.reset();
    this.tutorial.complete('obj-1');
    this.gameOverTriggered = false;
    this.victoryTriggered = false;
    this.emitContextText('Move to a red filament and press Enter to dock.');
    this.emitPyrometerHud(this.pyrometer.getHudStatus());
    this.emitThermalHud();
    this.callbacks.onFilamentHudChange(this.filaments.getHudSnapshot());
    this.callbacks.onProductionHudChange(this.production.getSnapshot());
  }

  public override exit(): void {
    this.interaction.resetSession();
    this.pyrometer.reset();
    this.thermal.reset();
    this.coreA.reset();
    this.coreB.reset();
    this.filaments.reset();
    this.gameOverTriggered = false;
  }

  public applyThermalCommand(kilnId: string, cmd: ThermalCommand): void {
    this.thermal.applyCommand(kilnId, cmd);
    this.emitThermalHud();
  }

  public getKilnSnapshot(kilnId: string): KilnThermalSnapshot | null {
    return this.thermal.getKilnSnapshot(kilnId);
  }

  public getKilnHistory(kilnId: string): readonly TemperatureSample[] {
    return this.thermal.getKilnHistory(kilnId);
  }

  public getKilnEffect(kilnId: string) {
    const snap = this.filaments.getHudSnapshot();
    return kilnId === 'kiln-a' ? snap.kilnAEffect : snap.kilnBEffect;
  }

  public setInspectingId(id: string | null): void {
    this.interaction.setInspectingId(id);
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

    const input = this.callbacks.getInputSnapshot();

    // Update interaction cursor / selection (prioritize dockedId on E)
    const { inspectRequestedId } = this.interaction.update(dt, input);
    const currentDockedId = this.pyrometer.getDockedId();
    const effectiveInspectId =
      isActionActive('inspect', input.pressedKeys) && currentDockedId
        ? currentDockedId
        : inspectRequestedId;

    if (effectiveInspectId) {
      if (currentDockedId && this.filaments.getNode(currentDockedId)) {
        this.filaments.selectNode(currentDockedId, this.thermal);
        this.callbacks.onFilamentHudChange(this.filaments.getHudSnapshot());
      } else if (
        (effectiveInspectId === 'kiln-a' || effectiveInspectId === 'kiln-b') &&
        currentDockedId === effectiveInspectId
      ) {
        this.callbacks.onThermalControlRequest(effectiveInspectId);
      } else {
        this.callbacks.onInspectRequest(effectiveInspectId);
      }
    }

    if (
      input.enabled &&
      input.context === 'gameplay' &&
      (input.rightButtonPressed || isActionActive('returnHome', input.pressedKeys))
    ) {
      this.filaments.cancelSelection();
    }

    // Left-click in gameplay sets pyrometer destination
    if (
      input.enabled &&
      input.context === 'gameplay' &&
      input.leftButtonPressed &&
      input.pointerInsideCanvas
    ) {
      const hovered = this.interaction.getHoveredObject();
      if (hovered) {
        const anchor = this.pyrometer
          .getAnchors()
          .find((a) => a.objectId === hovered.id);
        this.pyrometer.setDestination(
          anchor ? anchor.position : hovered.position,
          hovered.id,
        );
      } else {
        this.pyrometer.setDestination(input.pointerPosition);
      }
    }

    // Quick-select Kiln A (1) / Kiln B (2) also targets kiln anchor
    if (input.enabled && input.context === 'gameplay') {
      if (isActionActive('quickKilnA', input.pressedKeys)) {
        this.pyrometer.setTargetById('kiln-a');
      } else if (isActionActive('quickKilnB', input.pressedKeys)) {
        this.pyrometer.setTargetById('kiln-b');
      }
    }

    this.pyrometer.update(dt, input);
    this.pruning.update(dt);

    if (
      input.enabled &&
      input.context === 'gameplay' &&
      input.pressedKeys.has('Space')
    ) {
      if (this.pruning.pruneNearest(this.pyrometer.getPosition(), 70)) {
        this.tutorial.complete('obj-26');
      }
    }

    if (this.pyrometer.getSpeed() > 10) {
      this.tutorial.complete('obj-3');
    }

    const dockedId = this.pyrometer.getDockedId();
    const dockedKilnId =
      dockedId === 'kiln-a' || dockedId === 'kiln-b' ? dockedId : null;
    this.filaments.update(dt, this.thermal);
    this.thermal.update(dt, dockedKilnId);

    const snapA = this.thermal.getKilnSnapshot('kiln-a');
    const snapB = this.thermal.getKilnSnapshot('kiln-b');
    if (snapA && snapB) {
      this.production.update(
        dt,
        { 'kiln-a': snapA.coreTemperature, 'kiln-b': snapB.coreTemperature },
        true,
      );
      if (
        !this.victoryTriggered &&
        !this.gameOverTriggered &&
        this.production.getSnapshot().collectedTotal >= 20
      ) {
        this.victoryTriggered = true;
        const avgHealth =
          (this.coreA.getSnapshot(snapA.coreTemperature).health +
            this.coreB.getSnapshot(snapB.coreTemperature).health) /
          2;
        const acc = this.filaments.getHudSnapshot().stats.accuracyPercent ?? 100;
        this.callbacks.onLevel1Victory(
          calculateLevel1Score({
            optimalTimeRatio: 0.85,
            accuracyPercent: acc,
            deliveredCores: 20,
            targetCores: 20,
            averageCoreHealth: avgHealth,
            prunedCount: this.pruning.getPrunedCount(),
            elapsedSeconds: this.elapsed,
          }),
        );
      }
    }
    if (!this.gameOverTriggered && snapA && snapB) {
      if (this.coreA.update(dt, snapA.coreTemperature)) {
        this.gameOverTriggered = true;
        this.callbacks.onGameOver('Kiln A ceramic core suffered a meltdown.');
      } else if (this.coreB.update(dt, snapB.coreTemperature)) {
        this.gameOverTriggered = true;
        this.callbacks.onGameOver('Kiln B ceramic core suffered a meltdown.');
      }
    }

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.1) {
      this.hudSyncTimer = 0;
      this.emitThermalHud();
      this.callbacks.onFilamentHudChange(this.filaments.getHudSnapshot());
      this.callbacks.onProductionHudChange(this.production.getSnapshot());
    }

    this.updateContextText();
    this.emitPyrometerHud(this.pyrometer.getHudStatus());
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
      {
        'kiln-a': this.thermal.getKilnSnapshot('kiln-a'),
        'kiln-b': this.thermal.getKilnSnapshot('kiln-b'),
      },
      this.thermal.getSensorSnapshot(),
      this.filaments.getNodes(),
      this.filaments.getSourceNodeId(),
      this.production.getSnapshot(),
      this.pruning.getBranches(),
    );

    const hovered = this.interaction.getHoveredObject();
    const selected = this.interaction.getSelectedObject();
    this.highlightRenderer.render(ctx, hovered, selected);

    const nearest = this.pyrometer.getNearestAnchorInfo();
    this.dockingRenderer.render(
      ctx,
      nearest?.anchor ?? null,
      nearest?.rangeStatus ?? 'OUT_OF_RANGE',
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

    this.markerRenderer.render(
      ctx,
      probePos,
      this.pyrometer.getDestination(),
      this.elapsed,
      animate,
    );

    // Copper cable behind handheld probe
    this.cableRenderer.render(ctx, probePos);

    this.probeRenderer.render(
      ctx,
      probePos,
      this.pyrometer.getAngle(),
      this.pyrometer.getState(),
      this.elapsed,
      animate,
    );

    this.cursorRenderer.render(
      ctx,
      this.interaction.getCursorPosition(),
      hovered !== null,
      this.elapsed,
      animate,
    );
  }

  private updateContextText(): void {
    const hud = this.pyrometer.getHudStatus();
    const hovered = this.interaction.getHoveredObject();
    let text = hud.hint;

    if (hovered) {
      text = `${hovered.displayName} • ${hud.hint}`;
    }

    this.emitContextText(text);
  }

  private emitContextText(text: string): void {
    if (text !== this.lastContextText) {
      this.lastContextText = text;
      this.callbacks.onContextTextChange(text);
    }
  }

  private emitPyrometerHud(status: PyrometerHudStatus): void {
    const key = `${status.state}|${status.rangeStatus}|${status.targetName}|${status.distancePx}|${status.precisionMode}|${status.dockedId}`;
    if (key !== this.lastHudKey) {
      this.lastHudKey = key;
      this.callbacks.onPyrometerHudChange(status);
    }
  }

  private emitThermalHud(): void {
    const kilnA = this.thermal.getKilnSnapshot('kiln-a');
    const kilnB = this.thermal.getKilnSnapshot('kiln-b');
    if (kilnA && kilnB) {
      this.callbacks.onThermalHudChange(
        kilnA,
        kilnB,
        this.thermal.getSensorSnapshot(),
      );
    }
  }
}
