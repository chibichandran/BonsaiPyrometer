import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { KilnDefinition } from '@/environment/EnvironmentTypes';

/**
 * Renders a traditional ceramic kiln workstation with terracotta bricks,
 * iron reinforcing bands, brass temperature gauge, core inspection window,
 * and ventilation chimney.
 */
export class KilnRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    kiln: KilnDefinition,
    elapsed: number,
    animate: boolean,
  ): void {
    const { x, y } = kiln.position;
    const pulse = animate ? 0.85 + Math.sin(elapsed * 2.5 + x) * 0.15 : 0.9;

    ctx.save();

    // Stone foundation shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y + 52, 78, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chimney
    ctx.fillStyle = '#5C3A2B';
    ctx.fillRect(kiln.chimneyPosition.x - 10, kiln.chimneyPosition.y - 38, 20, 56);
    ctx.fillStyle = LEVEL1_PALETTE.antiqueBrass;
    ctx.fillRect(kiln.chimneyPosition.x - 12, kiln.chimneyPosition.y - 40, 24, 5);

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

    // Arched furnace opening & warm glow
    ctx.fillStyle = '#1E1410';
    ctx.beginPath();
    ctx.arc(x, y + 48, 22, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = `rgba(231, 111, 50, ${0.75 * pulse})`;
    ctx.beginPath();
    ctx.arc(x, y + 48, 15, Math.PI, 0);
    ctx.fill();

    // Brass temperature gauge
    const gx = kiln.gaugePosition.x;
    const gy = kiln.gaugePosition.y;
    ctx.fillStyle = LEVEL1_PALETTE.deepJade;
    ctx.beginPath();
    ctx.arc(gx, gy, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = LEVEL1_PALETTE.antiqueBrass;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Static needle (25°C)
    ctx.strokeStyle = LEVEL1_PALETTE.warmIvory;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 10, gy + 6);
    ctx.stroke();

    // Kiln label
    ctx.fillStyle = LEVEL1_PALETTE.warmIvory;
    ctx.font = '600 11px "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(kiln.name.toUpperCase(), x, y - 74);

    ctx.restore();
  }
}
