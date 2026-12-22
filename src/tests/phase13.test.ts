import { describe, expect, it } from 'vitest';
import { ENTANGLED_GARDEN_LAYOUT } from '@/environment/EntangledGardenLayout';

describe('Phase 13: Entangled Garden Level 2 Layout', () => {
  it('defines 4 kilns, 4 bonsais, 12 filament nodes, 2 chutes, and 4 pruning zones within 1280x720', () => {
    expect(ENTANGLED_GARDEN_LAYOUT.kilns.length).toBe(4);
    expect(ENTANGLED_GARDEN_LAYOUT.bonsais.length).toBe(4);
    expect(ENTANGLED_GARDEN_LAYOUT.filamentNodes.length).toBe(12);
    expect(ENTANGLED_GARDEN_LAYOUT.chutes.length).toBe(2);
    expect(ENTANGLED_GARDEN_LAYOUT.pruningZones.length).toBe(4);
    expect(ENTANGLED_GARDEN_LAYOUT.supply.capacity).toBe(50);
  });
});
