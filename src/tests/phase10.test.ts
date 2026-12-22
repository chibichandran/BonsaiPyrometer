import { describe, expect, it } from 'vitest';
import { PruningEngine } from '@/pruning/PruningEngine';

describe('Phase 10: Branch Growth & Canopy Pruning', () => {
  it('grows branches through stages and prunes within range', () => {
    const pruning = new PruningEngine();
    for (let i = 0; i < 60 * 20; i++) {
      pruning.update(1 / 60);
    }
    expect(pruning.getBranches()[0].growthPercent).toBeGreaterThan(40);

    const pruned = pruning.pruneNearest({ x: 195, y: 245 }, 70);
    expect(pruned).toBe(true);
    expect(pruning.getPrunedCount()).toBe(1);
    expect(pruning.getBranches()[0].stage).toBe('Pruned');
  });
});
