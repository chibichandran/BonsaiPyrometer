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
  onContextTextChange: (text: string) => void;
  onPyrometerHudChange: (status: PyrometerHudStatus) => void;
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

  private readonly interaction: InteractionManager;
  private readonly pyrometer: PyrometerController;
  private readonly isReducedMotion: () => boolean;
  private readonly getDisplaySettings: () => DisplaySettings;
  private readonly callbacks: TerraceCallbacks;

  private elapsed = 0;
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
    this.interaction.resetSession();
    this.pyrometer.reset();
    this.emitContextText('WASD / Click to move • H Home • E Inspect');
    this.emitPyrometerHud(this.pyrometer.getHudStatus());
  }

  public override exit(): void {
    this.interaction.resetSession();
    this.pyrometer.reset();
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

    // Update interaction cursor / selection
    const { inspectRequestedId } = this.interaction.update(dt, input);
    if (inspectRequestedId) {
      this.callbacks.onInspectRequest(inspectRequestedId);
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
}
