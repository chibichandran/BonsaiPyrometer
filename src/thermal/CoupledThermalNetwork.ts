import { ThermalEngine } from './ThermalEngine';

export interface ThermalLink {
  a: string;
  b: string;
  couplingCoefficient: number; // 1/s
}

export class CoupledThermalNetwork {
  public readonly engine: ThermalEngine;
  private readonly links: ThermalLink[];

  constructor(
    links: ThermalLink[] = [
      { a: 'kiln-a', b: 'kiln-b', couplingCoefficient: 0.02 },
      { a: 'kiln-a', b: 'kiln-c', couplingCoefficient: 0.02 },
      { a: 'kiln-b', b: 'kiln-d', couplingCoefficient: 0.02 },
      { a: 'kiln-c', b: 'kiln-d', couplingCoefficient: 0.02 },
    ],
  ) {
    this.engine = new ThermalEngine([
      { id: 'kiln-a', name: 'Kiln A' },
      { id: 'kiln-b', name: 'Kiln B' },
      { id: 'kiln-c', name: 'Kiln C' },
      { id: 'kiln-d', name: 'Kiln D' },
    ]);
    this.links = links;
  }

  public update(dt: number, dockedKilnId: string | null): void {
    // 1. Update base thermal models
    this.engine.update(dt, dockedKilnId);

    // 2. Snapshot temperatures before symmetric pairwise transfer
    const temps: Record<string, number> = {};
    for (const id of ['kiln-a', 'kiln-b', 'kiln-c', 'kiln-d']) {
      temps[id] = this.engine.getKilnSnapshot(id)?.temperature ?? 25;
    }

    const deltas: Record<string, number> = {
      'kiln-a': 0,
      'kiln-b': 0,
      'kiln-c': 0,
      'kiln-d': 0,
    };

    for (const link of this.links) {
      const ta = temps[link.a];
      const tb = temps[link.b];
      const transfer = link.couplingCoefficient * (tb - ta) * dt;
      deltas[link.a] += transfer;
      deltas[link.b] -= transfer;
    }

    for (const id of ['kiln-a', 'kiln-b', 'kiln-c', 'kiln-d']) {
      if (Math.abs(deltas[id]) > 0.0001) {
        this.engine.applyCommand(id, {
          type: 'PRESET',
          temperature: temps[id] + deltas[id],
        });
      }
    }
  }
}
