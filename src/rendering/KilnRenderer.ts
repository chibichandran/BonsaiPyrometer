import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { KilnDefinition } from '@/environment/EnvironmentTypes';
import type { KilnThermalSnapshot } from '@/thermal/ThermalTypes';

/**
 * Renders a traditional ceramic kiln workstation with physically connected
 * chimney, temperature-driven furnace glow & flames, and animated analog gauge.
 */
export class KilnRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    kiln: KilnDefinition,
    thermal: KilnThermalSnapshot | null,
    elapsed: number,
    animate: boolean,
  ): void {
    const { x, y } = kiln.position;
    const temp = thermal?.temperature ?? kiln.previewTemperature;
    const isHeating = thermal?.operatingMode === 'HEATING';
    const zoneColor = thermal?.zone.color ?? '#69A7D6';
    const pulse = animate ? 0.85 + Math.sin(elapsed * 4.5 + x) * 0.15 : 0.9;

    ctx.save();

    // Stone foundation shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y + 52, 78, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Physically connected chimney
    const cx = kiln.chimneyPosition.x;
    const cy = kiln.chimneyPosition.y;
    ctx.fillStyle = '#5C3A2B';
    ctx.fillRect(cx - 11, cy - 38, 22, 68);
    ctx.fillStyle = LEVEL1_PALETTE.antiqueBrass;
    ctx.fillRect(cx - 13, cy - 40, 26, 5);

    // Rounded ceramic brick body
    ctx.fillStyle = LEVEL1_PALETTE.ceramicTerracotta;
    ctx.beginPath();
    ctx.arc(x, y - 4, 62, Math.PI, 0);
    ctx.lineTo(x + 62, y + 48);
    ctx.lineTo(x - 62, y + 48);
    ctx.closePath();
    ctx.fill();

    // Mortar seams
    ctx.strokeStyle = 'rgba(245, 233, 211, 0.22)';
    ctx.lineWidth = 1;
    for (let row = -28; row <= 36; row += 16) {
      ctx.beginPath();
      ctx.moveTo(x - 56, y + row);
      ctx.lineTo(x + 56, y + row);
      ctx.stroke();
    }

    // Iron reinforcing bands
    ctx.strokeStyle = '#2B2F2C';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 62, y + 12);
    ctx.lineTo(x + 62, y + 12);
    ctx.moveTo(x - 62, y + 44);
    ctx.lineTo(x + 62, y + 44);
    ctx.stroke();

    // Arched furnace opening & temperature-driven glow
    ctx.fillStyle = '#1E1410';
    ctx.beginPath();
    ctx.arc(x, y + 48, 22, Math.PI, 0);
    ctx.fill();

    const heatRatio = Math.min(1, Math.max(0, (temp - 100) / 850));
    if (heatRatio > 0 || isHeating) {
      const glowAlpha = Math.max(isHeating ? 0.45 : 0, heatRatio * 0.9) * pulse;
      ctx.fillStyle =
        temp >= 950
          ? `rgba(255, 240, 160, ${glowAlpha})`
          : temp >= 750
            ? `rgba(255, 110, 40, ${glowAlpha})`
            : `rgba(231, 111, 50, ${glowAlpha})`;
      ctx.beginPath();
      ctx.arc(x, y + 48, 16, Math.PI, 0);
      ctx.fill();
    }

    // Brass temperature gauge with animated needle
    const gx = kiln.gaugePosition.x;
    const gy = kiln.gaugePosition.y;
    ctx.fillStyle = LEVEL1_PALETTE.deepJade;
    ctx.beginPath();
    ctx.arc(gx, gy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle =
      thermal && thermal.warningLevel !== 'NONE'
        ? zoneColor
        : LEVEL1_PALETTE.antiqueBrass;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const clampedTemp = Math.min(1000, Math.max(0, temp));
    const needleAngle = Math.PI * 0.75 + Math.PI * 1.5 * (clampedTemp / 1000);
    ctx.strokeStyle = LEVEL1_PALETTE.warmIvory;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(
      gx + Math.cos(needleAngle) * 12,
      gy + Math.sin(needleAngle) * 12,
    );
    ctx.stroke();

    // Digital temperature label
    ctx.fillStyle = LEVEL1_PALETTE.warmIvory;
    ctx.font = '600 11px "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${kiln.name.toUpperCase()} • ${Math.round(temp)}°C`, x, y - 74);

    ctx.restore();
  }
}
