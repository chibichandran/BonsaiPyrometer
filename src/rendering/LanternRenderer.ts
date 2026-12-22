import { PALETTE } from '@/config/constants';

/**
 * Renders traditional Japanese stone garden lanterns (Tōrō) with warm flickering light.
 */
export class LanternRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    elapsed: number,
    animate: boolean,
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const flicker = animate
      ? 0.85 + Math.sin(elapsed * 4.2 + x) * 0.1 + Math.cos(elapsed * 7.1) * 0.05
      : 0.9;

    // Warm ambient glow
    const glow = ctx.createRadialGradient(0, -50, 4, 0, -50, 82);
    glow.addColorStop(0, `rgba(231, 111, 50, ${0.46 * flicker})`);
    glow.addColorStop(0.45, `rgba(196, 163, 90, ${0.16 * flicker})`);
    glow.addColorStop(1, 'rgba(11, 31, 26, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -50, 82, 0, Math.PI * 2);
    ctx.fill();

    // Stone base & pedestal
    ctx.fillStyle = '#1E2F29';
    ctx.fillRect(-18, -6, 36, 8);
    ctx.fillRect(-8, -36, 16, 30);
    ctx.fillStyle = '#283D35';
    ctx.fillRect(-14, -39, 28, 4);

    // Firebox
    ctx.fillStyle = '#172621';
    ctx.fillRect(-14, -63, 28, 24);

    // Glowing paper window
    ctx.fillStyle = `rgba(245, 200, 120, ${0.9 * flicker})`;
    ctx.fillRect(-8, -58, 16, 14);

    // Lattice bar
    ctx.fillStyle = '#172621';
    ctx.fillRect(-1, -58, 2, 14);

    // Curved pagoda roof
    ctx.fillStyle = '#273A33';
    ctx.beginPath();
    ctx.moveTo(-26, -61);
    ctx.quadraticCurveTo(0, -65, 26, -61);
    ctx.lineTo(13, -75);
    ctx.lineTo(-13, -75);
    ctx.closePath();
    ctx.fill();

    // Brass finial
    ctx.fillStyle = PALETTE.antiqueBrass;
    ctx.beginPath();
    ctx.arc(0, -79, 3.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
