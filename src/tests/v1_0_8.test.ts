import { describe, expect, it } from 'vitest';
import { FILAMENT_CONFIG } from '@/filaments/FilamentConfig';
import { CoreIntegrityModel } from '@/thermal/CoreIntegrityModel';

describe('v1.0.8: Level 1 Balancing & Meltdown Grace Period', () => {
  it('uses balanced 100% Red (11s) and 25s Yellow stabilization for Level 1', () => {
    expect(FILAMENT_CONFIG.red.power).toBe(100);
    expect(FILAMENT_CONFIG.red.effectDuration).toBe(11);
    expect(FILAMENT_CONFIG.yellow.effectDuration).toBe(25);
  });

  it('provides a 6-second meltdown grace period at 950°C+', () => {
    const core = new CoreIntegrityModel('core-a', 'kiln-a');
    for (let i = 0; i < 60 * 4; i++) {
      expect(core.update(1 / 60, 980)).toBe(false);
    }
    for (let i = 0; i < 60 * 2.2; i++) {
      core.update(1 / 60, 980);
    }
    expect(core.getSnapshot(980).condition).toBe('Destroyed');
  });
});
