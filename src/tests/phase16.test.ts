import { describe, expect, it } from 'vitest';
import {
  calculateLevel2Score,
  evaluateLevel2Victory,
  Level2Timer,
} from '@/progression/Level2Manager';

describe('Phase 16: Level 2 Challenges & Completion', () => {
  it('tracks 6-minute timer and freezes when paused', () => {
    const timer = new Level2Timer();
    timer.update(10, true);
    expect(timer.getRemainingSeconds()).toBe(360);
    timer.update(305, false);
    expect(timer.getWarningState()).toBe('60S');
  });

  it('evaluates Level 2 victory and 100-point scoring', () => {
    expect(
      evaluateLevel2Victory({
        chuteA: 26,
        chuteB: 24,
        meltdown: false,
        remainingSeconds: 45,
      }),
    ).toBe(true);

    const score = calculateLevel2Score({
      optimalTimeRatio: 1,
      deliveredCores: 50,
      chuteA: 25,
      chuteB: 25,
      accuracyPercent: 100,
      averageCoreHealth: 100,
      prunedCount: 5,
      remainingSeconds: 90,
    });
    expect(score.total).toBe(100);
    expect(score.stars).toBe(3);
  });
});
