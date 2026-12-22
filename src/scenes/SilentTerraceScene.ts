import { BaseScene } from './BaseScene';
import {
  SILENT_TERRACE_LAYOUT,
  validateLevelEnvironment,
} from '@/environment/SilentTerraceLayout';
import { EnvironmentRenderer } from '@/environment/EnvironmentRenderer';
import { buildSilentTerraceRegistry } from '@/interaction/InteractionRegistry';
import { InteractionManager } from '@/interaction/InteractionManager';
import { InteractionHighlightRenderer } from '@/rendering/InteractionHighlightRenderer';
import { TargetCursorRenderer } from '@/rendering/TargetCursorRenderer';
import type { InputSnapshot } from '@/input/InputTypes';
import type { DisplaySettings } from '@/types/settings';

export interface TerraceCallbacks {
  getInputSnapshot: () => InputSnapshot;
  onInspectRequest: (objectId: string) => void;
  onContextTextChange: (text: string) => void;
}

/**
 * Phase 4 Scene for Level 1 — The Silent Terrace with interactive cursor,
 * object highlighting, selection, and inspection.
 */
export class SilentTerraceScene extends BaseScene {
  public readonly id = 'SilentTerraceScene' as const;

  private readonly renderer = new EnvironmentRenderer();
  private readonly highlightRenderer = new InteractionHighlightRenderer();
  private readonly cursorRenderer = new TargetCursorRenderer();
  private readonly interaction: InteractionManager;
  private readonly isReducedMotion: () => boolean;
  private readonly getDisplaySettings: () => DisplaySettings;
  private readonly callbacks: TerraceCallbacks;

  private elapsed = 0;
  private showDebug = false;
  private lastContextText = '';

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
    this.emitContextText('Move the cursor to inspect equipment.');
  }

  public override exit(): void {
    this.interaction.resetSession();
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
    const { inspectRequestedId } = this.interaction.update(dt, input);
    if (inspectRequestedId) {
      this.callbacks.onInspectRequest(inspectRequestedId);
    }

    this.updateContextText();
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

    this.cursorRenderer.render(
      ctx,
      this.interaction.getCursorPosition(),
      hovered !== null,
      this.elapsed,
      animate,
    );
  }

  private updateContextText(): void {
    const hovered = this.interaction.getHoveredObject();
    const selected = this.interaction.getSelectedObject();
    let text = 'Move the cursor to inspect equipment.';

    if (hovered) {
      text = `${hovered.displayName} • Click Select • E Inspect`;
    } else if (selected) {
      text = `Selected: ${selected.displayName} • E Inspect • Right-Click Clear`;
    }

    this.emitContextText(text);
  }

  private emitContextText(text: string): void {
    if (text !== this.lastContextText) {
      this.lastContextText = text;
      this.callbacks.onContextTextChange(text);
    }
  }
}
