import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { PyrometerDefinition } from '@/environment/EnvironmentTypes';

/**
 * Renders the central antique brass pyrometer workstation with a 0°C–1000°C
 * thermal dial, colored zones, glowing crystal, and pruning scissor attachment.
 */
export class PyrometerRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    pyrometer: PyrometerDefinition,
    elapsed: number,
    animate: boolean,
  ): void {
    const { x, y } = pyrometer.position;
    const r = pyrometer.dialRadius;
    const pulse = animate ? 0.8 + Math.sin(elapsed * 2.2) * 0.2 : 0.9;

    ctx.save();

    // Wooden support frame
    ctx.fillStyle = LEVEL1_PALETTE.walnutBrown;
    ctx.fillRect(x - 64, y + 66, 128, 36);
    ctx.fillRect(x - 14, y + 32, 28, 42);

    // Copper wiring & ceramic insulators
    ctx.strokeStyle = '#B87333';
    ctx.lineWidth = 3;
    for (const sock of pyrometer.socketPositions) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(sock.x, sock.y);
      ctx.stroke();

      ctx.fillStyle = LEVEL1_PALETTE.warmIvory;
      ctx.beginPath();
      ctx.arc(sock.x, sock.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer brass instrument housing
    ctx.fillStyle = '#0D261D';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = LEVEL1_PALETTE.antiqueBrass;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Colored thermal zone arcs (0°C to 1000°C)
    const startAngle = Math.PI * 0.75;
    const totalSpan = Math.PI * 1.5;
    const zones = [
      { frac: 0.4, color: '#4A7C9B' }, // Underheated <400
      { frac: 0.2, color: '#C4A35A' }, // Heating 400-600
      { frac: 0.15, color: '#6B8E4E' }, // Optimal 600-750
      { frac: 0.1, color: '#E76F32' }, // Warning 750-850
      { frac: 0.1, color: '#D14B28' }, // Critical 850-950
      { frac: 0.05, color: '#B83232' }, // Meltdown 950+
    ];

    let current = startAngle;
    ctx.lineWidth = 7;
    for (const z of zones) {
      const span = totalSpan * z.frac;
      ctx.strokeStyle = z.color;
      ctx.beginPath();
      ctx.arc(x, y, r - 12, current, current + span);
      ctx.stroke();
      current += span;
    }

    // Central glowing measurement crystal
    ctx.fillStyle = `rgba(231, 111, 50, ${0.35 * pulse})`;
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = LEVEL1_PALETTE.kilnOrange;
    ctx.beginPath();
    ctx.moveTo(x, y - 11);
    ctx.lineTo(x + 8, y);
    ctx.lineTo(x, y + 11);
    ctx.lineTo(x - 8, y);
    ctx.closePath();
    ctx.fill();

    // Needle at 25°C
    const needleAngle = startAngle + totalSpan * (pyrometer.previewTemperature / 1000);
    ctx.strokeStyle = LEVEL1_PALETTE.warmIvory;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(
      x + Math.cos(needleAngle) * (r - 18),
      y + Math.sin(needleAngle) * (r - 18),
    );
    ctx.stroke();

    // Glass reflection
    ctx.strokeStyle = 'rgba(245, 233, 211, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r - 22, Math.PI * 1.1, Math.PI * 1.45);
    ctx.stroke();

    // Temperature readout
    ctx.fillStyle = LEVEL1_PALETTE.warmIvory;
    ctx.font = '600 13px "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${pyrometer.previewTemperature}°C`, x, y + 42);

    ctx.restore();
  }
}
