import { describe, expect, it } from 'vitest';
import { ProductionEngine } from '@/production/ProductionEngine';

describe('Phase 9: Supply & Production Pipeline', () => {
  it('conserves resources and completes cores after 5s in optimal range', () => {
    const prod = new ProductionEngine(20, 20, ['kiln-a', 'kiln-b']);
    const dt = 1 / 60;

    for (let i = 0; i < 60 * 5.2; i++) {
      prod.update(dt, { 'kiln-a': 675, 'kiln-b': 25 }, true);
    }

    const snap = prod.getSnapshot();
    expect(snap.collectedTotal).toBe(1);
    expect(
      snap.remainingSupply +
        snap.activeCores +
        snap.inTransit +
        snap.collectedTotal +
        snap.destroyedCount,
    ).toBe(snap.initialSupply);
  });
});
