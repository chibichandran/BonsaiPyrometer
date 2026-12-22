import type { Vector2 } from '@/environment/EnvironmentTypes';
import { FILAMENT_CONFIG } from '@/filaments/FilamentConfig';
import type {
  ConnectionAnimation,
  FilamentNodeRuntime,
} from '@/filaments/FilamentTypes';

/**
 * Renders the temporary energy guide from a selected source filament
 * to the handheld probe, plus match/invalid connection animations.
 */
export class FilamentConnectionRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    sourceNode: FilamentNodeRuntime | null,
    probePos: Vector2,
    animations: readonly ConnectionAnimation[],
    elapsed: number,
    animate: boolean,
  ): void {
    // 1. Active source-to-probe energy guide
    if (sourceNode) {
      const color = FILAMENT_CONFIG[sourceNode.color].colorHex;
      const midX = (sourceNode.position.x + probePos.x) * 0.5;
      const midY = Math.min(sourceNode.position.y, probePos.y) - 35;

      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(sourceNode.position.x, sourceNode.position.y);
      ctx.quadraticCurveTo(midX, midY, probePos.x, probePos.y);
      ctx.stroke();
      ctx.setLineDash([]);

      if (animate) {
        const t = (elapsed * 1.4) % 1;
        const px =
          (1 - t) * (1 - t) * sourceNode.position.x +
          2 * (1 - t) * t * midX +
          t * t * probePos.x;
        const py =
          (1 - t) * (1 - t) * sourceNode.position.y +
          2 * (1 - t) * t * midY +
          t * t * probePos.y;
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Completed / invalid connection animations
    for (const anim of animations) {
      const progress = Math.min(1, anim.elapsed / anim.duration);
      const alpha = 1 - progress;
      const midX = (anim.from.x + anim.to.x) * 0.5;
      const midY = Math.min(anim.from.y, anim.to.y) - 55;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = anim.colorHex;
      ctx.lineWidth = anim.valid ? 3.5 : 2.5;
      if (!anim.valid) {
        ctx.setLineDash([5, 5]);
      }
      ctx.beginPath();
      ctx.moveTo(anim.from.x, anim.from.y);
      ctx.quadraticCurveTo(midX, midY, anim.to.x, anim.to.y);
      ctx.stroke();
      ctx.restore();
    }
  }
}
