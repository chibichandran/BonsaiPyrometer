import { describe, expect, it } from 'vitest';
import { ThermalEngine } from '@/thermal/ThermalEngine';
import { classifyTemperatureZone } from '@/thermal/ThermalZones';
import { THERMAL_CONFIG } from '@/thermal/ThermalConfig';

describe('Phase 6: Thermal Simulation', () => {
  it('initializes both kilns and cores at 25°C with valid sensor state', () => {
    const engine = new ThermalEngine();
    const kilnA = engine.getKilnSnapshot('kiln-a')!;
    const kilnB = engine.getKilnSnapshot('kiln-b')!;
    const sensor = engine.getSensorSnapshot();

    expect(kilnA.temperature).toBe(25);
    expect(kilnA.coreTemperature).toBe(25);
    expect(kilnB.temperature).toBe(25);
    expect(kilnB.coreTemperature).toBe(25);
    expect(sensor.temperature).toBeNull();
    expect(sensor.isLive).toBe(false);
    expect(sensor.isHold).toBe(false);
  });

  it('classifies all temperature zone boundaries accurately', () => {
    expect(classifyTemperatureZone(25).id).toBe('UNDERHEATED');
    expect(classifyTemperatureZone(399.9).id).toBe('UNDERHEATED');
    expect(classifyTemperatureZone(400).id).toBe('HEATING');
    expect(classifyTemperatureZone(599.9).id).toBe('HEATING');
    expect(classifyTemperatureZone(600).id).toBe('OPTIMAL');
    expect(classifyTemperatureZone(750).id).toBe('OPTIMAL');
    expect(classifyTemperatureZone(750.1).id).toBe('WARNING');
    expect(classifyTemperatureZone(850).id).toBe('WARNING');
    expect(classifyTemperatureZone(850.1).id).toBe('CRITICAL');
    expect(classifyTemperatureZone(949.9).id).toBe('CRITICAL');
    expect(classifyTemperatureZone(950).id).toBe('MELTDOWN_THRESHOLD');
    expect(classifyTemperatureZone(1100).id).toBe('MELTDOWN_THRESHOLD');
  });

  it('heats and cools independently with thermal inertia and ambient floor', () => {
    const engine = new ThermalEngine();
    engine.applyCommand('kiln-a', { type: 'HEAT', power: 100 });

    const dt = 1 / 60;
    for (let i = 0; i < 60 * 10; i++) {
      engine.update(dt, null);
    }

    const kilnA = engine.getKilnSnapshot('kiln-a')!;
    const kilnB = engine.getKilnSnapshot('kiln-b')!;

    expect(kilnA.temperature).toBeGreaterThan(400);
    expect(kilnA.coreTemperature).toBeLessThan(kilnA.temperature);
    expect(kilnB.temperature).toBe(THERMAL_CONFIG.ambientTemperature);

    // Active cooling cannot drop below ambient
    engine.applyCommand('kiln-b', { type: 'COOL', power: 100 });
    for (let i = 0; i < 60 * 5; i++) {
      engine.update(dt, null);
    }
    expect(engine.getKilnSnapshot('kiln-b')!.temperature).toBe(25);
  });

  it('tracks live sensor with response delay and holds reading on disconnect', () => {
    const engine = new ThermalEngine();
    engine.applyCommand('kiln-a', { type: 'PRESET', temperature: 650 });
    const dt = 1 / 60;

    for (let i = 0; i < 60; i++) {
      engine.update(dt, 'kiln-a');
    }
    const live = engine.getSensorSnapshot();
    const kilnTemp = engine.getKilnSnapshot('kiln-a')!.temperature;
    expect(live.isLive).toBe(true);
    expect(live.temperature).not.toBeNull();
    expect(Math.abs(live.temperature! - kilnTemp)).toBeLessThan(20);

    engine.update(dt, null);
    const held = engine.getSensorSnapshot();
    expect(held.isLive).toBe(false);
    expect(held.isHold).toBe(true);
    expect(held.temperature).toBe(live.temperature);
  });

  it('records bounded temperature history at 0.25s intervals', () => {
    const engine = new ThermalEngine();
    const dt = 1 / 60;
    for (let i = 0; i < 60 * 5; i++) {
      engine.update(dt, null);
    }
    const snap = engine.getKilnSnapshot('kiln-a')!;
    expect(snap.historyCount).toBeGreaterThanOrEqual(19);
    expect(snap.historyCount).toBeLessThanOrEqual(20);
  });
});
