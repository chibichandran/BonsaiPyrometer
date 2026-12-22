import { describe, expect, it } from 'vitest';
import { ProductionEngine } from '@/production/ProductionEngine';
import { Level2Timer } from '@/progression/Level2Manager';

describe('v1.0.5: Gameplay Balancing', () => {
  it('verifies Level 2 50-core target is achievable within 6-minute limit', () => {
    const prod = new ProductionEngine(50, 50, [
      'kiln-a',
      'kiln-b',
      'kiln-c',
      'kiln-d',
    ]);
    const timer = new Level2Timer();
    const dt = 1 / 60;

    for (let i = 0; i < 60 * 70; i++) {
      prod.update(
        dt,
        { 'kiln-a': 675, 'kiln-b': 675, 'kiln-c': 675, 'kiln-d': 675 },
        true,
      );
      timer.update(dt, false);
    }

    expect(prod.getSnapshot().collectedTotal).toBe(50);
    expect(timer.isExpired()).toBe(false);
  });
});
