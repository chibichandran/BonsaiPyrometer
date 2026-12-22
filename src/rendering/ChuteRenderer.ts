import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { ChuteDefinition } from '@/environment/EnvironmentTypes';

/**
 * Renders the dual output chutes (Chute A & Chute B) with sloped channels,
 * brass reinforcement, collection trays, and output counters.
 */
export class ChuteRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    chutes: ChuteDefinition[],
    chuteACount = 0,
    chuteBCount = 0,
  ): void {
    for (const chute of chutes) {
      const { x, y, width, height } = chute.visualBounds;

      ctx.save();

      // Collection tray
      ctx.fillStyle = '#183329';
      ctx.fillRect(x, y + 28, width, height - 28);
      ctx.strokeStyle = LEVEL1_PALETTE.antiqueBrass;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y + 28, width, height - 28);

      // Sloped delivery channel
      ctx.fillStyle = LEVEL1_PALETTE.walnutBrown;
      ctx.beginPath();
      if (chute.side === 'left') {
        ctx.moveTo(x + width, y + 10);
        ctx.lineTo(x + 25, y + 36);
        ctx.lineTo(x + 25, y + 48);
        ctx.lineTo(x + width, y + 22);
      } else {
        ctx.moveTo(x, y + 10);
        ctx.lineTo(x + width - 25, y + 36);
        ctx.lineTo(x + width - 25, y + 48);
        ctx.lineTo(x, y + 22);
      }
      ctx.closePath();
      ctx.fill();

      // Chute label & counter
      ctx.fillStyle = LEVEL1_PALETTE.warmIvory;
      ctx.font = '600 13px "Consolas", monospace';
      ctx.textAlign = 'center';
      const count = chute.label === 'A' ? chuteACount : chuteBCount;
      const countStr = String(count).padStart(2, '0');
      ctx.fillText(
        `CHUTE ${chute.label}   ${countStr}`,
        x + width * 0.5,
        y + height - 16,
      );

      ctx.restore();
    }
  }
}
