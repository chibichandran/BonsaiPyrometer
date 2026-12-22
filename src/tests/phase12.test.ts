import { describe, expect, it } from 'vitest';
import { calculateLevel1Score } from '@/progression/ScoringSystem';

describe('Phase 12: Level 1 Scoring & Ranking', () => {
  it('computes 3-star Grand Bonsai Master for high performance', () => {
    const score = calculateLevel1Score({
      optimalTimeRatio: 1,
      accuracyPercent: 100,
      deliveredCores: 20,
      targetCores: 20,
      averageCoreHealth: 100,
      prunedCount: 3,
      elapsedSeconds: 180,
    });
    expect(score.total).toBe(100);
    expect(score.stars).toBe(3);
    expect(score.rankTitle).toBe('Grand Bonsai Master');
  });

  it('computes Apprentice rank below 60 points', () => {
    const score = calculateLevel1Score({
      optimalTimeRatio: 0.2,
      accuracyPercent: 40,
      deliveredCores: 10,
      targetCores: 20,
      averageCoreHealth: 50,
      prunedCount: 0,
      elapsedSeconds: 300,
    });
    expect(score.total).toBeLessThan(60);
    expect(score.stars).toBe(0);
    expect(score.rankTitle).toBe('Apprentice');
  });
});
