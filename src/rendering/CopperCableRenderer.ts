import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { Vector2 } from '@/environment/EnvironmentTypes';
import { PYROMETER_CONFIG } from '@/pyrometer/PyrometerConfig';

/**
 * Renders the flexible copper connection cable between the central
 * pyrometer home station and the handheld probe.
 */
export class CopperCableRenderer {
  public render(ctx: CanvasRenderingContext2D, probePos: Vector2): void {
    const start = PYROMETER_CONFIG.cableAnchor;
    const end = { x: probePos.x, y: probePos.y + 26 };

    const midX = (start.x + end.x) * 0.5;
    const sag = Math.min(55, Math.hypot(end.x - start.x, end.y - start.y) * 0.22 + 18);
    const ctrlY = Math.max(start.y, end.y) + sag;

    ctx.save();
    ctx.lineCap = 'round';

    // Dark copper outer insulation
    ctx.strokeStyle = '#5C3822';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.quadraticCurveTo(midX, ctrlY, end.x, end.y);
    ctx.stroke();

    // Subtle brass highlight
    ctx.strokeStyle = LEVEL1_PALETTE.antiqueBrass;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.quadraticCurveTo(midX, ctrlY - 1, end.x, end.y);
    ctx.stroke();

    ctx.restore();
  }
}
