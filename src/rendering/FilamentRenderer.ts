import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { FilamentNodeDefinition } from '@/environment/EnvironmentTypes';

const FILAMENT_COLORS: Record<FilamentNodeDefinition['color'], string> = {
  red: '#B83232',
  blue: '#3B7EA1',
  yellow: '#D4A037',
};

const FILAMENT_SYMBOLS: Record<FilamentNodeDefinition['symbol'], string> = {
  flame: '▲',
  snowflake: '❄',
  stabilize: '◆',
};

/**
 * Renders the 6 filament connection nodes (A1-A3, B1-B3) with ceramic
 * insulating rings, brass frames, colored glass filaments, and symbols.
 */
export class FilamentRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    nodes: FilamentNodeDefinition[],
    elapsed: number,
    animate: boolean,
  ): void {
    const pulse = animate ? 0.8 + Math.sin(elapsed * 2.4) * 0.2 : 0.9;

    for (const node of nodes) {
      const { x, y } = node.position;
      const color = FILAMENT_COLORS[node.color];
      const symbol = FILAMENT_SYMBOLS[node.symbol];

      ctx.save();

      // Ceramic insulating ring
      ctx.fillStyle = '#2A332E';
      ctx.beginPath();
      ctx.arc(x, y, node.radius, 0, Math.PI * 2);
      ctx.fill();

      // Antique brass outer frame
      ctx.strokeStyle = LEVEL1_PALETTE.antiqueBrass;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Colored glass filament core
      ctx.globalAlpha = pulse;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, node.radius - 6, 0, Math.PI * 2);
      ctx.fill();

      // Distinct identifying symbol
      ctx.globalAlpha = 1;
      ctx.fillStyle = LEVEL1_PALETTE.warmIvory;
      ctx.font = 'bold 14px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(symbol, x, y + 1);

      // Node ID label
      ctx.fillStyle = 'rgba(245, 233, 211, 0.78)';
      ctx.font = '600 10px "Consolas", monospace';
      ctx.fillText(node.id, x, y + node.radius + 10);

      ctx.restore();
    }
  }
}
