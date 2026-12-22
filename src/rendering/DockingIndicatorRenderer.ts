import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { DockingAnchor, RangeStatus } from '@/pyrometer/PyrometerTypes';

/**
 * Renders interaction-range and docking-socket indicators around the nearest anchor.
 */
export class DockingIndicatorRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    anchor: DockingAnchor | null,
    rangeStatus: RangeStatus,
  ): void {
    if (!anchor || rangeStatus === 'OUT_OF_RANGE') {
      return;
    }

    const { x, y } = anchor.position;
    ctx.save();

    if (rangeStatus === 'DOCKED') {
      ctx.strokeStyle = LEVEL1_PALETTE.mossGreen;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.stroke();
    } else if (rangeStatus === 'DOCKABLE') {
      ctx.strokeStyle = '#78954F';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, 24, 0, Math.PI * 2);
      ctx.stroke();
    } else if (rangeStatus === 'IN_RANGE') {
      ctx.strokeStyle = LEVEL1_PALETTE.antiqueBrass;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.stroke();
    } else if (rangeStatus === 'APPROACHING') {
      ctx.strokeStyle = 'rgba(244, 192, 106, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}
