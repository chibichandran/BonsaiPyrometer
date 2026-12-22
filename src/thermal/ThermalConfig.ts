export const THERMAL_CONFIG = {
  ambientTemperature: 25,
  initialKilnTemperature: 25,
  initialCoreTemperature: 25,
  minTemperature: 25,
  maxTemperature: 1100,
  optimalMin: 600,
  optimalMax: 750,
  warningThreshold: 750,
  criticalThreshold: 850,
  meltdownThreshold: 950,
  maxHeatingRate: 95, // °C/s
  environmentalCoolingCoeff: 0.075, // 1/s
  maxCoolingRate: 85, // °C/s
  heatingTimeConstant: 1.8, // s
  coolingTimeConstant: 1.2, // s
  coreResponseTime: 4.0, // s
  sensorResponseTime: 0.35, // s
  historyDurationSeconds: 60,
  historySampleInterval: 0.25, // s
  historyMaxSamples: 240,
} as const;
