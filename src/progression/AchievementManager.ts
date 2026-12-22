export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

const ACHIEVEMENT_DEFS: Array<{ id: string; title: string; description: string }> = [
  { id: 'first-spark', title: 'First Spark', description: 'Complete your first filament match.' },
  { id: 'perfect-connection', title: 'Perfect Connection', description: 'Complete 5 matches without an error.' },
  { id: 'rising-heat', title: 'Rising Heat', description: 'Heat a kiln above 600°C.' },
  { id: 'cooling-touch', title: 'Cooling Touch', description: 'Cool a kiln from Warning back to Optimal.' },
  { id: 'thermal-harmony', title: 'Thermal Harmony', description: 'Stabilize a kiln with Yellow filaments.' },
  { id: 'first-ceramic', title: 'First Ceramic', description: 'Deliver your first completed ceramic core.' },
  { id: 'careful-artisan', title: 'Careful Artisan', description: 'Complete Level 1 with 100% core health.' },
  { id: 'master-gardener', title: 'Master Gardener', description: 'Prune 5 overgrown branch knots.' },
  { id: 'branch-breaker', title: 'Branch Breaker', description: 'Clear an obstructing branch knot.' },
  { id: 'double-balance', title: 'Double Balance', description: 'Stabilize both kilns simultaneously.' },
  { id: 'silent-terrace-master', title: 'Silent Terrace Master', description: 'Complete Level 1.' },
  { id: 'precision-operator', title: 'Precision Operator', description: 'Use Shift precision movement.' },
  { id: 'four-kiln-keeper', title: 'Four Kiln Keeper', description: 'Inspect all 4 kilns in Level 2.' },
  { id: 'perfect-distribution', title: 'Perfect Distribution', description: 'Finish Level 2 with 25/25 chute balance.' },
  { id: 'under-pressure', title: 'Under Pressure', description: 'Recover from a Critical temperature warning.' },
  { id: 'unbroken-core', title: 'Unbroken Core', description: 'Finish Level 2 with zero destroyed cores.' },
  { id: 'flawless-matching', title: 'Flawless Matching', description: 'Achieve 100% matching accuracy in a level.' },
  { id: 'entangled-garden-master', title: 'Entangled Garden Master', description: 'Complete Level 2.' },
  { id: 'grand-bonsai-master', title: 'Grand Bonsai Master', description: 'Earn 3 stars on Level 1.' },
  { id: 'master-heat-harmony', title: 'Master of Heat and Harmony', description: 'Earn 3 stars on both levels.' },
];

export class AchievementManager {
  private readonly items: Achievement[] = [];

  constructor(unlockedIds: string[] = []) {
    const set = new Set(unlockedIds);
    for (const def of ACHIEVEMENT_DEFS) {
      this.items.push({ ...def, unlocked: set.has(def.id) });
    }
  }

  public unlock(id: string): boolean {
    const item = this.items.find((a) => a.id === id);
    if (!item || item.unlocked) return false;
    item.unlocked = true;
    return true;
  }

  public getAll(): readonly Achievement[] {
    return this.items;
  }
}
