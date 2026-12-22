import { CANVAS_HEIGHT, CANVAS_WIDTH, PALETTE } from '@/config/constants';

/**
 * Renders and caches the twilight Japanese garden background:
 * - Upper-left moon & subtle reflections
 * - Layered mountain silhouettes with atmospheric mist
 * - Recognizable multi-tiered Japanese pagoda silhouette
 * - Bamboo fencing, stone pathways, and brick ceramic kiln
 */
export class GardenBackground {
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
    this.drawDynamicKilnEffects(ctx, elapsed, animate);
    this.drawDriftingMist(ctx, elapsed, animate);
  }

  private buildStaticCache(): HTMLCanvasElement {
    const offscreen = document.createElement('canvas');
    offscreen.width = CANVAS_WIDTH;
    offscreen.height = CANVAS_HEIGHT;
    const ctx = offscreen.getContext('2d');
    if (!ctx) {
      return offscreen;
    }

    // 1. Twilight sky gradient (moderately brighter for depth)
    const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    sky.addColorStop(0, '#081A15');
    sky.addColorStop(0.45, '#103126');
    sky.addColorStop(0.78, PALETTE.deepForest);
    sky.addColorStop(1, '#091B15');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 2. Subtle stars
    const stars = [
      [110, 65, 1.2], [295, 58, 1.1], [420, 92, 0.9], [560, 48, 1.3],
      [690, 82, 0.8], [840, 55, 1.1], [980, 95, 1.0], [1150, 72, 1.2],
      [155, 185, 0.8], [485, 145, 1.0], [740, 130, 0.8],
    ];
    ctx.fillStyle = 'rgba(245, 233, 211, 0.6)';
    for (const [sx, sy, sr] of stars) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Moon in upper-left sky (away from right-side title/emblem)
    const moonX = 185;
    const moonY = 112;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 14, moonX, moonY, 190);
    moonGlow.addColorStop(0, 'rgba(245, 233, 211, 0.28)');
    moonGlow.addColorStop(0.45, 'rgba(245, 233, 211, 0.09)');
    moonGlow.addColorStop(1, 'rgba(11, 31, 26, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 190, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(245, 233, 211, 0.9)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 26, 0, Math.PI * 2);
    ctx.fill();

    // 4. Layered mountain ranges
    ctx.fillStyle = '#0D261F';
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT);
    ctx.lineTo(0, 395);
    ctx.quadraticCurveTo(170, 295, 360, 380);
    ctx.quadraticCurveTo(540, 455, 745, 330);
    ctx.quadraticCurveTo(965, 240, 1180, 350);
    ctx.lineTo(CANVAS_WIDTH, 380);
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Recognizable Japanese pagoda on ridge
    this.drawDistantPagoda(ctx, 748, 332);

    // Mid mountain ridge
    ctx.fillStyle = '#0A1E18';
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT);
    ctx.lineTo(0, 475);
    ctx.quadraticCurveTo(220, 410, 450, 480);
    ctx.quadraticCurveTo(680, 535, 920, 440);
    ctx.quadraticCurveTo(1110, 385, CANVAS_WIDTH, 450);
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // 5. Bamboo fencing & brick ceramic kiln
    this.drawBambooFence(ctx);
    this.drawCeramicKiln(ctx, 560, 502);

    // 6. Garden ground & stone pathway
    const groundGrad = ctx.createLinearGradient(0, 535, 0, CANVAS_HEIGHT);
    groundGrad.addColorStop(0, '#0F2B22');
    groundGrad.addColorStop(1, '#071511');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, 535, CANVAS_WIDTH, CANVAS_HEIGHT - 535);

    // Stone pathway
    const stones = [
      [465, 608, 44, 15],
      [548, 626, 52, 17],
      [640, 646, 48, 15],
      [728, 668, 42, 13],
    ];
    for (const [x, y, rx, ry] of stones) {
      ctx.fillStyle = 'rgba(111, 78, 55, 0.34)';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(196, 163, 90, 0.15)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    return offscreen;
  }

  private drawDistantPagoda(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
  ): void {
    ctx.save();
    ctx.fillStyle = '#081713';
    for (let tier = 0; tier < 4; tier++) {
      const ty = y - tier * 15;
      const w = 44 - tier * 7;
      ctx.fillRect(x - w * 0.32, ty - 11, w * 0.64, 11);
      ctx.beginPath();
      ctx.moveTo(x - w * 0.7, ty - 9);
      ctx.quadraticCurveTo(x, ty - 14, x + w * 0.7, ty - 9);
      ctx.lineTo(x + w * 0.42, ty - 16);
      ctx.lineTo(x - w * 0.42, ty - 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillRect(x - 1.2, y - 74, 2.4, 16);
    ctx.restore();
  }

  private drawBambooFence(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (let x = 40; x < 640; x += 28) {
      ctx.strokeStyle = 'rgba(45, 106, 79, 0.38)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(x, 482);
      ctx.lineTo(x, 555);
      ctx.stroke();

      // Bamboo node joints
      ctx.strokeStyle = 'rgba(196, 163, 90, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 3, 505);
      ctx.lineTo(x + 3, 505);
      ctx.moveTo(x - 3, 535);
      ctx.lineTo(x + 3, 535);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(45, 106, 79, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(30, 505);
    ctx.lineTo(640, 505);
    ctx.moveTo(30, 535);
    ctx.lineTo(640, 535);
    ctx.stroke();
    ctx.restore();
  }

  private drawCeramicKiln(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
  ): void {
    ctx.save();
    // Kiln dome
    ctx.fillStyle = '#241B17';
    ctx.beginPath();
    ctx.arc(x, y + 25, 38, Math.PI, 0);
    ctx.lineTo(x + 38, y + 42);
    ctx.lineTo(x - 38, y + 42);
    ctx.closePath();
    ctx.fill();

    // Subtle brickwork lines
    ctx.strokeStyle = 'rgba(196, 163, 90, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 20);
    ctx.lineTo(x + 34, y + 20);
    ctx.moveTo(x - 37, y + 31);
    ctx.lineTo(x + 37, y + 31);
    ctx.stroke();

    // Chimney
    ctx.fillStyle = '#1D1613';
    ctx.fillRect(x + 12, y - 26, 13, 34);

    // Arched hearth opening
    ctx.fillStyle = PALETTE.kilnOrange;
    ctx.beginPath();
    ctx.arc(x - 4, y + 38, 10, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }

  private drawDynamicKilnEffects(
    ctx: CanvasRenderingContext2D,
    elapsed: number,
    animate: boolean,
  ): void {
    const pulse = animate ? 0.85 + Math.sin(elapsed * 2.6) * 0.15 : 0.9;
    const gx = 556;
    const gy = 538;
    const glow = ctx.createRadialGradient(gx, gy, 4, gx, gy, 80);
    glow.addColorStop(0, `rgba(231, 111, 50, ${0.4 * pulse})`);
    glow.addColorStop(0.5, `rgba(231, 111, 50, ${0.12 * pulse})`);
    glow.addColorStop(1, 'rgba(231, 111, 50, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(gx, gy, 80, 0, Math.PI * 2);
    ctx.fill();

    // Rising smoke wisps from chimney
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const t = animate ? ((elapsed * 0.35 + i * 0.33) % 1) : i * 0.33;
      const sx = 578 + Math.sin(t * 4 + i) * 7;
      const sy = 472 - t * 48;
      ctx.globalAlpha = (1 - t) * 0.18;
      ctx.fillStyle = '#D5CDC0';
      ctx.beginPath();
      ctx.arc(sx, sy, 5 + t * 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawDriftingMist(
    ctx: CanvasRenderingContext2D,
    elapsed: number,
    animate: boolean,
  ): void {
    const offset = animate ? Math.sin(elapsed * 0.25) * 35 : 0;
    const mistGrad = ctx.createLinearGradient(0, 385, 0, 505);
    mistGrad.addColorStop(0, 'rgba(245, 233, 211, 0)');
    mistGrad.addColorStop(0.5, 'rgba(245, 233, 211, 0.055)');
    mistGrad.addColorStop(1, 'rgba(245, 233, 211, 0)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(offset - 40, 385, CANVAS_WIDTH + 80, 120);
  }
}
