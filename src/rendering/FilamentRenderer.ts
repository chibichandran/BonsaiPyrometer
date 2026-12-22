import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { FilamentNodeDefinition } from '@/environment/EnvironmentTypes';
import { FILAMENT_CONFIG } from '@/filaments/FilamentConfig';
import type { FilamentNodeRuntime } from '@/filaments/FilamentTypes';

/**
 * Renders the 6 filament connection nodes with ceramic insulating rings,
 * brass frames, custom Canvas symbols, selection rings, and cooldown arcs.
 */
export class FilamentRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    nodes: FilamentNodeDefinition[],
    runtimeNodes: readonly FilamentNodeRuntime[],
    sourceNodeId: string | null,
    elapsed: number,
    animate: boolean,
  ): void {
    const pulse = animate ? 0.82 + Math.sin(elapsed * 2.6) * 0.18 : 0.9;

    for (const node of nodes) {
      const rt = runtimeNodes.find((r) => r.id === node.id);
      const { x, y } = node.position;
      const color = FILAMENT_CONFIG[node.color].colorHex;
      const isSelected = sourceNodeId === node.id;
      const cdRemaining = rt?.cooldownRemaining ?? 0;
      const cdTotal = rt?.cooldownTotal ?? 4;
      const inCooldown = cdRemaining > 0;

      ctx.save();

      // First-selected outer pulsing ring
      if (isSelected) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, node.radius + 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Ceramic insulating ring
      ctx.fillStyle = '#2A332E';
      ctx.beginPath();
      ctx.arc(x, y, node.radius, 0, Math.PI * 2);
      ctx.fill();

      // Antique brass outer frame
      ctx.strokeStyle = isSelected
        ? LEVEL1_PALETTE.sunriseGold
        : LEVEL1_PALETTE.antiqueBrass;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Colored glass filament core (darkened during cooldown)
      ctx.globalAlpha = inCooldown ? 0.28 : pulse;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, node.radius - 6, 0, Math.PI * 2);
      ctx.fill();

      // Radial cooldown progress indicator
      if (inCooldown && cdTotal > 0) {
        ctx.globalAlpha = 0.9;
        const frac = cdRemaining / cdTotal;
        ctx.strokeStyle = LEVEL1_PALETTE.warmIvory;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(
          x,
          y,
          node.radius - 3,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * (1 - frac),
        );
        ctx.stroke();
      }

      // Custom Canvas symbol (color-independent)
      ctx.globalAlpha = inCooldown ? 0.45 : 1;
      this.drawSymbol(ctx, node.symbol, x, y);

      // Node ID label
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(245, 233, 211, 0.82)';
      ctx.font = '600 10px "Consolas", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        inCooldown ? `${cdRemaining.toFixed(1)}s` : node.id,
        x,
        y + node.radius + 11,
      );

      ctx.restore();
    }
  }

  private drawSymbol(
    ctx: CanvasRenderingContext2D,
    symbol: FilamentNodeDefinition['symbol'],
    x: number,
    y: number,
  ): void {
    ctx.strokeStyle = LEVEL1_PALETTE.warmIvory;
    ctx.fillStyle = LEVEL1_PALETTE.warmIvory;
    ctx.lineWidth = 1.8;

    if (symbol === 'flame') {
      ctx.beginPath();
      ctx.moveTo(x, y - 7);
      ctx.quadraticCurveTo(x + 6, y, x, y + 6);
      ctx.quadraticCurveTo(x - 6, y, x, y - 7);
      ctx.fill();
    } else if (symbol === 'snowflake') {
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(a) * 6, y - Math.sin(a) * 6);
        ctx.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6);
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x + 6, y);
      ctx.lineTo(x, y + 6);
      ctx.lineTo(x - 6, y);
      ctx.closePath();
      ctx.stroke();
    }
  }
}
