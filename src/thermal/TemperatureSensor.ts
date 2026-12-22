import { THERMAL_CONFIG } from './ThermalConfig';
import { classifyTemperatureZone } from './ThermalZones';
import type { SensorSnapshot } from './ThermalTypes';

/**
 * Simulates the handheld pyrometer's temperature sensor with a 0.35s
 * first-order response delay and HOLD behavior when disconnected.
 */
export class TemperatureSensor {
  private connectedKilnId: string | null = null;
  private measuredTemp: number | null = null;

  public reset(): void {
    this.connectedKilnId = null;
    this.measuredTemp = null;
  }

  public update(
    dt: number,
    dockedKilnId: string | null,
    kilnTemperature: number | null,
  ): void {
    this.connectedKilnId = dockedKilnId;

    if (dockedKilnId === null || kilnTemperature === null) {
      return;
    }

    if (this.measuredTemp === null) {
      this.measuredTemp = kilnTemperature;
      return;
    }

    const alpha = 1 - Math.exp(-dt / THERMAL_CONFIG.sensorResponseTime);
    this.measuredTemp += (kilnTemperature - this.measuredTemp) * alpha;
  }

  public getSnapshot(): SensorSnapshot {
    const isLive = this.connectedKilnId !== null && this.measuredTemp !== null;
    const isHold = this.connectedKilnId === null && this.measuredTemp !== null;

    return {
      connectedKilnId: this.connectedKilnId,
      temperature: this.measuredTemp,
      isLive,
      isHold,
      zone:
        this.measuredTemp !== null
          ? classifyTemperatureZone(this.measuredTemp)
          : null,
    };
  }
}
