# Thermal Simulation System (`v0.6.0`)

## 1. Architecture
- **`ThermalEngine`** (`src/thermal/ThermalEngine.ts`): Deterministic fixed-timestep (`1/60` s) coordinator for `kiln-a`, `kiln-b`, and `TemperatureSensor`.
- **`KilnThermalModel`** (`src/thermal/KilnThermalModel.ts`): Independent kiln & ceramic core thermal state, first-order heating/cooling inertia, Newton-style environmental heat loss, and bounded 60s `TemperatureHistory`.
- **`ThermalZones`** (`src/thermal/ThermalZones.ts`): Centralized classification (`UNDERHEATED`, `HEATING`, `OPTIMAL`, `WARNING`, `CRITICAL`, `MELTDOWN_THRESHOLD`).
- **`ThermalWarnings`** (`src/thermal/ThermalWarnings.ts`): Hysteresis-protected warning state (`WARNING`, `CRITICAL`, `MELTDOWN`).

## 2. Equations
- `actualHeat += (targetHeat - actualHeat) * (1 - exp(-dt / 1.8))`
- `actualCooling += (targetCooling - actualCooling) * (1 - exp(-dt / 1.2))`
- `heatLoss = 0.075 * (T - 25)`
- `Tnext = clamp(T + (actualHeat - actualCooling - heatLoss) * dt, 25, 1100)`
- `coreTemp += (Tnext - coreTemp) * (1 - exp(-dt / 4.0))`

## 3. Thermal Preview Controls
Dock to Kiln A or Kiln B and press `E` to open `ThermalControlPanel` (`25% / 50% / 75% / 100%` power, `HEAT`, `COOL`, `STOP`, live `TemperatureGraph`).
