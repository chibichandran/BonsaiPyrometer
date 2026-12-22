import { describe, expect, it } from 'vitest';
import { ChuteBalancer } from '@/production/ChuteBalancer';

describe('Phase 15: Dual Output Chute Balancing', () => {
  it('shifts distribution by 10% within 0-100% and validates 10% imbalance limit', () => {
    const balancer = new ChuteBalancer();
    expect(balancer.getRatioA()).toBe(50);
    balancer.shiftTowardA(10);
    expect(balancer.getRatioA()).toBe(60);
    balancer.shiftTowardB(20);
    expect(balancer.getRatioA()).toBe(40);

    expect(ChuteBalancer.isWithinBalanceLimit(25, 25)).toBe(true);
    expect(ChuteBalancer.isWithinBalanceLimit(27, 23)).toBe(true);
    expect(ChuteBalancer.isWithinBalanceLimit(28, 22)).toBe(false);
  });
});
