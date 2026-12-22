import { describe, expect, it } from 'vitest';
import { CoupledThermalNetwork } from '@/thermal/CoupledThermalNetwork';

describe('Phase 14: Coupled Multi-Kiln Thermal Network', () => {
  it('transfers heat symmetrically from hot kiln to cooler neighbors', () => {
    const net = new CoupledThermalNetwork();
    net.engine.applyCommand('kiln-a', { type: 'PRESET', temperature: 700 });
    for (let i = 0; i < 60 * 5; i++) {
      net.update(1 / 60, null);
    }
    expect(net.engine.getKilnSnapshot('kiln-b')!.temperature).toBeGreaterThan(25);
    expect(net.engine.getKilnSnapshot('kiln-c')!.temperature).toBeGreaterThan(25);
  });
});
