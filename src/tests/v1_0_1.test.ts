import { describe, expect, it } from 'vitest';
import { ProductionEngine } from '@/production/ProductionEngine';
import { PruningEngine } from '@/pruning/PruningEngine';
import { TutorialObjectiveTracker } from '@/progression/TutorialObjectives';

describe('v1.0.1: Level 1 Production, Pruning & Tutorial Integration', () => {
  it('completes 20 cores, prunes branches, and advances tutorial objectives', () => {
    const prod = new ProductionEngine(20, 20, ['kiln-a', 'kiln-b']);
    const pruning = new PruningEngine();
    const tutorial = new TutorialObjectiveTracker();
    const dt = 1 / 60;

    tutorial.complete('obj-1');
    for (let i = 0; i < 60 * 55; i++) {
      prod.update(dt, { 'kiln-a': 675, 'kiln-b': 675 }, true);
      pruning.update(dt);
    }

    expect(prod.getSnapshot().collectedTotal).toBe(20);
    expect(prod.getSnapshot().remainingSupply).toBe(0);
    expect(pruning.pruneNearest({ x: 195, y: 245 }, 70)).toBe(true);
    tutorial.complete('obj-30');
    expect(tutorial.getCompletedCount()).toBe(2);
  });
});
