import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { Vector2 } from '@/environment/EnvironmentTypes';

/**
 * Renders the gold and ivory targeting reticle (selection cursor).
 */
export class TargetCursorRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    pos: Vector2,
    isHovering: boolean,
    elapsed: number,
    animate: boolean,
  ): void {
    const pulse = animate && isHovering ? 1 + Math.sin(elapsed * 6) * 0.08 : 1;
    const radius = (isHovering ? 16 : 13) * pulse;

    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Outer circular ring
    ctx.strokeStyle = isHovering
      ? LEVEL1_PALETTE.sunriseGold
      : LEVEL1_PALETTE.antiqueBrass;
    ctx.lineWidth = isHovering ? 2 : 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Four delicate brass targeting marks
    const tickInner = radius + 2;
    const tickOuter = radius + 7;
    ctx.strokeStyle = LEVEL1_PALETTE.warmIvory;
    ctx.lineWidth = 1.6;
    const dirs = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ];
    for (const [dx, dy] of dirs) {
      ctx.beginPath();
      ctx.moveTo(dx * tickInner, dy * tickInner);
      ctx.lineTo(dx * tickOuter, dy * tickOuter);
      ctx.stroke();
    }

    // Subtle center dot
    ctx.fillStyle = isHovering
      ? LEVEL1_PALETTE.kilnOrange
      : LEVEL1_PALETTE.warmIvory;
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
