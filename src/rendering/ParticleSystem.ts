import { CANVAS_HEIGHT, CANVAS_WIDTH, PALETTE } from '@/config/constants';

type ParticleKind = 'petal' | 'ember' | 'firefly';

interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  alpha: number;
}

/**
 * Reusable object-pooled ambient particle system for cherry blossom petals,
 * kiln embers, and twilight fireflies.
 */
export class ParticleSystem {
  private readonly particles: Particle[] = [];

  constructor(petalCount = 16, emberCount = 10, fireflyCount = 8) {
    for (let i = 0; i < petalCount; i++) {
      this.particles.push(this.createParticle('petal'));
    }
    for (let i = 0; i < emberCount; i++) {
      this.particles.push(this.createParticle('ember'));
    }
    for (let i = 0; i < fireflyCount; i++) {
      this.particles.push(this.createParticle('firefly'));
    }
  }

  public update(dt: number, elapsed: number, animate: boolean): void {
    if (!animate) {
      return;
    }

    for (const p of this.particles) {
      if (p.kind === 'petal') {
        p.x += (p.vx + Math.sin(elapsed * 1.3 + p.phase) * 10) * dt;
        p.y += p.vy * dt;
        if (p.y > CANVAS_HEIGHT + 20) {
          p.y = -20;
          p.x = Math.random() * CANVAS_WIDTH;
        }
        if (p.x > CANVAS_WIDTH + 20) p.x = -20;
      } else if (p.kind === 'ember') {
        p.x += (p.vx + Math.sin(elapsed * 2.5 + p.phase) * 8) * dt;
        p.y += p.vy * dt;
        if (p.y < 360) {
          p.y = 535 + Math.random() * 15;
          p.x = 545 + (Math.random() - 0.5) * 35;
        }
      } else {
        p.x += Math.sin(elapsed * 0.8 + p.phase) * 14 * dt;
        p.y += Math.cos(elapsed * 0.6 + p.phase) * 10 * dt;
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, elapsed: number): void {
    ctx.save();
    for (const p of this.particles) {
      if (p.kind === 'petal') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(elapsed * 0.7 + p.phase);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = PALETTE.cherryBlossom;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'ember') {
        ctx.globalAlpha = p.alpha * (0.6 + Math.sin(elapsed * 5 + p.phase) * 0.4);
        ctx.fillStyle = PALETTE.kilnOrange;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const glowAlpha = p.alpha * (0.35 + Math.sin(elapsed * 2.2 + p.phase) * 0.35);
        ctx.globalAlpha = Math.max(0.05, glowAlpha);
        ctx.fillStyle = '#E8D98B';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private createParticle(kind: ParticleKind): Particle {
    if (kind === 'petal') {
      return {
        kind,
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        vx: 10 + Math.random() * 14,
        vy: 18 + Math.random() * 20,
        size: 3.5 + Math.random() * 3.5,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.4,
      };
    }
    if (kind === 'ember') {
      return {
        kind,
        x: 545 + (Math.random() - 0.5) * 35,
        y: 420 + Math.random() * 120,
        vx: (Math.random() - 0.5) * 10,
        vy: -(16 + Math.random() * 18),
        size: 1.5 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.5 + Math.random() * 0.4,
      };
    }
    return {
      kind,
      x: 80 + Math.random() * 580,
      y: 260 + Math.random() * 340,
      vx: 0,
      vy: 0,
      size: 2 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.75,
    };
  }
}
