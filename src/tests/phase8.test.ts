import { describe, expect, it } from 'vitest';
import { CoreIntegrityModel } from '@/thermal/CoreIntegrityModel';

describe('Phase 8: Core Integrity & Meltdown', () => {
  it('accumulates stress above 750°C and recovers below 750°C', () => {
    const core = new CoreIntegrityModel('core-a', 'kiln-a');
    for (let i = 0; i < 60 * 2; i++) {
      core.update(1 / 60, 800);
    }
    expect(core.getSnapshot(800).thermalStress).toBeGreaterThan(20);
    expect(core.getSnapshot(800).health).toBe(100);

    for (let i = 0; i < 60 * 3; i++) {
      core.update(1 / 60, 650);
    }
    expect(core.getSnapshot(650).thermalStress).toBe(0);
  });

  it('damages core above 850°C and triggers meltdown after 3s at 950°C+', () => {
    const core = new CoreIntegrityModel('core-a', 'kiln-a');
    for (let i = 0; i < 60 * 2; i++) {
      core.update(1 / 60, 900);
    }
    expect(core.getSnapshot(900).health).toBeLessThan(100);

    let destroyed = false;
    for (let i = 0; i < 60 * 3.2; i++) {
      destroyed = core.update(1 / 60, 980);
    }
    expect(destroyed).toBe(true);
    expect(core.getSnapshot(980).condition).toBe('Destroyed');
  });
});
