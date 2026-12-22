import { CANVAS_HEIGHT, CANVAS_WIDTH } from '@/config/constants';
import type { LevelEnvironmentDefinition } from '@/environment/EnvironmentTypes';

/**
 * Development-only debug overlay (toggled with F3) showing object bounds,
 * interaction regions, anchors, IDs, FPS, and canvas dimensions.
 */
export class DebugOverlay {
  private fps = 60;
  private frameCount = 0;
  private fpsTimer = 0;

  public update(dt: number): void {
    this.frameCount += 1;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 0.5) {
      this.fps = Math.round(this.frameCount / this.fpsTimer);
      this.frameCount = 0;
      this.fpsTimer = 0;
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    env: LevelEnvironmentDefinition,
  ): void {
    if (!import.meta.env.DEV) {
      return;
    }

    ctx.save();
    ctx.font = '11px "Consolas", monospace';
    ctx.textAlign = 'left';

    const drawBox = (
      x: number,
      y: number,
      w: number,
      h: number,
      color: string,
      label?: string,
    ) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, w, h);
      if (label) {
        ctx.fillStyle = color;
        ctx.fillText(label, x + 2, y - 3);
      }
    };

    for (const k of env.kilns) {
      drawBox(
        k.interactionBounds.x,
        k.interactionBounds.y,
        k.interactionBounds.width,
        k.interactionBounds.height,
        '#E76F32',
        k.id,
      );
    }

    for (const b of env.bonsais) {
      drawBox(
        b.interactionBounds.x,
        b.interactionBounds.y,
        b.interactionBounds.width,
        b.interactionBounds.height,
        '#6B8E4E',
        b.id,
      );
    }

    for (const f of env.filamentNodes) {
      drawBox(
        f.interactionBounds.x,
        f.interactionBounds.y,
        f.interactionBounds.width,
        f.interactionBounds.height,
        '#F4C06A',
        f.id,
      );
    }

    for (const pz of env.pruningZones) {
      drawBox(
        pz.bounds.x,
        pz.bounds.y,
        pz.bounds.width,
        pz.bounds.height,
        '#E8A9B5',
        pz.id,
      );
    }

    drawBox(
      env.pyrometer.interactionBounds.x,
      env.pyrometer.interactionBounds.y,
      env.pyrometer.interactionBounds.width,
      env.pyrometer.interactionBounds.height,
      '#C4A35A',
      env.pyrometer.id,
    );

    // Top-left debug telemetry
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(10, 90, 210, 42);
    ctx.fillStyle = '#F5E9D3';
    ctx.fillText(`DEBUG (F3) | FPS: ${this.fps}`, 18, 107);
    ctx.fillText(`Logical: ${CANVAS_WIDTH}x${CANVAS_HEIGHT}`, 18, 123);

    ctx.restore();
  }
}
