import { CANVAS_HEIGHT, CANVAS_WIDTH } from '@/config/constants';
import { LEVEL1_PALETTE } from '@/config/level1Config';
import type { InteractableObject } from '@/interaction/InteractionTypes';

/**
 * Renders hover and selection highlights plus compact screen-clamped tooltips.
 */
export class InteractionHighlightRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    hovered: InteractableObject | null,
    selected: InteractableObject | null,
  ): void {
    if (selected) {
      this.drawHighlight(ctx, selected, true);
    }

    if (hovered && hovered.id !== selected?.id) {
      this.drawHighlight(ctx, hovered, false);
    }

    if (hovered) {
      this.drawTooltip(ctx, hovered);
    }
  }

  private drawHighlight(
    ctx: CanvasRenderingContext2D,
    obj: InteractableObject,
    isSelected: boolean,
  ): void {
    const { x, y, width, height } = obj.highlightRect;
    ctx.save();

    ctx.strokeStyle = isSelected
      ? LEVEL1_PALETTE.sunriseGold
      : 'rgba(196, 163, 90, 0.78)';
    ctx.lineWidth = isSelected ? 2.5 : 1.5;
    ctx.strokeRect(x, y, width, height);

    if (isSelected) {
      ctx.fillStyle = 'rgba(244, 192, 106, 0.08)';
      ctx.fillRect(x, y, width, height);
    }

    // Corner markers
    const c = 8;
    ctx.strokeStyle = isSelected
      ? LEVEL1_PALETTE.warmIvory
      : LEVEL1_PALETTE.antiqueBrass;
    ctx.lineWidth = 2;
    const corners = [
      [x, y, 1, 1],
      [x + width, y, -1, 1],
      [x, y + height, 1, -1],
      [x + width, y + height, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * c);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * c, cy);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawTooltip(
    ctx: CanvasRenderingContext2D,
    obj: InteractableObject,
  ): void {
    const boxW = 186;
    const boxH = 48;
    let tx = obj.position.x - boxW * 0.5;
    let ty = obj.highlightRect.y - boxH - 10;

    // Keep inside screen boundaries
    tx = Math.min(Math.max(tx, 16), CANVAS_WIDTH - boxW - 16);
    if (ty < 78) {
      ty = obj.highlightRect.y + obj.highlightRect.height + 10;
    }
    if (ty + boxH > CANVAS_HEIGHT - 48) {
      ty = CANVAS_HEIGHT - boxH - 52;
    }

    ctx.save();
    ctx.fillStyle = 'rgba(11, 31, 26, 0.92)';
    ctx.fillRect(tx, ty, boxW, boxH);
    ctx.strokeStyle = LEVEL1_PALETTE.antiqueBrass;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tx, ty, boxW, boxH);

    ctx.fillStyle = LEVEL1_PALETTE.warmIvory;
    ctx.font = '600 11px "Consolas", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(obj.displayName, tx + 10, ty + 18);

    ctx.fillStyle = 'rgba(245, 233, 211, 0.78)';
    ctx.font = '11px "Segoe UI", sans-serif';
    ctx.fillText('Click Select  •  E Inspect', tx + 10, ty + 36);

    ctx.restore();
  }
}
