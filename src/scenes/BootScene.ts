import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  GAME_PHASE,
  GAME_TITLE,
  GAME_VERSION,
  PALETTE,
} from '@/config/constants';
import { BaseScene } from './BaseScene';

interface BlossomPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  alpha: number;
}

/**
 * Phase 1 Boot Scene showcasing the Japanese miniature garden aesthetic,
 * procedural bonsai silhouette, antique brass accents, and engine status.
 */
export class BootScene extends BaseScene {
  public readonly id = 'BootScene' as const;

  private elapsed = 0;
  private petals: BlossomPetal[] = [];
  private readonly isReducedMotion: () => boolean;
  private readonly onComplete: () => void;
  private transitioning = false;
  private fadeOutElapsed = 0;
  private readonly bootDuration = 2.0;
  private readonly fadeOutDuration = 0.4;

  constructor(isReducedMotion: () => boolean, onComplete: () => void) {
    super();
    this.isReducedMotion = isReducedMotion;
    this.onComplete = onComplete;
  }

  public override enter(): void {
    this.elapsed = 0;
    this.transitioning = false;
    this.fadeOutElapsed = 0;
    this.petals = this.createPetals(14);
  }

  public triggerSkip(): void {
    if (this.transitioning || this.elapsed < 0.25) {
      return;
    }
    this.transitioning = true;
    this.fadeOutElapsed = 0;
  }

  public override update(dt: number): void {
    this.elapsed += dt;

    if (!this.transitioning && this.elapsed >= this.bootDuration) {
      this.transitioning = true;
      this.fadeOutElapsed = 0;
    }

    if (this.transitioning) {
      const duration = this.isReducedMotion() ? 0.05 : this.fadeOutDuration;
      this.fadeOutElapsed += dt;
      if (this.fadeOutElapsed >= duration) {
        this.onComplete();
        return;
      }
    }

    if (this.isReducedMotion()) {
      return;
    }

    for (const petal of this.petals) {
      petal.x += petal.vx * dt + Math.sin(this.elapsed * 1.4 + petal.y * 0.01) * 8 * dt;
      petal.y += petal.vy * dt;
      petal.rotation += petal.rotationSpeed * dt;

      if (petal.y > CANVAS_HEIGHT + 20) {
        petal.y = -20;
        petal.x = Math.random() * CANVAS_WIDTH;
      }
      if (petal.x > CANVAS_WIDTH + 20) {
        petal.x = -20;
      } else if (petal.x < -20) {
        petal.x = CANVAS_WIDTH + 20;
      }
    }
  }

  public override render(ctx: CanvasRenderingContext2D): void {
    const reduced = this.isReducedMotion();
    const fadeIn = reduced ? 1 : Math.min(1, this.elapsed / 0.8);
    const fadeOut = this.transitioning
      ? Math.max(0, 1 - this.fadeOutElapsed / (reduced ? 0.05 : this.fadeOutDuration))
      : 1;
    const fadeProgress = fadeIn * fadeOut;

    this.drawBackground(ctx);
    this.drawMountains(ctx);
    this.drawBonsaiSilhouette(ctx, fadeProgress);
    this.drawBrassFrame(ctx, fadeProgress);
    this.drawPetals(ctx, fadeProgress);
    this.drawKilnEmblem(ctx, fadeProgress, reduced);
    this.drawTypography(ctx, fadeProgress);
  }

  private createPetals(count: number): BlossomPetal[] {
    const petals: BlossomPetal[] = [];
    for (let i = 0; i < count; i++) {
      petals.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        vx: 8 + Math.random() * 14,
        vy: 18 + Math.random() * 22,
        size: 4 + Math.random() * 4,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 1.5,
        alpha: 0.35 + Math.random() * 0.4,
      });
    }
    return petals;
  }

  private drawBackground(ctx: CanvasRenderingContext2D): void {
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    grad.addColorStop(0, PALETTE.midnightJade);
    grad.addColorStop(0.55, PALETTE.deepForest);
    grad.addColorStop(1, '#081713');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle warm radial glow behind the center
    const glow = ctx.createRadialGradient(
      CANVAS_WIDTH * 0.5,
      CANVAS_HEIGHT * 0.44,
      30,
      CANVAS_WIDTH * 0.5,
      CANVAS_HEIGHT * 0.44,
      460,
    );
    glow.addColorStop(0, 'rgba(45, 106, 79, 0.22)');
    glow.addColorStop(1, 'rgba(11, 31, 26, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  private drawMountains(ctx: CanvasRenderingContext2D): void {
    // Distant ridge
    ctx.fillStyle = 'rgba(11, 31, 26, 0.65)';
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT);
    ctx.lineTo(0, 520);
    ctx.quadraticCurveTo(190, 430, 380, 495);
    ctx.quadraticCurveTo(580, 550, 790, 455);
    ctx.quadraticCurveTo(1020, 375, CANVAS_WIDTH, 470);
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Closer ridge
    ctx.fillStyle = 'rgba(8, 22, 18, 0.85)';
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT);
    ctx.lineTo(0, 590);
    ctx.quadraticCurveTo(260, 535, 520, 595);
    ctx.quadraticCurveTo(840, 650, 1100, 560);
    ctx.quadraticCurveTo(1200, 530, CANVAS_WIDTH, 555);
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.closePath();
    ctx.fill();
  }

  private drawBonsaiSilhouette(ctx: CanvasRenderingContext2D, alpha: number): void {
    ctx.save();
    ctx.globalAlpha = alpha * 0.9;

    const baseX = 240;
    const baseY = 590;

    // Ceramic pot
    ctx.fillStyle = '#071410';
    ctx.beginPath();
    ctx.moveTo(baseX - 78, baseY);
    ctx.lineTo(baseX + 78, baseY);
    ctx.lineTo(baseX + 62, baseY + 34);
    ctx.lineTo(baseX - 62, baseY + 34);
    ctx.closePath();
    ctx.fill();

    // Pot rim
    ctx.fillStyle = 'rgba(196, 163, 90, 0.25)';
    ctx.fillRect(baseX - 82, baseY - 4, 164, 4);

    // Trunk
    ctx.strokeStyle = '#071410';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.bezierCurveTo(baseX - 18, baseY - 60, baseX + 42, baseY - 110, baseX + 16, baseY - 175);
    ctx.bezierCurveTo(baseX - 8, baseY - 220, baseX - 55, baseY - 245, baseX - 30, baseY - 295);
    ctx.stroke();

    // Secondary branches
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(baseX + 14, baseY - 155);
    ctx.quadraticCurveTo(baseX + 75, baseY - 175, baseX + 115, baseY - 205);
    ctx.stroke();

    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(baseX - 18, baseY - 230);
    ctx.quadraticCurveTo(baseX - 85, baseY - 245, baseX - 120, baseY - 260);
    ctx.stroke();

    // Foliage pads
    const pads = [
      { x: baseX - 30, y: baseY - 310, rx: 88, ry: 26 },
      { x: baseX + 118, y: baseY - 215, rx: 72, ry: 22 },
      { x: baseX - 122, y: baseY - 268, rx: 64, ry: 20 },
      { x: baseX + 42, y: baseY - 270, rx: 58, ry: 18 },
    ];

    ctx.fillStyle = '#091914';
    for (const pad of pads) {
      ctx.beginPath();
      ctx.ellipse(pad.x, pad.y, pad.rx, pad.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawBrassFrame(ctx: CanvasRenderingContext2D, alpha: number): void {
    ctx.save();
    ctx.globalAlpha = alpha * 0.65;
    ctx.strokeStyle = PALETTE.antiqueBrass;
    ctx.lineWidth = 1.5;

    const margin = 28;
    ctx.strokeRect(margin, margin, CANVAS_WIDTH - margin * 2, CANVAS_HEIGHT - margin * 2);

    // Corner brackets
    const cornerSize = 18;
    const corners = [
      [margin, margin, 1, 1],
      [CANVAS_WIDTH - margin, margin, -1, 1],
      [margin, CANVAS_HEIGHT - margin, 1, -1],
      [CANVAS_WIDTH - margin, CANVAS_HEIGHT - margin, -1, -1],
    ];

    ctx.lineWidth = 2.5;
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * cornerSize);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * cornerSize, cy);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawPetals(ctx: CanvasRenderingContext2D, alpha: number): void {
    ctx.save();
    for (const petal of this.petals) {
      ctx.save();
      ctx.translate(petal.x, petal.y);
      ctx.rotate(petal.rotation);
      ctx.globalAlpha = petal.alpha * alpha;
      ctx.fillStyle = PALETTE.cherryBlossom;
      ctx.beginPath();
      ctx.ellipse(0, 0, petal.size, petal.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawKilnEmblem(
    ctx: CanvasRenderingContext2D,
    alpha: number,
    reduced: boolean,
  ): void {
    const cx = CANVAS_WIDTH * 0.5;
    const cy = 205;
    const pulse = reduced ? 0.85 : 0.75 + Math.sin(this.elapsed * 2.2) * 0.25;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Outer kiln glow
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 54);
    glow.addColorStop(0, `rgba(231, 111, 50, ${0.45 * pulse})`);
    glow.addColorStop(0.55, `rgba(196, 163, 90, ${0.15 * pulse})`);
    glow.addColorStop(1, 'rgba(11, 31, 26, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 54, 0, Math.PI * 2);
    ctx.fill();

    // Brass ring
    ctx.strokeStyle = PALETTE.antiqueBrass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.stroke();

    // Inner flame / pyrometer diamond
    ctx.fillStyle = PALETTE.kilnOrange;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 13);
    ctx.lineTo(cx + 10, cy);
    ctx.lineTo(cx, cy + 13);
    ctx.lineTo(cx - 10, cy);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  private drawTypography(ctx: CanvasRenderingContext2D, alpha: number): void {
    const cx = CANVAS_WIDTH * 0.5;
    const riseOffset = this.isReducedMotion() ? 0 : (1 - alpha) * 14;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';

    // Title
    ctx.fillStyle = PALETTE.warmIvory;
    ctx.font = '600 54px Georgia, "Times New Roman", serif';
    ctx.fillText(GAME_TITLE.toUpperCase(), cx, 305 + riseOffset);

    // Brass divider
    ctx.strokeStyle = PALETTE.antiqueBrass;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 140, 330 + riseOffset);
    ctx.lineTo(cx + 140, 330 + riseOffset);
    ctx.stroke();

    // Subtitle
    ctx.fillStyle = 'rgba(245, 233, 211, 0.85)';
    ctx.font = 'italic 22px Georgia, "Times New Roman", serif';
    ctx.fillText('Master the heat. Shape the canopy.', cx, 372 + riseOffset);
    ctx.fillText('Preserve the core.', cx, 404 + riseOffset);

    // Engine status indicator
    ctx.fillStyle = PALETTE.mossGreen;
    ctx.beginPath();
    ctx.arc(cx - 72, 476 + riseOffset, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.antiqueBrass;
    ctx.font = '500 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('Engine Initialized', cx + 6, 481 + riseOffset);

    // Version footer
    ctx.fillStyle = 'rgba(245, 233, 211, 0.55)';
    ctx.font = '400 13px "Consolas", monospace';
    ctx.fillText(`v${GAME_VERSION} • ${GAME_PHASE}`, cx, CANVAS_HEIGHT - 52);

    ctx.restore();
  }
}
