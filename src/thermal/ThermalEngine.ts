import { KilnThermalModel } from './KilnThermalModel';
import { TemperatureSensor } from './TemperatureSensor';
import type {
  KilnThermalSnapshot,
  SensorSnapshot,
  TemperatureSample,
  ThermalCommand,
} from './ThermalTypes';

export class ThermalEngine {
  private readonly kilns = new Map<string, KilnThermalModel>();
  private readonly sensor = new TemperatureSensor();
  private simTime = 0;

  constructor(kilnIds: Array<{ id: string; name: string }> = [
    { id: 'kiln-a', name: 'Kiln A' },
    { id: 'kiln-b', name: 'Kiln B' },
  ]) {
    for (const k of kilnIds) {
      this.kilns.set(k.id, new KilnThermalModel(k.id, k.name));
    }
  }

  public reset(): void {
    this.simTime = 0;
    for (const kiln of this.kilns.values()) {
      kiln.reset();
    }
    this.sensor.reset();
  }

  public applyTransferDelta(kilnId: string, delta: number): void {
    this.kilns.get(kilnId)?.applyTransferDelta(delta);
  }

  public applyCommand(kilnId: string, cmd: ThermalCommand): void {
    this.kilns.get(kilnId)?.applyCommand(cmd);
  }

  public update(dt: number, dockedKilnId: string | null): void {
    this.simTime += dt;
    for (const kiln of this.kilns.values()) {
      kiln.update(dt, this.simTime);
    }

    const dockedKiln = dockedKilnId ? this.kilns.get(dockedKilnId) : undefined;
    const kilnTemp = dockedKiln ? dockedKiln.getSnapshot().temperature : null;
    this.sensor.update(dt, dockedKiln ? dockedKiln.id : null, kilnTemp);
  }

  public getKilnSnapshot(kilnId: string): KilnThermalSnapshot | null {
    return this.kilns.get(kilnId)?.getSnapshot() ?? null;
  }

  public getKilnHistory(kilnId: string): readonly TemperatureSample[] {
    return this.kilns.get(kilnId)?.getHistory() ?? [];
  }

  public getSensorSnapshot(): SensorSnapshot {
    return this.sensor.getSnapshot();
  }
}
