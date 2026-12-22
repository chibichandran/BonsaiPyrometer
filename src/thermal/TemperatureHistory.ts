import { THERMAL_CONFIG } from './ThermalConfig';
import type { TemperatureSample } from './ThermalTypes';

/**
 * Bounded circular buffer storing up to 60s of temperature history
 * sampled at 0.25s intervals (240 samples max).
 */
export class TemperatureHistory {
  private readonly maxSamples: number;
  private readonly sampleInterval: number;
  private samples: TemperatureSample[] = [];
  private accumulator = 0;

  constructor(
    maxSamples = THERMAL_CONFIG.historyMaxSamples,
    sampleInterval = THERMAL_CONFIG.historySampleInterval,
  ) {
    this.maxSamples = maxSamples;
    this.sampleInterval = sampleInterval;
  }

  public reset(): void {
    this.samples = [];
    this.accumulator = 0;
  }

  public recordIfReady(
    dt: number,
    timestamp: number,
    kilnTemperature: number,
    coreTemperature: number,
    temperatureRate: number,
  ): void {
    this.accumulator += dt;
    if (this.accumulator < this.sampleInterval) {
      return;
    }
    this.accumulator -= this.sampleInterval;

    if (this.samples.length >= this.maxSamples) {
      this.samples.shift();
    }
    this.samples.push({
      timestamp,
      kilnTemperature,
      coreTemperature,
      temperatureRate,
    });
  }

  public getSamples(): readonly TemperatureSample[] {
    return this.samples;
  }

  public getCount(): number {
    return this.samples.length;
  }
}
