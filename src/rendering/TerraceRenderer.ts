import { CANVAS_HEIGHT, CANVAS_WIDTH } from '@/config/constants';
import { LEVEL1_PALETTE } from '@/config/level1Config';

/**
 * Layer 4: Handcrafted stone retaining walls, individual stone blocks,
 * moss seams, weathered stone surfaces, and wooden workstation platforms.
 */
export class TerraceRenderer {
  private staticCache: HTMLCanvasElement | null = null;

  public render(ctx: CanvasRenderingContext2D): void {
    if (!this.staticCache) {
      this.staticCache = this.buildStaticCache();
    }
    ctx.drawImage(this.staticCache, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  private buildStaticCache(): HTMLCanvasElement {
    const offscreen = document.createElement('canvas');
    offscreen.width = CANVAS_WIDTH;
    offscreen.height = CANVAS_HEIGHT;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return offscreen;

    // Main terrace ground
    const groundGrad = ctx.createLinearGradient(0, 295, 0, CANVAS_HEIGHT);
    groundGrad.addColorStop(0, '#224937');
    groundGrad.addColorStop(0.35, LEVEL1_PALETTE.deepJade);
    groundGrad.addColorStop(1, '#0A1E17');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, 295, CANVAS_WIDTH, CANVAS_HEIGHT - 295);

    // Stone retaining wall along y = 495..535
    ctx.fillStyle = '#4B4E45';
    ctx.fillRect(0, 495, CANVAS_WIDTH, 38);

    // Individual irregular stone blocks
    ctx.strokeStyle = '#252924';
    ctx.lineWidth = 2;
    for (let x = 0; x < CANVAS_WIDTH; x += 64) {
      const offset = (x / 64) % 2 === 0 ? 0 : 12;
      ctx.fillStyle = (x / 64) % 3 === 0 ? '#5C5E53' : LEVEL1_PALETTE.stoneGrey;
      ctx.fillRect(x + 2, 497, 60, 17);
      ctx.strokeRect(x + 2, 497, 60, 17);
      ctx.fillRect(x - 28 + offset, 515, 60, 16);
      ctx.strokeRect(x - 28 + offset, 515, 60, 16);
    }

    // Moss growing between stones
    ctx.fillStyle = LEVEL1_PALETTE.mossGreen;
    for (let x = 18; x < CANVAS_WIDTH; x += 96) {
      ctx.beginPath();
      ctx.ellipse(x, 497, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wooden workstation platforms (Left Kiln, Center Pyrometer, Right Kiln)
    this.drawPlatform(ctx, 165, 492, 200, 14);
    this.drawPlatform(ctx, 525, 468, 230, 14);
    this.drawPlatform(ctx, 915, 492, 200, 14);

    return offscreen;
  }

  private drawPlatform(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    ctx.fillStyle = LEVEL1_PALETTE.walnutBrown;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(196, 163, 90, 0.35)';
    ctx.fillRect(x, y, w, 2);
  }
}
