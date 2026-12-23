import { THERMAL_CONFIG } from './ThermalConfig';
import { TemperatureHistory } from './TemperatureHistory';
import { ThermalWarnings } from './ThermalWarnings';
import { classifyTemperatureZone } from './ThermalZones';
import type {
  KilnOperatingMode,
  KilnThermalSnapshot,
  PowerLevel,
  TemperatureSample,
  ThermalCommand,
} from './ThermalTypes';

export class KilnThermalModel {
  public readonly id: string;
  public readonly name: string;

  private temperature: number = THERMAL_CONFIG.initialKilnTemperature;
  private coreTemperature: number = THERMAL_CONFIG.initialCoreTemperature;
  private targetHeatingRate = 0;
  private actualHeatingRate = 0;
  private targetCoolingRate = 0;
  private actualCoolingRate = 0;
  private operatingMode: KilnOperatingMode = 'IDLE';
  private selectedPower: PowerLevel = 50;
  private lastHeatLoss = 0;
  private lastRate = 0;

  private readonly history = new TemperatureHistory();
  private readonly warnings = new ThermalWarnings();

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
  }

  public reset(): void {
    this.temperature = THERMAL_CONFIG.initialKilnTemperature;
    this.coreTemperature = THERMAL_CONFIG.initialCoreTemperature;
    this.targetHeatingRate = 0;
    this.actualHeatingRate = 0;
    this.targetCoolingRate = 0;
    this.actualCoolingRate = 0;
    this.operatingMode = 'IDLE';
    this.selectedPower = 50;
    this.lastHeatLoss = 0;
    this.lastRate = 0;
    this.history.reset();
    this.warnings.reset();
  }

  public applyTransferDelta(delta: number): void {
    if (!Number.isFinite(delta) || delta === 0) return;
    this.temperature = Math.min(
      Math.max(this.temperature + delta, THERMAL_CONFIG.minTemperature),
      THERMAL_CONFIG.maxTemperature,
    );
  }

  public applyCommand(cmd: ThermalCommand): void {
    if (cmd.type === 'HEAT') {
      this.selectedPower = cmd.power;
      this.targetHeatingRate =
        THERMAL_CONFIG.maxHeatingRate * (cmd.power / 100);
      this.targetCoolingRate = 0;
      this.operatingMode = 'HEATING';
    } else if (cmd.type === 'COOL') {
      this.selectedPower = cmd.power;
      this.targetCoolingRate =
        THERMAL_CONFIG.maxCoolingRate * (cmd.power / 100);
      this.targetHeatingRate = 0;
      this.operatingMode = 'COOLING';
    } else if (cmd.type === 'STOP') {
      this.targetHeatingRate = 0;
      this.targetCoolingRate = 0;
      this.operatingMode = 'IDLE';
    } else if (cmd.type === 'PRESET') {
      if (!Number.isFinite(cmd.temperature)) return;
      const clamped = Math.min(
        Math.max(cmd.temperature, THERMAL_CONFIG.minTemperature),
        THERMAL_CONFIG.maxTemperature,
      );
      this.temperature = clamped;
      this.coreTemperature = clamped;
      this.targetHeatingRate = 0;
      this.actualHeatingRate = 0;
      this.targetCoolingRate = 0;
      this.actualCoolingRate = 0;
      this.operatingMode = 'IDLE';
    }
  }

  public update(dt: number, simTime: number): void {
    if (!Number.isFinite(dt) || dt <= 0) return;

    const heatAlpha =
      1 - Math.exp(-dt / THERMAL_CONFIG.heatingTimeConstant);
    const coolAlpha =
      1 - Math.exp(-dt / THERMAL_CONFIG.coolingTimeConstant);

    this.actualHeatingRate +=
      (this.targetHeatingRate - this.actualHeatingRate) * heatAlpha;
    this.actualCoolingRate +=
      (this.targetCoolingRate - this.actualCoolingRate) * coolAlpha;

    const heatLoss =
      THERMAL_CONFIG.environmentalCoolingCoeff *
      (this.temperature - THERMAL_CONFIG.ambientTemperature);
    const rawRate =
      this.actualHeatingRate - this.actualCoolingRate - heatLoss;

    const nextTemp = Math.min(
      Math.max(
        this.temperature + rawRate * dt,
        THERMAL_CONFIG.minTemperature,
      ),
      THERMAL_CONFIG.maxTemperature,
    );

    this.lastHeatLoss = heatLoss;
    this.lastRate = (nextTemp - this.temperature) / dt;
    this.temperature = nextTemp;

    const coreAlpha = 1 - Math.exp(-dt / THERMAL_CONFIG.coreResponseTime);
    const nextCore =
      this.coreTemperature + (this.temperature - this.coreTemperature) * coreAlpha;
    this.coreTemperature = Math.min(
      Math.max(nextCore, THERMAL_CONFIG.minTemperature),
      THERMAL_CONFIG.maxTemperature,
    );

    this.history.recordIfReady(
      dt,
      simTime,
      this.temperature,
      this.coreTemperature,
      this.lastRate,
    );
  }

  public getHistory(): readonly TemperatureSample[] {
    return this.history.getSamples();
  }

  public getSnapshot(): KilnThermalSnapshot {
    const warn = this.warnings.update(this.temperature);
    return {
      id: this.id,
      name: this.name,
      temperature: this.temperature,
      coreTemperature: this.coreTemperature,
      targetHeatingRate: this.targetHeatingRate,
      actualHeatingRate: this.actualHeatingRate,
      targetCoolingRate: this.targetCoolingRate,
      actualCoolingRate: this.actualCoolingRate,
      heatLoss: this.lastHeatLoss,
      temperatureRate: this.lastRate,
      operatingMode: this.operatingMode,
      selectedPower: this.selectedPower,
      zone: classifyTemperatureZone(this.temperature),
      warningLevel: warn.level,
      warningMessage: warn.message,
      historyCount: this.history.getCount(),
    };
  }
}
