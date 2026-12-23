import {
  CANVAS_HEIGHT as LOGICAL_HEIGHT,
  CANVAS_WIDTH as LOGICAL_WIDTH,
} from '../config/constants';

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  size: number;
}

interface FallingLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class EntangledGardenRenderer {
  private staticCache: HTMLCanvasElement | null = null;
  private readonly fireflies: Firefly[] = [];
  private readonly leaves: FallingLeaf[] = [];
  private readonly stars: Array<{ x: number; y: number; r: number; phase: number }> = [];

  public constructor() {
    const rand = mulberry32(10102026);
    for (let i = 0; i < 65; i++) {
      this.stars.push({
        x: rand() * LOGICAL_WIDTH,
        y: rand() * 250,
        r: 0.7 + rand() * 1.4,
        phase: rand() * Math.PI * 2,
      });
    }
    for (let i = 0; i < 22; i++) {
      this.fireflies.push({
        x: 60 + rand() * (LOGICAL_WIDTH - 120),
        y: 160 + rand() * 440,
        vx: (rand() - 0.5) * 14,
        vy: (rand() - 0.5) * 10,
        phase: rand() * Math.PI * 2,
        size: 1.5 + rand() * 1.8,
      });
    }
    for (let i = 0; i < 12; i++) {
      this.leaves.push({
        x: rand() * LOGICAL_WIDTH,
        y: rand() * LOGICAL_HEIGHT,
        vx: -10 - rand() * 14,
        vy: 14 + rand() * 16,
        rot: rand() * Math.PI * 2,
        vrot: (rand() - 0.5) * 1.8,
        size: 3 + rand() * 2.5,
      });
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    elapsed: number,
    animate: boolean,
  ): void {
    this.ensureStaticCache();
    if (this.staticCache) {
      ctx.drawImage(this.staticCache, 0, 0);
    } else {
      this.drawStaticScene(ctx);
    }

    this.drawStars(ctx, elapsed, animate);
    if (animate) {
      this.drawCloudsAndMist(ctx, elapsed);
      this.drawHangingLanterns(ctx, elapsed);
      this.drawParticles(ctx, elapsed);
    } else {
      this.drawHangingLanterns(ctx, 0);
    }
  }

  private ensureStaticCache(): void {
    if (this.staticCache || typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = LOGICAL_WIDTH;
    canvas.height = LOGICAL_HEIGHT;
    const cctx = canvas.getContext('2d');
    if (!cctx) return;
    this.drawStaticScene(cctx);
    this.staticCache = canvas;
  }

  private drawStaticScene(ctx: CanvasRenderingContext2D): void {
    const rand = mulberry32(424242);

    // 1. Deep navy-to-emerald night sky
    const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    sky.addColorStop(0, '#07101f');
    sky.addColorStop(0.42, '#0c2429');
    sky.addColorStop(0.78, '#102e27');
    sky.addColorStop(1, '#091a16');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // 2. Luminous full moon + halo (upper-left sky)
    const mx = 220;
    const my = 112;
    const halo = ctx.createRadialGradient(mx, my, 24, mx, my, 155);
    halo.addColorStop(0, 'rgba(240, 248, 225, 0.42)');
    halo.addColorStop(0.45, 'rgba(140, 210, 185, 0.16)');
    halo.addColorStop(1, 'rgba(10, 30, 34, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, 155, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f2f7e2';
    ctx.beginPath();
    ctx.arc(mx, my, 36, 0, Math.PI * 2);
    ctx.fill();

    // 3. Layered Japanese mountain silhouettes with contrasting midnight blue & emerald
    this.drawMountainLayer(ctx, 290, 56, '#112a38', 'rgba(175, 225, 205, 0.28)', 11);
    this.drawMountainLayer(ctx, 335, 44, '#12362a', 'rgba(155, 215, 185, 0.22)', 27);
    this.drawMountainLayer(ctx, 385, 36, '#0e2c21', 'rgba(130, 195, 165, 0.16)', 49);

    // 4. Distant Japanese pagoda with curved roofs & warm windows
    this.drawPagoda(ctx, 640, 245);

    // 5. Dense bamboo forest silhouettes on flanks
    this.drawBambooForest(ctx, 0, 160, rand);
    this.drawBambooForest(ctx, LOGICAL_WIDTH - 160, LOGICAL_WIDTH, rand);

    // 6. Terrace stone paving, moss, cracks, and bamboo railings
    this.drawTerrace(ctx, rand);

    // 7. Traditional Japanese stone lanterns
    this.drawStoneLantern(ctx, 162, 570);
    this.drawStoneLantern(ctx, 1118, 570);

    // 8. Four handcrafted Level 2 bonsai trees (~20% larger, distinct silhouettes)
    this.drawBonsaiTree(ctx, 88, 256, 1.12, 101);
    this.drawBonsaiTree(ctx, 1192, 256, 1.12, 202);
    this.drawBonsaiTree(ctx, 88, 508, 1.15, 303);
    this.drawBonsaiTree(ctx, 1192, 508, 1.15, 404);

    // 9. Subtle ground shadows beneath kilns & central pyrometer
    const shadows = [
      [230, 286, 80, 14],
      [1050, 286, 80, 14],
      [230, 510, 80, 14],
      [1050, 510, 80, 14],
      [640, 406, 95, 16],
    ];
    ctx.fillStyle = 'rgba(4, 10, 12, 0.36)';
    for (const [sx, sy, rx, ry] of shadows) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawMountainLayer(
    ctx: CanvasRenderingContext2D,
    baseY: number,
    amp: number,
    fill: string,
    rim: string,
    seed: number,
  ): void {
    const rand = mulberry32(seed);
    ctx.beginPath();
    ctx.moveTo(0, LOGICAL_HEIGHT);
    const pts: Array<[number, number]> = [];
    for (let x = 0; x <= LOGICAL_WIDTH; x += 64) {
      const y =
        baseY -
        Math.sin(x * 0.0045 + seed) * amp -
        Math.cos(x * 0.011 + seed * 0.5) * (amp * 0.45) -
        rand() * 10;
      pts.push([x, y]);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();

    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  private drawPagoda(ctx: CanvasRenderingContext2D, cx: number, baseY: number): void {
    ctx.save();
    for (let tier = 0; tier < 3; tier++) {
      const w = 54 - tier * 10;
      const y = baseY - tier * 24;
      ctx.fillStyle = '#0a191b';
      ctx.fillRect(cx - w * 0.34, y - 16, w * 0.68, 16);

      // Warm illuminated window
      ctx.fillStyle = 'rgba(255, 190, 95, 0.75)';
      ctx.fillRect(cx - 4, y - 12, 8, 7);

      // Curved eaves
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.65, y - 14);
      ctx.quadraticCurveTo(cx, y - 24, cx + w * 0.65, y - 14);
      ctx.lineTo(cx + w * 0.48, y - 10);
      ctx.lineTo(cx - w * 0.48, y - 10);
      ctx.closePath();
      ctx.fillStyle = '#0f2426';
      ctx.fill();
    }
    // Spire
    ctx.strokeStyle = '#1b3a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 68);
    ctx.lineTo(cx, baseY - 88);
    ctx.stroke();
    ctx.restore();
  }

  private drawBambooForest(
    ctx: CanvasRenderingContext2D,
    xStart: number,
    xEnd: number,
    rand: () => number,
  ): void {
    for (let i = 0; i < 14; i++) {
      const x = xStart + rand() * (xEnd - xStart);
      const topY = 90 + rand() * 140;
      const w = 3 + rand() * 3.5;
      ctx.strokeStyle = 'rgba(14, 42, 32, 0.72)';
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x, LOGICAL_HEIGHT);
      ctx.lineTo(x + (rand() - 0.5) * 14, topY);
      ctx.stroke();
    }
  }

  private drawTerrace(ctx: CanvasRenderingContext2D, rand: () => number): void {
    const terraceTop = 580;
    const grad = ctx.createLinearGradient(0, terraceTop, 0, LOGICAL_HEIGHT);
    grad.addColorStop(0, '#132620');
    grad.addColorStop(1, '#0b1713');
    ctx.fillStyle = grad;
    ctx.fillRect(0, terraceTop, LOGICAL_WIDTH, LOGICAL_HEIGHT - terraceTop);

    // Stone bricks
    ctx.strokeStyle = 'rgba(95, 130, 112, 0.18)';
    ctx.lineWidth = 1;
    for (let row = 0; row < 5; row++) {
      const y = terraceTop + row * 28;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_WIDTH, y);
      ctx.stroke();
      const offset = (row % 2) * 32;
      for (let x = offset; x < LOGICAL_WIDTH; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 28);
        ctx.stroke();
        if (rand() > 0.68) {
          ctx.fillStyle = 'rgba(54, 110, 72, 0.25)';
          ctx.fillRect(x + 4, y + 2, 16, 4);
        }
      }
    }

    // Bamboo railing along terrace edge
    ctx.strokeStyle = '#2d4a39';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, terraceTop);
    ctx.lineTo(LOGICAL_WIDTH, terraceTop);
    ctx.stroke();
  }

  private drawStoneLantern(ctx: CanvasRenderingContext2D, cx: number, baseY: number): void {
    const glow = ctx.createRadialGradient(cx, baseY - 34, 4, cx, baseY - 34, 48);
    glow.addColorStop(0, 'rgba(255, 195, 95, 0.35)');
    glow.addColorStop(1, 'rgba(255, 195, 95, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, baseY - 34, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#33463f';
    ctx.fillRect(cx - 10, baseY - 8, 20, 8);
    ctx.fillRect(cx - 5, baseY - 26, 10, 18);
    ctx.fillStyle = '#ffcf70';
    ctx.fillRect(cx - 6, baseY - 38, 12, 12);
    ctx.beginPath();
    ctx.moveTo(cx - 15, baseY - 38);
    ctx.lineTo(cx, baseY - 50);
    ctx.lineTo(cx + 15, baseY - 38);
    ctx.closePath();
    ctx.fillStyle = '#3c524a';
    ctx.fill();
  }

  private drawBonsaiTree(
    ctx: CanvasRenderingContext2D,
    cx: number,
    baseY: number,
    scale: number,
    seed: number,
  ): void {
    const rand = mulberry32(seed);
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(scale, scale);

    // Moss-covered stone platform
    ctx.fillStyle = '#253831';
    ctx.fillRect(-38, 12, 76, 10);
    ctx.fillStyle = '#2e593d';
    ctx.fillRect(-34, 10, 68, 4);

    // Decorative ceramic pot with gold pattern
    ctx.fillStyle = '#1d2d35';
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(26, 0);
    ctx.lineTo(20, 13);
    ctx.lineTo(-20, 13);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c89d46';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-14, 4, 28, 5);

    // Twisted trunk + exposed roots
    ctx.strokeStyle = '#3d2b22';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-12, -18, 16, -34, -4, -56);
    ctx.stroke();

    // Layered organic foliage clusters
    const pads = [
      { x: -18, y: -44, r: 16 },
      { x: 14, y: -52, r: 18 },
      { x: -2, y: -68, r: 22 },
      { x: 20, y: -36, r: 13 },
    ];
    for (const p of pads) {
      for (let i = 0; i < 18; i++) {
        const lx = p.x + (rand() - 0.5) * p.r * 1.6;
        const ly = p.y + (rand() - 0.5) * p.r * 1.1;
        ctx.fillStyle = rand() > 0.4 ? '#1e5237' : '#2a6b48';
        ctx.beginPath();
        ctx.arc(lx, ly, 3 + rand() * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawStars(
    ctx: CanvasRenderingContext2D,
    elapsed: number,
    animate: boolean,
  ): void {
    for (const s of this.stars) {
      const alpha = animate
        ? 0.35 + 0.45 * Math.sin(elapsed * 1.6 + s.phase)
        : 0.55;
      ctx.fillStyle = `rgba(225, 240, 235, ${Math.max(0.15, alpha).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawCloudsAndMist(ctx: CanvasRenderingContext2D, elapsed: number): void {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const x = ((elapsed * (6 + i * 2) + i * 420) % (LOGICAL_WIDTH + 260)) - 130;
      const y = 78 + i * 46;
      ctx.fillStyle = 'rgba(140, 190, 185, 0.06)';
      ctx.beginPath();
      ctx.ellipse(x, y, 110, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Ground-level mist
    const mistX = Math.sin(elapsed * 0.25) * 40;
    const mist = ctx.createLinearGradient(0, 540, 0, 620);
    mist.addColorStop(0, 'rgba(140, 210, 185, 0)');
    mist.addColorStop(0.5, 'rgba(140, 210, 185, 0.07)');
    mist.addColorStop(1, 'rgba(140, 210, 185, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(mistX - 40, 540, LOGICAL_WIDTH + 80, 80);
    ctx.restore();
  }

  private drawHangingLanterns(ctx: CanvasRenderingContext2D, elapsed: number): void {
    const anchors = [300, 980];
    for (let i = 0; i < anchors.length; i++) {
      const sway = Math.sin(elapsed * 1.3 + i * 1.7) * 3;
      const lx = anchors[i] + sway;
      const ly = 54;
      ctx.strokeStyle = '#3a4f46';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(anchors[i], 0);
      ctx.lineTo(lx, ly - 10);
      ctx.stroke();

      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36);
      glow.addColorStop(0, 'rgba(255, 190, 90, 0.4)');
      glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 36, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f5b95b';
      ctx.fillRect(lx - 6, ly - 8, 12, 16);
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D, elapsed: number): void {
    for (const f of this.fireflies) {
      const x = (f.x + Math.sin(elapsed * 0.7 + f.phase) * 18 + LOGICAL_WIDTH) % LOGICAL_WIDTH;
      const y = f.y + Math.cos(elapsed * 0.9 + f.phase) * 12;
      const alpha = 0.35 + 0.55 * Math.abs(Math.sin(elapsed * 1.8 + f.phase));
      ctx.fillStyle = `rgba(255, 215, 110, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, f.size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const l of this.leaves) {
      const x = ((l.x + elapsed * l.vx) % LOGICAL_WIDTH + LOGICAL_WIDTH) % LOGICAL_WIDTH;
      const y = (l.y + elapsed * l.vy) % LOGICAL_HEIGHT;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(l.rot + elapsed * l.vrot);
      ctx.fillStyle = 'rgba(72, 145, 96, 0.55)';
      ctx.beginPath();
      ctx.ellipse(0, 0, l.size, l.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
