import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { BonsaiDefinition } from '@/environment/EnvironmentTypes';

/**
 * Renders the two distinct Level 1 bonsai trees:
 * - Left: The Morning Pine (twisted trunk, horizontal emerald pads, dark ceramic pot)
 * - Right: The Crimson Maple (slender curved trunk, red-tipped maple foliage, terracotta pot)
 */
export class TerraceBonsaiRenderer {
  private readonly cache = new Map<string, HTMLCanvasElement>();

  public render(
    ctx: CanvasRenderingContext2D,
    bonsai: BonsaiDefinition,
    elapsed: number,
    animate: boolean,
  ): void {
    let cached = this.cache.get(bonsai.id);
    if (!cached) {
      cached = this.buildTreeCache(bonsai);
      this.cache.set(bonsai.id, cached);
    }

    const sway = animate ? Math.sin(elapsed * 1.1 + bonsai.position.x) * 1.2 : 0;
    ctx.save();
    ctx.drawImage(
      cached,
      bonsai.visualBounds.x + sway * 0.3,
      bonsai.visualBounds.y,
    );
    ctx.restore();
  }

  private buildTreeCache(bonsai: BonsaiDefinition): HTMLCanvasElement {
    const { width, height } = bonsai.visualBounds;
    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return offscreen;

    const cx = width * 0.5;
    const potY = height - 24;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(cx, potY + 20, 56, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pot
    ctx.fillStyle =
      bonsai.species === 'pine'
        ? LEVEL1_PALETTE.deepJade
        : LEVEL1_PALETTE.ceramicTerracotta;
    ctx.beginPath();
    ctx.moveTo(cx - 42, potY);
    ctx.lineTo(cx + 42, potY);
    ctx.lineTo(cx + 34, potY + 18);
    ctx.lineTo(cx - 34, potY + 18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = LEVEL1_PALETTE.antiqueBrass;
    ctx.fillRect(cx - 44, potY - 2, 88, 2.5);

    if (bonsai.species === 'pine') {
      // Twisted pine trunk & horizontal branches
      ctx.strokeStyle = LEVEL1_PALETTE.walnutBrown;
      ctx.lineCap = 'round';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(cx, potY);
      ctx.bezierCurveTo(cx - 18, potY - 28, cx + 22, potY - 56, cx - 6, potY - 88);
      ctx.stroke();

      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx + 4, potY - 54);
      ctx.lineTo(cx + 46, potY - 68);
      ctx.moveTo(cx - 4, potY - 72);
      ctx.lineTo(cx - 46, potY - 82);
      ctx.stroke();

      const pads = [
        { x: cx - 6, y: potY - 98, rx: 48, ry: 15, c: LEVEL1_PALETTE.forestGreen },
        { x: cx + 44, y: potY - 72, rx: 34, ry: 12, c: LEVEL1_PALETTE.leafGreen },
        { x: cx - 44, y: potY - 84, rx: 32, ry: 11, c: LEVEL1_PALETTE.mossGreen },
      ];
      for (const p of pads) {
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Slender curved maple trunk & crimson-tipped canopy
      ctx.strokeStyle = '#5C4030';
      ctx.lineCap = 'round';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(cx, potY);
      ctx.bezierCurveTo(cx + 16, potY - 30, cx - 18, potY - 62, cx + 8, potY - 92);
      ctx.stroke();

      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cx - 2, potY - 58);
      ctx.lineTo(cx - 42, potY - 76);
      ctx.moveTo(cx + 4, potY - 72);
      ctx.lineTo(cx + 44, potY - 86);
      ctx.stroke();

      const clusters = [
        { x: cx + 8, y: potY - 98, rx: 42, ry: 16, c: LEVEL1_PALETTE.leafGreen },
        { x: cx - 40, y: potY - 80, rx: 30, ry: 13, c: '#9E3E33' },
        { x: cx + 42, y: potY - 88, rx: 28, ry: 12, c: LEVEL1_PALETTE.ceramicTerracotta },
      ];
      for (const cl of clusters) {
        ctx.fillStyle = cl.c;
        ctx.beginPath();
        ctx.ellipse(cl.x, cl.y, cl.rx, cl.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    return offscreen;
  }
}
