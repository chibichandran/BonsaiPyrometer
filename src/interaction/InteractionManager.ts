import type { Rect, Vector2 } from '@/environment/EnvironmentTypes';
import { isActionActive, isActionHeld } from '@/input/InputBindings';
import type { InputSnapshot } from '@/input/InputTypes';
import {
  clampToBounds,
  distanceBetween,
  normalizeVector,
} from '@/physics/Geometry';
import { pointInCircle, pointInRect } from '@/physics/HitTest';
import type {
  InteractableObject,
  InteractionPhase,
} from './InteractionTypes';

export const PLAYABLE_CURSOR_BOUNDS: Rect = {
  x: 20,
  y: 78,
  width: 1240,
  height: 590,
};

export const KEYBOARD_CURSOR_SPEED = 320; // logical px/s

/**
 * Manages targeting cursor movement, priority-based hit detection,
 * hover/selection state, and inspection requests.
 */
export class InteractionManager {
  private readonly objects: InteractableObject[];
  private cursorPos: Vector2 = { x: 640, y: 365 };
  private hoveredObject: InteractableObject | null = null;
  private selectedObject: InteractableObject | null = null;
  private inspectingId: string | null = null;

  constructor(objects: InteractableObject[]) {
    this.objects = objects;
  }

  public getCursorPosition(): Vector2 {
    return { ...this.cursorPos };
  }

  public getHoveredObject(): InteractableObject | null {
    return this.hoveredObject;
  }

  public getSelectedObject(): InteractableObject | null {
    return this.selectedObject;
  }

  public getInspectingId(): string | null {
    return this.inspectingId;
  }

  public setInspectingId(id: string | null): void {
    this.inspectingId = id;
  }

  public getPhase(): InteractionPhase {
    if (this.inspectingId) return 'INSPECTING';
    if (this.selectedObject) return 'SELECTED';
    if (this.hoveredObject) return 'HOVERING';
    return 'IDLE';
  }

  public resetSession(): void {
    this.cursorPos = { x: 640, y: 365 };
    this.hoveredObject = null;
    this.selectedObject = null;
    this.inspectingId = null;
  }

  public update(dt: number, input: InputSnapshot): { inspectRequestedId: string | null } {
    if (!input.enabled || input.context !== 'gameplay') {
      return { inspectRequestedId: null };
    }

    // 1. Update cursor position
    if (input.pointerMoved && input.pointerInsideCanvas) {
      this.cursorPos = clampToBounds(input.pointerPosition, PLAYABLE_CURSOR_BOUNDS);
    } else {
      const moveX =
        (isActionHeld('moveRight', input.heldKeys) ? 1 : 0) -
        (isActionHeld('moveLeft', input.heldKeys) ? 1 : 0);
      const moveY =
        (isActionHeld('moveDown', input.heldKeys) ? 1 : 0) -
        (isActionHeld('moveUp', input.heldKeys) ? 1 : 0);

      if (moveX !== 0 || moveY !== 0) {
        const dir = normalizeVector({ x: moveX, y: moveY });
        this.cursorPos = clampToBounds(
          {
            x: this.cursorPos.x + dir.x * KEYBOARD_CURSOR_SPEED * dt,
            y: this.cursorPos.y + dir.y * KEYBOARD_CURSOR_SPEED * dt,
          },
          PLAYABLE_CURSOR_BOUNDS,
        );
      }
    }

    // 2. Hit test (clear hover if pointer left canvas while using pointer)
    if (input.activeMethod === 'pointer' && !input.pointerInsideCanvas) {
      this.hoveredObject = null;
    } else {
      this.hoveredObject = this.findBestTarget(this.cursorPos);
    }

    // 3. Quick-select Kiln A (1) / Kiln B (2)
    if (isActionActive('quickKilnA', input.pressedKeys)) {
      const kilnA = this.objects.find((o) => o.id === 'kiln-a') ?? null;
      if (kilnA) this.selectedObject = kilnA;
    } else if (isActionActive('quickKilnB', input.pressedKeys)) {
      const kilnB = this.objects.find((o) => o.id === 'kiln-b') ?? null;
      if (kilnB) this.selectedObject = kilnB;
    }

    // 4. Right-click cancels selection
    if (input.rightButtonPressed) {
      this.selectedObject = null;
    }

    // 5. Left-click or Enter selects hovered object (or clears on empty space)
    const selectTriggered =
      (input.leftButtonPressed && input.pointerInsideCanvas) ||
      isActionActive('select', input.pressedKeys);

    if (selectTriggered) {
      if (this.hoveredObject && this.hoveredObject.selectable) {
        this.selectedObject = this.hoveredObject;
      } else {
        this.selectedObject = null;
      }
    }

    // 6. Inspect (E)
    let inspectRequestedId: string | null = null;
    if (isActionActive('inspect', input.pressedKeys)) {
      const target = this.hoveredObject ?? this.selectedObject;
      if (target) {
        this.inspectingId = target.id;
        inspectRequestedId = target.id;
      }
    }

    return { inspectRequestedId };
  }

  private findBestTarget(point: Vector2): InteractableObject | null {
    const hits = this.objects.filter((obj) => {
      if (!obj.hoverable) return false;
      if (obj.shape.kind === 'circle') {
        return pointInCircle(point, obj.shape);
      }
      return pointInRect(point, obj.shape.rect);
    });

    if (hits.length === 0) return null;

    hits.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }
      const distA = distanceBetween(point, a.position);
      const distB = distanceBetween(point, b.position);
      if (Math.abs(distA - distB) > 0.001) {
        return distA - distB;
      }
      return a.id.localeCompare(b.id);
    });

    return hits[0];
  }
}
