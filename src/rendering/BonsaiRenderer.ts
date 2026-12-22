import { PALETTE } from '@/config/constants';

/**
 * Deterministic PRNG for repeatable organic bonsai generation.
 */
function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Renders a mature, carefully cultivated bonsai tree with:
 * - Detailed wooden display platform
 * - Engraved ceramic pot
 * - Exposed gnarled roots & moss
 * - Twisted, tapered trunk with bark texture, highlights, and shadows
 * - Primary, secondary, and tertiary branches
 * - Hundreds of cached small organic leaf silhouettes
 */
export class BonsaiRenderer {
  private staticCache: HTMLCanvasElement | null = null;
  private readonly cacheWidth = 640;
  private readonly cacheHeight = 640;

  public render(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    elapsed: number,
    animate: boolean,
  ): void {
    if (!this.staticCache) {
      this.staticCache = this.buildStaticCache();
    }

    const sway = animate ? Math.sin(elapsed * 0.9) * 1.1 : 0;
    ctx.save();
    ctx.translate(x + sway * 0.25, y);
    ctx.drawImage(this.staticCache, 0, 0);
    ctx.restore();
  }

  private buildStaticCache(): HTMLCanvasElement {
    const offscreen = document.createElement('canvas');
    offscreen.width = this.cacheWidth;
    offscreen.height = this.cacheHeight;
    const ctx = offscreen.getContext('2d');
    if (!ctx) {
      return offscreen;
    }

    const rng = createRng(202602);
    const baseX = 290;
    const baseY = 542;

    this.drawDisplayPlatform(ctx, baseX, baseY);
    this.drawCeramicPot(ctx, baseX, baseY);
    this.drawMossAndStones(ctx, baseX, baseY, rng);
    this.drawTrunkAndBranches(ctx, baseX, baseY, rng);
    this.drawOrganicCanopy(ctx, baseX, baseY, rng);

    return offscreen;
  }

  private drawDisplayPlatform(
    ctx: CanvasRenderingContext2D,
    baseX: number,
    baseY: number,
  ): void {
    // Platform shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(baseX, baseY + 64, 180, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Carved wooden feet
    ctx.fillStyle = '#241710';
    ctx.fillRect(baseX - 142, baseY + 52, 26, 12);
    ctx.fillRect(baseX + 116, baseY + 52, 26, 12);

    // Main wooden slab
    const woodGrad = ctx.createLinearGradient(
      baseX - 170,
      baseY + 38,
      baseX + 170,
      baseY + 56,
    );
    woodGrad.addColorStop(0, '#3B281C');
    woodGrad.addColorStop(0.5, '#4F3626');
    woodGrad.addColorStop(1, '#2D1E14');
    ctx.fillStyle = woodGrad;
    ctx.fillRect(baseX - 172, baseY + 38, 344, 16);

    // Top bevel & brass trim
    ctx.fillStyle = '#5E412E';
    ctx.fillRect(baseX - 178, baseY + 34, 356, 5);
    ctx.fillStyle = 'rgba(196, 163, 90, 0.35)';
    ctx.fillRect(baseX - 178, baseY + 34, 356, 1.5);
  }

  private drawCeramicPot(
    ctx: CanvasRenderingContext2D,
    baseX: number,
    baseY: number,
  ): void {
    const potGrad = ctx.createLinearGradient(
      baseX - 112,
      baseY,
      baseX + 112,
      baseY + 36,
    );
    potGrad.addColorStop(0, '#17332C');
    potGrad.addColorStop(0.45, '#275347');
    potGrad.addColorStop(1, '#112620');
    ctx.fillStyle = potGrad;
    ctx.beginPath();
    ctx.moveTo(baseX - 112, baseY);
    ctx.lineTo(baseX + 112, baseY);
    ctx.lineTo(baseX + 88, baseY + 36);
    ctx.lineTo(baseX - 88, baseY + 36);
    ctx.closePath();
    ctx.fill();

    // Engraved geometric wave motif
    ctx.strokeStyle = 'rgba(196, 163, 90, 0.38)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let x = baseX - 78; x <= baseX + 78; x += 26) {
      ctx.arc(x, baseY + 20, 9, Math.PI, 0);
    }
    ctx.stroke();

    // Pot rim & brass band
    ctx.fillStyle = '#2E5E51';
    ctx.fillRect(baseX - 118, baseY - 7, 236, 8);
    ctx.fillStyle = PALETTE.antiqueBrass;
    ctx.fillRect(baseX - 112, baseY + 2, 224, 1.8);
  }

  private drawMossAndStones(
    ctx: CanvasRenderingContext2D,
    baseX: number,
    baseY: number,
    rng: () => number,
  ): void {
    // Mossy mound
    ctx.fillStyle = '#244A34';
    ctx.beginPath();
    ctx.ellipse(baseX, baseY - 5, 102, 11, 0, Math.PI, 0);
    ctx.fill();

    for (let i = 0; i < 45; i++) {
      const mx = baseX + (rng() - 0.5) * 185;
      const my = baseY - 5 - rng() * 6;
      ctx.fillStyle = rng() > 0.4 ? PALETTE.mossGreen : PALETTE.emeraldGreen;
      ctx.beginPath();
      ctx.arc(mx, my, 2 + rng() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Decorative garden stones
    ctx.fillStyle = '#384742';
    ctx.beginPath();
    ctx.ellipse(baseX - 64, baseY - 7, 17, 7, -0.12, 0, Math.PI * 2);
    ctx.ellipse(baseX + 68, baseY - 6, 13, 6, 0.16, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawTrunkAndBranches(
    ctx: CanvasRenderingContext2D,
    baseX: number,
    baseY: number,
    rng: () => number,
  ): void {
    // Exposed gnarled roots
    const roots = [
      [baseX - 10, baseY - 8, baseX - 48, baseY - 2],
      [baseX + 12, baseY - 8, baseX + 52, baseY - 1],
      [baseX - 3, baseY - 7, baseX - 20, baseY + 1],
      [baseX + 4, baseY - 7, baseX + 24, baseY + 1],
    ];
    ctx.strokeStyle = '#3F2A1D';
    ctx.lineCap = 'round';
    ctx.lineWidth = 7;
    for (const [x1, y1, x2, y2] of roots) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 5, x2, y2);
      ctx.stroke();
    }

    // Tapered twisted main trunk
    ctx.strokeStyle = '#4B3323';
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY - 5);
    ctx.bezierCurveTo(
      baseX - 32,
      baseY - 68,
      baseX + 56,
      baseY - 128,
      baseX + 22,
      baseY - 196,
    );
    ctx.stroke();

    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(baseX + 22, baseY - 196);
    ctx.bezierCurveTo(
      baseX - 10,
      baseY - 248,
      baseX - 66,
      baseY - 278,
      baseX - 38,
      baseY - 338,
    );
    ctx.stroke();

    // Bark shadow & warm rim highlight
    ctx.strokeStyle = 'rgba(15, 10, 8, 0.35)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(baseX + 10, baseY - 10);
    ctx.bezierCurveTo(
      baseX - 18,
      baseY - 70,
      baseX + 64,
      baseY - 128,
      baseX + 28,
      baseY - 194,
    );
    ctx.stroke();

    ctx.strokeStyle = 'rgba(196, 163, 90, 0.2)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 14; i++) {
      const t = i / 14;
      const bx = baseX - 8 + Math.sin(t * 4) * 18 + (rng() - 0.5) * 6;
      const by = baseY - 20 - t * 170;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + (rng() - 0.5) * 5, by - 10);
      ctx.stroke();
    }

    // Secondary & tertiary branches
    const branches: Array<[number, number, number, number, number, number, number]> = [
      [baseX + 24, baseY - 172, baseX + 95, baseY - 195, baseX + 156, baseY - 232, 11],
      [baseX + 95, baseY - 205, baseX + 125, baseY - 230, baseX + 142, baseY - 252, 5],
      [baseX - 18, baseY - 254, baseX - 96, baseY - 270, baseX - 150, baseY - 296, 9],
      [baseX - 92, baseY - 274, baseX - 118, baseY - 298, baseX - 132, baseY - 318, 4.5],
      [baseX + 8, baseY - 235, baseX + 62, baseY - 276, baseX + 96, baseY - 318, 7],
      [baseX - 38, baseY - 332, baseX - 6, baseY - 355, baseX + 26, baseY - 365, 5.5],
    ];

    ctx.strokeStyle = '#473021';
    for (const [x1, y1, cx, cy, x2, y2, w] of branches) {
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.stroke();
    }
  }

  private drawOrganicCanopy(
    ctx: CanvasRenderingContext2D,
    baseX: number,
    baseY: number,
    rng: () => number,
  ): void {
    const pads = [
      { cx: baseX - 36, cy: baseY - 356, rx: 95, ry: 34, count: 140 },
      { cx: baseX + 155, cy: baseY - 244, rx: 78, ry: 28, count: 110 },
      { cx: baseX - 148, cy: baseY - 306, rx: 72, ry: 26, count: 100 },
      { cx: baseX + 96, cy: baseY - 324, rx: 64, ry: 24, count: 90 },
      { cx: baseX + 22, cy: baseY - 285, rx: 56, ry: 22, count: 75 },
    ];

    const leafShades = [
      '#0F2D22',
      PALETTE.deepForest,
      PALETTE.emeraldGreen,
      PALETTE.mossGreen,
    ];

    for (const pad of pads) {
      for (let i = 0; i < pad.count; i++) {
        const angle = rng() * Math.PI * 2;
        const dist = Math.sqrt(rng());
        const lx = pad.cx + Math.cos(angle) * pad.rx * dist;
        const ly = pad.cy + Math.sin(angle) * pad.ry * dist;
        const size = 4 + rng() * 5.5;
        const rot = (rng() - 0.5) * 1.4;

        // Top-lit shading: upper leaves tend lighter
        const heightFactor = (pad.cy - ly) / pad.ry;
        let shadeIdx = Math.floor(rng() * 3);
        if (heightFactor > 0.25 && rng() > 0.35) {
          shadeIdx = 3;
        } else if (heightFactor < -0.25 && rng() > 0.4) {
          shadeIdx = 0;
        }

        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(rot);
        ctx.fillStyle = leafShades[shadeIdx];
        ctx.beginPath();
        ctx.moveTo(-size, 0);
        ctx.quadraticCurveTo(0, -size * 0.65, size, 0);
        ctx.quadraticCurveTo(0, size * 0.65, -size, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  }
}
