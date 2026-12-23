import { describe, expect, it } from 'vitest';
import { ENTANGLED_GARDEN_LAYOUT } from '@/environment/EntangledGardenLayout';
import { FilamentEngine } from '@/filaments/FilamentEngine';
import { CoupledThermalNetwork } from '@/thermal/CoupledThermalNetwork';
import { buildDockingAnchors } from '@/pyrometer/DockingSystem';
import { ProductionEngine } from '@/production/ProductionEngine';
import { evaluateLevel2Victory } from '@/progression/Level2Manager';

describe('v1.0.9: Level 2 12-Node Filament Integration', () => {
  it('supports 12 filament nodes and directional matching across 4 kilns', () => {
    const fe = new FilamentEngine(ENTANGLED_GARDEN_LAYOUT.filamentNodes, [
      'kiln-a',
      'kiln-b',
      'kiln-c',
      'kiln-d',
    ]);
    const net = new CoupledThermalNetwork();
    expect(fe.getNodes().length).toBe(12);

    fe.selectNode('C1', net.engine);
    expect(fe.selectNode('D1', net.engine).matched).toBe(true);

    for (let i = 0; i < 60 * 5; i++) {
      fe.update(1 / 60, net.engine);
      net.update(1 / 60, null);
    }
    expect(net.engine.getKilnSnapshot('kiln-c')!.temperature).toBeGreaterThan(200);

    const anchors = buildDockingAnchors(ENTANGLED_GARDEN_LAYOUT);
    expect(anchors.some((a) => a.objectId === 'C1')).toBe(true);
    expect(anchors.some((a) => a.objectId === 'D3')).toBe(true);
    expect(anchors.some((a) => a.objectId === 'kiln-d')).toBe(true);
  });

  it('completes final 2 cores (48/50 -> 50/50) when remainingSupply is 0', () => {
    const prod = new ProductionEngine(50, 50, [
      'kiln-a',
      'kiln-b',
      'kiln-c',
      'kiln-d',
    ]);
    const dt = 1 / 60;

    // Fire 48 cores on kilns A & B, leaving 2 cores loaded in C & D
    for (let i = 0; i < 60 * 100; i++) {
      prod.update(
        dt,
        { 'kiln-a': 675, 'kiln-b': 675, 'kiln-c': 25, 'kiln-d': 25 },
        true,
      );
    }
    const mid = prod.getSnapshot();
    expect(mid.remainingSupply).toBe(0);
    expect(mid.collectedTotal).toBeLessThan(50);

    // Now heat kilns C & D to finish the remaining loaded cores
    for (let i = 0; i < 60 * 5; i++) {
      prod.update(
        dt,
        { 'kiln-a': 675, 'kiln-b': 675, 'kiln-c': 675, 'kiln-d': 675 },
        true,
      );
    }
    const final = prod.getSnapshot();
    expect(final.collectedTotal).toBe(50);
    expect(final.remainingSupply).toBe(0);
    expect(
      evaluateLevel2Victory({
        chuteA: final.chuteACount,
        chuteB: final.chuteBCount,
        meltdown: false,
        remainingSeconds: 120,
      }),
    ).toBe(true);
  });
});
