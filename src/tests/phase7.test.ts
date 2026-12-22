import { describe, expect, it } from 'vitest';
import { FilamentEngine } from '@/filaments/FilamentEngine';
import { ThermalEngine } from '@/thermal/ThermalEngine';

describe('Phase 7: Color-Based Filament Matching', () => {
  it('initializes all 6 filament nodes and valid HUD snapshot', () => {
    const fe = new FilamentEngine();
    expect(fe.getNodes().length).toBe(6);
    const hud = fe.getHudSnapshot();
    expect(hud.phase).toBe('IDLE');
    expect(hud.stats.accuracyPercent).toBeNull();
  });

  it('supports directional red heating (A1->B1 heats Kiln A, B1->A1 heats Kiln B)', () => {
    const fe = new FilamentEngine();
    const te = new ThermalEngine();
    const dt = 1 / 60;

    fe.selectNode('A1', te);
    expect(fe.getSourceNodeId()).toBe('A1');
    const res = fe.selectNode('B1', te);
    expect(res.matched).toBe(true);

    for (let i = 0; i < 60 * 5; i++) {
      fe.update(dt, te);
      te.update(dt, null);
    }
    expect(te.getKilnSnapshot('kiln-a')!.temperature).toBeGreaterThan(200);
    expect(te.getKilnSnapshot('kiln-b')!.temperature).toBe(25);
  });

  it('supports directional blue cooling (B2->A2 cools Kiln B)', () => {
    const fe = new FilamentEngine();
    const te = new ThermalEngine();
    const dt = 1 / 60;

    te.applyCommand('kiln-b', { type: 'PRESET', temperature: 900 });
    fe.selectNode('B2', te);
    expect(fe.selectNode('A2', te).matched).toBe(true);

    for (let i = 0; i < 60 * 4; i++) {
      fe.update(dt, te);
      te.update(dt, null);
    }
    expect(te.getKilnSnapshot('kiln-b')!.temperature).toBeLessThan(700);
  });

  it('rejects yellow stabilization outside 600-750°C and activates within range', () => {
    const fe = new FilamentEngine();
    const te = new ThermalEngine();
    const dt = 1 / 60;

    // Outside range (25°C)
    fe.selectNode('A3', te);
    expect(fe.selectNode('B3', te).matched).toBe(false);
    expect(fe.getHudSnapshot().stats.incorrectMatches).toBe(0);
    expect(fe.getNode('A3')!.cooldownRemaining).toBe(0);

    // Inside range (625°C)
    te.applyCommand('kiln-a', { type: 'PRESET', temperature: 625 });
    fe.selectNode('A3', te);
    expect(fe.selectNode('B3', te).matched).toBe(true);

    for (let i = 0; i < 60 * 10; i++) {
      fe.update(dt, te);
      te.update(dt, null);
    }
    const temp = te.getKilnSnapshot('kiln-a')!.temperature;
    expect(temp).toBeGreaterThan(600);
    expect(temp).toBeLessThan(750);
  });

  it('tracks cooldowns, invalid matches, accuracy, and cancellation', () => {
    const fe = new FilamentEngine();
    const te = new ThermalEngine();

    // Invalid match: Red -> Blue
    fe.selectNode('A1', te);
    expect(fe.selectNode('B2', te).matched).toBe(false);
    expect(fe.getHudSnapshot().stats.incorrectMatches).toBe(1);
    expect(fe.getSourceNodeId()).toBe('A1'); // preserved

    // Cancel without penalty
    fe.cancelSelection();
    expect(fe.getSourceNodeId()).toBeNull();

    // Valid match puts both nodes in cooldown
    fe.selectNode('A1', te);
    expect(fe.selectNode('B1', te).matched).toBe(true);
    expect(fe.getNode('A1')!.cooldownRemaining).toBeGreaterThan(0);
    expect(fe.getNode('B1')!.cooldownRemaining).toBeGreaterThan(0);
    expect(fe.getHudSnapshot().stats.accuracyPercent).toBe(50);
  });
});
