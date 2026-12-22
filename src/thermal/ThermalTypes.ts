export type ThermalZoneId =
  | 'UNDERHEATED'
  | 'HEATING'
  | 'OPTIMAL'
  | 'WARNING'
  | 'CRITICAL'
  | 'MELTDOWN_THRESHOLD';

export interface ThermalZoneInfo {
  id: ThermalZoneId;
  label: string;
  color: string;
  icon: string;
}

export type KilnOperatingMode = 'IDLE' | 'HEATING' | 'COOLING';

export type PowerLevel = 25 | 50 | 75 | 100;

export type ThermalCommand =
  | { type: 'HEAT'; power: PowerLevel }
  | { type: 'COOL'; power: PowerLevel }
  | { type: 'STOP' }
  | { type: 'PRESET'; temperature: number };

export interface TemperatureSample {
  timestamp: number;
  kilnTemperature: number;
  coreTemperature: number;
  temperatureRate: number;
}

export type WarningLevel = 'NONE' | 'WARNING' | 'CRITICAL' | 'MELTDOWN';

export interface KilnThermalSnapshot {
  id: string;
  name: string;
  temperature: number;
  coreTemperature: number;
  targetHeatingRate: number;
  actualHeatingRate: number;
  targetCoolingRate: number;
  actualCoolingRate: number;
  heatLoss: number;
  temperatureRate: number;
  operatingMode: KilnOperatingMode;
  selectedPower: PowerLevel;
  zone: ThermalZoneInfo;
  warningLevel: WarningLevel;
  warningMessage: string | null;
  historyCount: number;
}

export interface SensorSnapshot {
  connectedKilnId: string | null;
  temperature: number | null;
  isLive: boolean;
  isHold: boolean;
  zone: ThermalZoneInfo | null;
}
