import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { Vector2 } from '@/environment/EnvironmentTypes';

/**
 * Renders the mouse-click movement destination marker and subtle guide line.
 */
export class DestinationMarkerRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    probePos: Vector2,
    destination: Vector2 | null,
    elapsed: number,
    animate: boolean,
  ): void {
    if (!destination) return;

    const pulse = animate ? 1 + Math.sin(elapsed * 5) * 0.12 : 1;

    ctx.save();

    // Restrained dashed navigation guide
    ctx.strokeStyle = 'rgba(244, 192, 106, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(probePos.x, probePos.y);
    ctx.lineTo(destination.x, destination.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Destination ring
    ctx.strokeStyle = LEVEL1_PALETTE.sunriseGold;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(destination.x, destination.y, 10 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = LEVEL1_PALETTE.warmIvory;
    ctx.beginPath();
    ctx.arc(destination.x, destination.y, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
