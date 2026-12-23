import type {
  LevelEnvironmentDefinition,
  Rect,
  Vector2,
} from '@/environment/EnvironmentTypes';
import { SILENT_TERRACE_LAYOUT } from '@/environment/SilentTerraceLayout';
import { isActionActive, isActionHeld } from '@/input/InputBindings';
import type { InputSnapshot } from '@/input/InputTypes';
import { distanceBetween, normalizeVector } from '@/physics/Geometry';
import { resolvePyrometerMovement } from '@/physics/MovementCollision';
import { PYROMETER_CONFIG } from './PyrometerConfig';
import { buildDockingAnchors } from './DockingSystem';
import type {
  DockingAnchor,
  PyrometerHudStatus,
  PyrometerState,
  RangeStatus,
} from './PyrometerTypes';

export class PyrometerController {
  private readonly anchors: DockingAnchor[];
  private readonly blockers: readonly Rect[];
  private position: Vector2 = { ...PYROMETER_CONFIG.homePosition };
  private velocity: Vector2 = { x: 0, y: 0 };
  private angle = 0;
  private state: PyrometerState = 'AT_HOME';
  private destination: Vector2 | null = null;
  private returningHome = false;
  private dockedId: string | null = 'central-pyrometer';
  private targetId: string | null = 'central-pyrometer';
  private precisionMode = false;
  private blocked = false;

  constructor(
    blockers: readonly Rect[] = [],
    layout: LevelEnvironmentDefinition = SILENT_TERRACE_LAYOUT,
  ) {
    this.anchors = buildDockingAnchors(layout);
    this.blockers = blockers;
  }

  public reset(): void {
    this.position = { ...PYROMETER_CONFIG.homePosition };
    this.velocity = { x: 0, y: 0 };
    this.angle = 0;
    this.state = 'AT_HOME';
    this.destination = null;
    this.returningHome = false;
    this.dockedId = 'central-pyrometer';
    this.targetId = 'central-pyrometer';
    this.precisionMode = false;
    this.blocked = false;
  }

  public getPosition(): Vector2 {
    return { ...this.position };
  }

  public getVelocity(): Vector2 {
    return { ...this.velocity };
  }

  public getSpeed(): number {
    return Math.hypot(this.velocity.x, this.velocity.y);
  }

  public getAngle(): number {
    return this.angle;
  }

  public getState(): PyrometerState {
    return this.state;
  }

  public getDestination(): Vector2 | null {
    return this.destination ? { ...this.destination } : null;
  }

  public getDockedId(): string | null {
    return this.dockedId;
  }

  public getTargetId(): string | null {
    return this.targetId;
  }

  public getAnchors(): readonly DockingAnchor[] {
    return this.anchors;
  }

  public setTargetById(objectId: string | null): void {
    this.targetId = objectId;
  }

  public setDestination(dest: Vector2, targetObjectId?: string): void {
    this.dockedId = null;
    this.returningHome = false;
    this.destination = { ...dest };
    if (targetObjectId !== undefined) {
      this.targetId = targetObjectId;
    }
  }

  public cancelMovementOrDisengage(): void {
    this.destination = null;
    this.returningHome = false;
    if (this.dockedId) {
      this.dockedId = null;
      this.state = 'IDLE';
    }
  }

  public returnHome(): void {
    this.dockedId = null;
    this.returningHome = true;
    this.targetId = 'central-pyrometer';
    this.destination = { ...PYROMETER_CONFIG.homePosition };
    this.state = 'RETURNING';
  }

  public tryDock(): boolean {
    if (this.dockedId) return true;
    const nearest = this.findNearestAnchor();
    if (!nearest || !nearest.anchor.dockable) return false;
    if (nearest.distance > PYROMETER_CONFIG.dockingRange) return false;

    this.position = { ...nearest.anchor.position };
    this.velocity = { x: 0, y: 0 };
    this.destination = null;
    this.returningHome = false;
    this.dockedId = nearest.anchor.objectId;
    this.targetId = nearest.anchor.objectId;
    this.state =
      this.dockedId === 'central-pyrometer' ? 'AT_HOME' : 'DOCKED';
    return true;
  }

  public update(dt: number, input: InputSnapshot): void {
    if (!input.enabled || input.context !== 'gameplay') {
      return;
    }

    this.precisionMode = isActionHeld('precisionMode', input.heldKeys);

    // Home return shortcut (H)
    if (isActionActive('returnHome', input.pressedKeys)) {
      this.returnHome();
    }

    // Right-click cancels destination or disengages
    if (input.rightButtonPressed) {
      this.cancelMovementOrDisengage();
    }

    // Enter confirms docking when in docking range
    if (isActionActive('select', input.pressedKeys) && !this.dockedId) {
      this.tryDock();
    }

    // Keyboard directional input
    const moveX =
      (isActionHeld('moveRight', input.heldKeys) ? 1 : 0) -
      (isActionHeld('moveLeft', input.heldKeys) ? 1 : 0);
    const moveY =
      (isActionHeld('moveDown', input.heldKeys) ? 1 : 0) -
      (isActionHeld('moveUp', input.heldKeys) ? 1 : 0);

    const hasKeyboardMove = moveX !== 0 || moveY !== 0;

    if (hasKeyboardMove) {
      // Manual keyboard movement releases dock & interrupts auto-return/mouse dest
      this.dockedId = null;
      this.destination = null;
      this.returningHome = false;
    }

    if (this.dockedId) {
      this.velocity = { x: 0, y: 0 };
      this.state =
        this.dockedId === 'central-pyrometer' ? 'AT_HOME' : 'DOCKED';
      return;
    }

    const maxSpeed = this.precisionMode
      ? PYROMETER_CONFIG.precisionSpeed
      : PYROMETER_CONFIG.maxSpeed;

    let desiredDir: Vector2 = { x: 0, y: 0 };

    if (hasKeyboardMove) {
      desiredDir = normalizeVector({ x: moveX, y: moveY });
    } else if (this.destination) {
      const dist = distanceBetween(this.position, this.destination);
      if (dist <= PYROMETER_CONFIG.arrivalTolerance) {
        this.position = { ...this.destination };
        this.velocity = { x: 0, y: 0 };
        this.destination = null;
        if (this.returningHome) {
          this.returningHome = false;
          this.dockedId = 'central-pyrometer';
          this.state = 'AT_HOME';
          return;
        }
      } else {
        desiredDir = normalizeVector({
          x: this.destination.x - this.position.x,
          y: this.destination.y - this.position.y,
        });
      }
    }

    // Smooth acceleration / deceleration
    if (desiredDir.x !== 0 || desiredDir.y !== 0) {
      const targetVx = desiredDir.x * maxSpeed;
      const targetVy = desiredDir.y * maxSpeed;
      const step = PYROMETER_CONFIG.acceleration * dt;
      this.velocity.x = this.approach(this.velocity.x, targetVx, step);
      this.velocity.y = this.approach(this.velocity.y, targetVy, step);
    } else {
      const step = PYROMETER_CONFIG.deceleration * dt;
      this.velocity.x = this.approach(this.velocity.x, 0, step);
      this.velocity.y = this.approach(this.velocity.y, 0, step);
    }

    // Prevent overshooting destination
    if (this.destination) {
      const dist = distanceBetween(this.position, this.destination);
      const stepDist = this.getSpeed() * dt;
      if (stepDist > dist && dist > 0) {
        const scale = dist / stepDist;
        this.velocity.x *= scale;
        this.velocity.y *= scale;
      }
    }

    const resolved = resolvePyrometerMovement(
      this.position,
      { x: this.velocity.x * dt, y: this.velocity.y * dt },
      PYROMETER_CONFIG.collisionRadius,
      PYROMETER_CONFIG.movementBounds,
      this.blockers,
    );

    this.position = resolved.position;
    this.blocked = resolved.blocked;

    if (this.getSpeed() > 5) {
      this.angle = Math.atan2(this.velocity.y, this.velocity.x) * 0.15;
    } else {
      this.angle *= 0.85;
    }

    this.updateState();
  }

  public getNearestAnchorInfo(): {
    anchor: DockingAnchor;
    distance: number;
    rangeStatus: RangeStatus;
  } | null {
    const nearest = this.findNearestAnchor();
    if (!nearest) return null;

    let rangeStatus: RangeStatus = 'OUT_OF_RANGE';
    if (this.dockedId === nearest.anchor.objectId) {
      rangeStatus = 'DOCKED';
    } else if (
      nearest.anchor.dockable &&
      nearest.distance <= PYROMETER_CONFIG.dockingRange
    ) {
      rangeStatus = 'DOCKABLE';
    } else if (nearest.distance <= PYROMETER_CONFIG.interactionRange) {
      rangeStatus = 'IN_RANGE';
    } else if (this.destination) {
      rangeStatus = 'APPROACHING';
    }

    return { ...nearest, rangeStatus };
  }

  public getHudStatus(): PyrometerHudStatus {
    const nearest = this.getNearestAnchorInfo();
    const rangeStatus = nearest?.rangeStatus ?? 'OUT_OF_RANGE';
    const distancePx = nearest ? Math.round(nearest.distance) : null;
    const targetName = nearest ? nearest.anchor.label : 'None';

    let hint = 'WASD / Click to move • H Home';
    if (this.dockedId) {
      hint = 'Instrument connected • Right-Click to disengage';
    } else if (rangeStatus === 'DOCKABLE') {
      hint = 'Press Enter to dock • E Inspect';
    } else if (rangeStatus === 'IN_RANGE') {
      hint = 'Press E to inspect • Move closer to dock';
    } else if (this.destination) {
      hint = 'Approaching target • Right-Click cancel';
    }

    return {
      state: this.state,
      rangeStatus,
      targetName,
      distancePx,
      precisionMode: this.precisionMode,
      dockedId: this.dockedId,
      hint,
    };
  }

  private updateState(): void {
    if (this.blocked && this.getSpeed() < 5) {
      this.state = 'BLOCKED';
      return;
    }
    if (this.returningHome) {
      this.state = 'RETURNING';
      return;
    }
    const nearest = this.getNearestAnchorInfo();
    if (nearest && nearest.rangeStatus === 'IN_RANGE') {
      this.state = 'IN_RANGE';
      return;
    }
    if (this.destination) {
      this.state = 'APPROACHING';
      return;
    }
    this.state = this.getSpeed() > 5 ? 'MOVING' : 'IDLE';
  }

  private findNearestAnchor(): {
    anchor: DockingAnchor;
    distance: number;
  } | null {
    let best: { anchor: DockingAnchor; distance: number } | null = null;
    for (const anchor of this.anchors) {
      const d = distanceBetween(this.position, anchor.position);
      if (!best || d < best.distance) {
        best = { anchor, distance: d };
      }
    }
    return best;
  }

  private approach(current: number, target: number, maxDelta: number): number {
    if (current < target) return Math.min(current + maxDelta, target);
    if (current > target) return Math.max(current - maxDelta, target);
    return target;
  }
}
