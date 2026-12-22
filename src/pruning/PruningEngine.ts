import type { Vector2 } from '@/environment/EnvironmentTypes';
import { distanceBetween } from '@/physics/Geometry';

export type BranchStage =
  | 'Dormant'
  | 'Sprouting'
  | 'Growing'
  | 'Tangled'
  | 'Obstructing'
  | 'Pruned';

export interface BranchNode {
  id: string;
  treeId: string;
  anchor: Vector2;
  growthSpeed: number;
  growthPercent: number;
  knotStrength: number;
  obstructionTarget: string;
  stage: BranchStage;
}

export class PruningEngine {
  private readonly branches: BranchNode[] = [];
  private prunedCount = 0;

  constructor(
    initialBranches: Array<{
      id: string;
      treeId: string;
      anchor: Vector2;
      obstructionTarget: string;
      growthSpeed?: number;
    }> = [
      {
        id: 'branch-left-1',
        treeId: 'bonsai-left',
        anchor: { x: 195, y: 245 },
        obstructionTarget: 'kiln-a',
        growthSpeed: 2.5,
      },
      {
        id: 'branch-right-1',
        treeId: 'bonsai-right',
        anchor: { x: 1005, y: 250 },
        obstructionTarget: 'kiln-b',
        growthSpeed: 2.5,
      },
    ],
  ) {
    for (const b of initialBranches) {
      this.branches.push({
        id: b.id,
        treeId: b.treeId,
        anchor: { ...b.anchor },
        growthSpeed: b.growthSpeed ?? 2.5,
        growthPercent: 0,
        knotStrength: 1,
        obstructionTarget: b.obstructionTarget,
        stage: 'Dormant',
      });
    }
  }

  public reset(): void {
    this.prunedCount = 0;
    for (const b of this.branches) {
      b.growthPercent = 0;
      b.stage = 'Dormant';
    }
  }

  public update(dt: number): void {
    for (const b of this.branches) {
      b.growthPercent = Math.min(100, b.growthPercent + b.growthSpeed * dt);
      b.stage = this.classifyStage(b.growthPercent);
    }
  }

  public pruneNearest(probePos: Vector2, range = 70): boolean {
    for (const b of this.branches) {
      if (
        b.growthPercent >= 20 &&
        distanceBetween(probePos, b.anchor) <= range
      ) {
        b.growthPercent = 0;
        b.stage = 'Pruned';
        this.prunedCount += 1;
        return true;
      }
    }
    return false;
  }

  public getBranches(): readonly BranchNode[] {
    return this.branches;
  }

  public getPrunedCount(): number {
    return this.prunedCount;
  }

  private classifyStage(pct: number): BranchStage {
    if (pct >= 85) return 'Obstructing';
    if (pct >= 65) return 'Tangled';
    if (pct >= 40) return 'Growing';
    if (pct >= 15) return 'Sprouting';
    return 'Dormant';
  }
}
