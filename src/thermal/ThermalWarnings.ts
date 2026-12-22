import { THERMAL_CONFIG } from './ThermalConfig';
import type { WarningLevel } from './ThermalTypes';

const HYSTERESIS = 8; // °C hysteresis for warning dismissal

export class ThermalWarnings {
  private level: WarningLevel = 'NONE';

  public reset(): void {
    this.level = 'NONE';
  }

  public update(temperature: number): {
    level: WarningLevel;
    message: string | null;
  } {
    if (temperature >= THERMAL_CONFIG.meltdownThreshold) {
      this.level = 'MELTDOWN';
    } else if (temperature > THERMAL_CONFIG.criticalThreshold) {
      if (
        this.level !== 'MELTDOWN' ||
        temperature < THERMAL_CONFIG.meltdownThreshold - HYSTERESIS
      ) {
        this.level = 'CRITICAL';
      }
    } else if (temperature > THERMAL_CONFIG.warningThreshold) {
      if (
        this.level !== 'CRITICAL' &&
        this.level !== 'MELTDOWN'
      ) {
        this.level = 'WARNING';
      } else if (temperature < THERMAL_CONFIG.criticalThreshold - HYSTERESIS) {
        this.level = 'WARNING';
      }
    } else if (temperature <= THERMAL_CONFIG.warningThreshold - HYSTERESIS) {
      this.level = 'NONE';
    }

    return {
      level: this.level,
      message: this.getMessage(this.level),
    };
  }

  private getMessage(level: WarningLevel): string | null {
    switch (level) {
      case 'MELTDOWN':
        return 'Meltdown threshold reached.';
      case 'CRITICAL':
        return 'Critical heat detected. Apply cooling.';
      case 'WARNING':
        return 'Kiln temperature above optimal range.';
      default:
        return null;
    }
  }
}
