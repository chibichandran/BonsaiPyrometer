import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { PyrometerDefinition } from '@/environment/EnvironmentTypes';
import type { SensorSnapshot } from '@/thermal/ThermalTypes';

/**
 * Renders the central antique brass pyrometer workstation with a 0°C–1000°C
 * thermal dial, animated needle, and live/hold digital readout.
 */
export class PyrometerRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    pyrometer: PyrometerDefinition,
    sensor: SensorSnapshot | null,
    elapsed: number,
    animate: boolean,
  ): void {
    const { x, y } = pyrometer.position;
    const r = pyrometer.dialRadius;
    const pulse = animate ? 0.8 + Math.sin(elapsed * 2.2) * 0.2 : 0.9;
    const displayTemp = sensor?.temperature ?? pyrometer.previewTemperature;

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
      { frac: 0.4, color: '#69A7D6' },
      { frac: 0.2, color: '#E5B85C' },
      { frac: 0.15, color: '#64B96A' },
      { frac: 0.1, color: '#F4A340' },
      { frac: 0.1, color: '#E45535' },
      { frac: 0.05, color: '#C62828' },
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

    // Animated needle (clamped at 1000°C)
    const clampedTemp = Math.min(1000, Math.max(0, displayTemp));
    const needleAngle = startAngle + totalSpan * (clampedTemp / 1000);
    ctx.strokeStyle = LEVEL1_PALETTE.warmIvory;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(
      x + Math.cos(needleAngle) * (r - 18),
      y + Math.sin(needleAngle) * (r - 18),
    );
    ctx.stroke();

    // Digital readout & LIVE/HOLD indicator (above dial to avoid docked probe overlap)
    ctx.fillStyle = LEVEL1_PALETTE.warmIvory;
    ctx.font = '600 12px "Consolas", monospace';
    ctx.textAlign = 'center';
    const modeTag = sensor?.isLive ? 'LIVE' : sensor?.isHold ? 'HOLD' : 'IDLE';
    ctx.fillText(`${displayTemp.toFixed(1)}°C ${modeTag}`, x, y - r - 10);

    ctx.restore();
  }
}
