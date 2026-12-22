import { CANVAS_HEIGHT, CANVAS_WIDTH } from '@/config/constants';
import { LEVEL1_PALETTE } from '@/config/level1Config';

/**
 * Layer 2 & 3: Four-layer distant mountains with atmospheric perspective,
 * morning mist, pagoda silhouette, bamboo fencing, and garden vegetation.
 */
export class MountainRenderer {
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

    // Drifting morning mist between mountain ranges
    const mistX = animate ? Math.sin(elapsed * 0.22) * 30 : 0;
    const mist = ctx.createLinearGradient(0, 175, 0, 250);
    mist.addColorStop(0, 'rgba(245, 233, 211, 0)');
    mist.addColorStop(0.5, 'rgba(245, 233, 211, 0.22)');
    mist.addColorStop(1, 'rgba(245, 233, 211, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(mistX - 40, 175, CANVAS_WIDTH + 80, 75);
  }

  private buildStaticCache(): HTMLCanvasElement {
    const offscreen = document.createElement('canvas');
    offscreen.width = CANVAS_WIDTH;
    offscreen.height = CANVAS_HEIGHT;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return offscreen;

    // 4 Mountain depth layers (desaturated -> saturated)
    const layers = [
      { y: 180, color: '#9EB6A9', amp: 42 },
      { y: 205, color: '#7E9E8E', amp: 36 },
      { y: 230, color: '#537B67', amp: 30 },
      { y: 255, color: LEVEL1_PALETTE.forestGreen, amp: 24 },
    ];

    layers.forEach((layer, idx) => {
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.moveTo(0, 420);
      ctx.lineTo(0, layer.y);
      for (let x = 0; x <= CANVAS_WIDTH; x += 160) {
        const peak =
          layer.y -
          Math.sin(x * 0.006 + idx * 1.3) * layer.amp -
          Math.cos(x * 0.011 + idx) * (layer.amp * 0.45);
        ctx.lineTo(x, peak);
      }
      ctx.lineTo(CANVAS_WIDTH, 420);
      ctx.closePath();
      ctx.fill();
    });

    // Distant Japanese pagoda on left-center ridge
    this.drawPagoda(ctx, 495, 196);

    // Distant wooden bridge & stream hint
    ctx.fillStyle = 'rgba(183, 214, 193, 0.35)';
    ctx.fillRect(0, 272, CANVAS_WIDTH, 16);

    // Bamboo fencing along upper garden
    ctx.strokeStyle = 'rgba(40, 89, 67, 0.45)';
    ctx.lineWidth = 3;
    for (let x = 24; x < CANVAS_WIDTH; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 260);
      ctx.lineTo(x, 305);
      ctx.stroke();
    }
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 272);
    ctx.lineTo(CANVAS_WIDTH, 272);
    ctx.moveTo(0, 292);
    ctx.lineTo(CANVAS_WIDTH, 292);
    ctx.stroke();

    return offscreen;
  }

  private drawPagoda(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
  ): void {
    ctx.save();
    ctx.fillStyle = '#3C6250';
    for (let tier = 0; tier < 3; tier++) {
      const ty = y - tier * 12;
      const w = 32 - tier * 6;
      ctx.fillRect(x - w * 0.3, ty - 9, w * 0.6, 9);
      ctx.beginPath();
      ctx.moveTo(x - w * 0.65, ty - 8);
      ctx.quadraticCurveTo(x, ty - 12, x + w * 0.65, ty - 8);
      ctx.lineTo(x + w * 0.38, ty - 13);
      ctx.lineTo(x - w * 0.38, ty - 13);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillRect(x - 1, y - 44, 2, 10);
    ctx.restore();
  }
}
