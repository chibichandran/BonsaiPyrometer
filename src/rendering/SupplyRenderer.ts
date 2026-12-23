import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { SupplyDefinition } from '@/environment/EnvironmentTypes';

/**
 * Renders the central ceramic core supply reservoir with wooden frame,
 * brass bands, inspection window, and 20 visible ceramic cores.
 */
export class SupplyRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    supply: SupplyDefinition,
    remainingSupply = supply.initialCount,
  ): void {
    const { x, y, width, height } = supply.visualBounds;

    ctx.save();

    // Wooden storage frame
    ctx.fillStyle = LEVEL1_PALETTE.walnutBrown;
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = LEVEL1_PALETTE.antiqueBrass;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, width, height);

    // Transparent inspection window
    ctx.fillStyle = '#0D221B';
    ctx.fillRect(x + 14, y + 26, width - 28, height - 48);
    ctx.strokeStyle = 'rgba(196, 163, 90, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 14, y + 26, width - 28, height - 48);

    // Scale the grid to the actual reservoir capacity.
    const dx = (width - 28) / 10;
    const dy = (height - 48) / Math.ceil(supply.capacity / 10);
    for (let i = 0; i < remainingSupply; i++) {
      const col = i % 10;
      const row = Math.floor(i / 10);
      const cx = x + 14 + (col + 0.5) * dx;
      const cy = y + 26 + (row + 0.5) * dy;

      ctx.fillStyle = LEVEL1_PALETTE.warmIvory;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(5.5, dx * 0.39, dy * 0.39), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = LEVEL1_PALETTE.ceramicTerracotta;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Label & count
    ctx.fillStyle = LEVEL1_PALETTE.antiqueBrass;
    ctx.font = '600 11px "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `SUPPLY  ${remainingSupply} / ${supply.capacity}`,
      x + width * 0.5,
      y + 17,
    );

    ctx.restore();
  }
}
