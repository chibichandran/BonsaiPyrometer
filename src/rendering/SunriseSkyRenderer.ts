import { CANVAS_HEIGHT, CANVAS_WIDTH } from '@/config/constants';
import { LEVEL1_PALETTE } from '@/config/level1Config';

/**
 * Layer 1: Warm sunrise sky, soft sunbeams, drifting clouds, and distant birds.
 */
export class SunriseSkyRenderer {
  private staticCache: HTMLCanvasElement | null = null;

  public render(
    ctx: CanvasRenderingContext2D,
    elapsed: number,
    animate: boolean,
  ): void {
    if (!this.staticCache) {
      this.staticCache = this.buildStaticCache();
    }

    ctx.drawImage(this.staticCache, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.drawClouds(ctx, elapsed, animate);
    this.drawBirds(ctx, elapsed, animate);
  }

  private buildStaticCache(): HTMLCanvasElement {
    const offscreen = document.createElement('canvas');
    offscreen.width = CANVAS_WIDTH;
    offscreen.height = CANVAS_HEIGHT;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return offscreen;

    const sky = ctx.createLinearGradient(0, 0, 0, 380);
    sky.addColorStop(0, LEVEL1_PALETTE.paleSky);
    sky.addColorStop(0.55, LEVEL1_PALETTE.morningPeach);
    sky.addColorStop(1, LEVEL1_PALETTE.sunriseGold);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_WIDTH, 420);

    // Soft golden sun
    const sunX = 640;
    const sunY = 155;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 260);
    sunGlow.addColorStop(0, 'rgba(245, 233, 211, 0.85)');
    sunGlow.addColorStop(0.3, 'rgba(244, 192, 106, 0.45)');
    sunGlow.addColorStop(1, 'rgba(244, 192, 106, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 260, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(245, 233, 211, 0.92)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();

    // Subtle sunlight rays
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.fillStyle = 'rgba(245, 233, 211, 0.06)';
    for (let i = -3; i <= 3; i++) {
      ctx.save();
      ctx.rotate(i * 0.18);
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(18, 0);
      ctx.lineTo(65, 340);
      ctx.lineTo(-65, 340);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    return offscreen;
  }

  private drawClouds(
    ctx: CanvasRenderingContext2D,
    elapsed: number,
    animate: boolean,
  ): void {
    const drift = animate ? (elapsed * 6) % (CANVAS_WIDTH + 240) : 0;
    const clouds = [
      { x: 180, y: 92, scale: 1.0 },
      { x: 520, y: 74, scale: 0.8 },
      { x: 960, y: 104, scale: 1.1 },
    ];

    ctx.save();
    ctx.fillStyle = 'rgba(245, 233, 211, 0.36)';
    for (const c of clouds) {
      const cx = ((c.x + drift) % (CANVAS_WIDTH + 220)) - 110;
      ctx.beginPath();
      ctx.ellipse(cx, c.y, 58 * c.scale, 14 * c.scale, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 28 * c.scale, c.y + 4, 34 * c.scale, 11 * c.scale, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 30 * c.scale, c.y + 5, 36 * c.scale, 10 * c.scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawBirds(
    ctx: CanvasRenderingContext2D,
    elapsed: number,
    animate: boolean,
  ): void {
    const offset = animate ? (elapsed * 14) % (CANVAS_WIDTH + 160) : 0;
    const birds = [
      { x: 320, y: 118, phase: 0 },
      { x: 348, y: 126, phase: 1.4 },
      { x: 372, y: 114, phase: 2.6 },
    ];

    ctx.save();
    ctx.strokeStyle = 'rgba(40, 89, 67, 0.55)';
    ctx.lineWidth = 1.6;
    for (const b of birds) {
      const bx = ((b.x + offset) % (CANVAS_WIDTH + 120)) - 60;
      const flap = animate ? Math.sin(elapsed * 5 + b.phase) * 3.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(bx - 7, b.y - flap);
      ctx.quadraticCurveTo(bx - 3, b.y - 3, bx, b.y);
      ctx.quadraticCurveTo(bx + 3, b.y - 3, bx + 7, b.y - flap);
      ctx.stroke();
    }
    ctx.restore();
  }
}
