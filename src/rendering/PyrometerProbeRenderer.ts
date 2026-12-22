import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { Vector2 } from '@/environment/EnvironmentTypes';
import type { PyrometerState } from '@/pyrometer/PyrometerTypes';

/**
 * Renders the handheld canopy-pruning pyrometer probe (54x72 logical px).
 */
export class PyrometerProbeRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    pos: Vector2,
    angle: number,
    state: PyrometerState,
    elapsed: number,
    animate: boolean,
  ): void {
    const pulse = animate ? 0.8 + Math.sin(elapsed * 3.5) * 0.2 : 0.9;

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(angle);

    // Soft drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 28, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden handle
    ctx.fillStyle = LEVEL1_PALETTE.walnutBrown;
    ctx.fillRect(-5, 10, 10, 22);
    ctx.strokeStyle = LEVEL1_PALETTE.antiqueBrass;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-5, 10, 10, 22);

    // Copper reinforcement rings
    ctx.fillStyle = '#B87333';
    ctx.fillRect(-7, 10, 14, 3);
    ctx.fillRect(-6, 28, 12, 3);

    // Two miniature curved pruning blades at top tip
    ctx.strokeStyle = '#C9D1CC';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.quadraticCurveTo(-12, -26, -2, -34);
    ctx.moveTo(4, -14);
    ctx.quadraticCurveTo(12, -26, 2, -34);
    ctx.stroke();

    // Mechanical hinge
    ctx.fillStyle = LEVEL1_PALETTE.antiqueBrass;
    ctx.beginPath();
    ctx.arc(0, -15, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Brass circular instrument body
    ctx.fillStyle = '#102B22';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = LEVEL1_PALETTE.antiqueBrass;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Glass measurement crystal
    ctx.fillStyle =
      state === 'BLOCKED'
        ? `rgba(231, 111, 50, ${0.85 * pulse})`
        : state === 'DOCKED' || state === 'AT_HOME'
          ? `rgba(120, 149, 79, ${0.85 * pulse})`
          : `rgba(244, 192, 106, ${0.75 * pulse})`;
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Operational indicator LED
    ctx.fillStyle =
      state === 'BLOCKED' ? LEVEL1_PALETTE.kilnOrange : '#78954F';
    ctx.beginPath();
    ctx.arc(8, 8, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
