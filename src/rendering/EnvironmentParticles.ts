import { CANVAS_HEIGHT, CANVAS_WIDTH, PALETTE } from '@/config/constants';

interface EnvParticle {
  kind: 'petal' | 'dust';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  alpha: number;
}

/**
 * Pooled ambient particles for Level 1 (cherry blossom petals and morning dust).
 */
export class EnvironmentParticles {
  private readonly particles: EnvParticle[] = [];

  constructor(petalCount = 14, dustCount = 16) {
    for (let i = 0; i < petalCount; i++) {
      this.particles.push({
        kind: 'petal',
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        vx: 8 + Math.random() * 12,
        vy: 14 + Math.random() * 16,
        size: 3 + Math.random() * 3,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.35,
      });
    }
    for (let i = 0; i < dustCount; i++) {
      this.particles.push({
        kind: 'dust',
        x: Math.random() * CANVAS_WIDTH,
        y: 120 + Math.random() * 480,
        vx: (Math.random() - 0.5) * 6,
        vy: -4 - Math.random() * 5,
        size: 1.5 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.25,
      });
    }
  }

  public update(dt: number, elapsed: number, animate: boolean): void {
    if (!animate) return;

    for (const p of this.particles) {
      if (p.kind === 'petal') {
        p.x += (p.vx + Math.sin(elapsed * 1.2 + p.phase) * 8) * dt;
        p.y += p.vy * dt;
        if (p.y > CANVAS_HEIGHT + 15) {
          p.y = -15;
          p.x = Math.random() * CANVAS_WIDTH;
        }
        if (p.x > CANVAS_WIDTH + 15) p.x = -15;
      } else {
        p.x += (p.vx + Math.sin(elapsed * 0.9 + p.phase) * 4) * dt;
        p.y += p.vy * dt;
        if (p.y < 100) {
          p.y = 580;
          p.x = Math.random() * CANVAS_WIDTH;
        }
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, elapsed: number): void {
    ctx.save();
    for (const p of this.particles) {
      if (p.kind === 'petal') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(elapsed * 0.6 + p.phase);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = PALETTE.cherryBlossom;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = '#F5E9D3';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
