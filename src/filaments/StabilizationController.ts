import { THERMAL_CONFIG } from '@/thermal/ThermalConfig';
import type { PowerLevel, ThermalCommand } from '@/thermal/ThermalTypes';
import { FILAMENT_CONFIG } from './FilamentConfig';

/**
 * Bounded proportional feedback controller for Yellow filament stabilization
 * around 675°C using the Phase 6 thermal model.
 */
export function computeStabilizationCommand(
  currentTemperature: number,
): ThermalCommand {
  const target = FILAMENT_CONFIG.yellow.targetTemperature;
  const error = target - currentTemperature;
  const equilibriumHeat =
    THERMAL_CONFIG.environmentalCoolingCoeff *
    (target - THERMAL_CONFIG.ambientTemperature);

  const requestedNetInput =
    equilibriumHeat + FILAMENT_CONFIG.yellow.proportionalGain * error;

  if (requestedNetInput >= 0) {
    const ratio = Math.min(
      1,
      requestedNetInput / THERMAL_CONFIG.maxHeatingRate,
    );
    const power = quantizePower(ratio * 100);
    return power !== null ? { type: 'HEAT', power } : { type: 'STOP' };
  }

  const ratio = Math.min(
    1,
    Math.abs(requestedNetInput) / THERMAL_CONFIG.maxCoolingRate,
  );
  const power = quantizePower(ratio * 100);
  return power !== null ? { type: 'COOL', power } : { type: 'STOP' };
}

function quantizePower(pct: number): PowerLevel | null {
  if (pct < 12.5) return null;
  if (pct < 37.5) return 25;
  if (pct < 62.5) return 50;
  if (pct < 87.5) return 75;
  return 100;
}
