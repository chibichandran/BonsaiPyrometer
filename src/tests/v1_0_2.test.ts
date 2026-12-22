import { describe, expect, it } from 'vitest';
import { calculateLevel1Score } from '@/progression/ScoringSystem';
import { createDefaultSave, parseSave, serializeSave } from '@/storage/SaveManager';

describe('v1.0.2: Level 1 Victory & Persistent Unlock', () => {
  it('calculates Level 1 score and persists Level 2 unlock', () => {
    const score = calculateLevel1Score({
      optimalTimeRatio: 0.9,
      accuracyPercent: 90,
      deliveredCores: 20,
      targetCores: 20,
      averageCoreHealth: 100,
      prunedCount: 2,
      elapsedSeconds: 200,
    });
    expect(score.total).toBeGreaterThanOrEqual(85);

    const save = createDefaultSave();
    save.unlockedLevel2 = true;
    save.level1BestScore = score.total;
    const restored = parseSave(serializeSave(save));
    expect(restored.unlockedLevel2).toBe(true);
    expect(restored.level1BestScore).toBe(score.total);
  });
});
