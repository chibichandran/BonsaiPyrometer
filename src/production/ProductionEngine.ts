export type CoreLifecycleState =
  | 'STORED'
  | 'DISPENSING'
  | 'IN_TRANSIT'
  | 'LOADED'
  | 'HEATING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'DELIVERING'
  | 'COLLECTED'
  | 'DESTROYED';

export interface KilnProductionSlot {
  kilnId: string;
  state: CoreLifecycleState;
  progressSeconds: number;
  requiredSeconds: number;
}

export interface ProductionSnapshot {
  initialSupply: number;
  remainingSupply: number;
  activeCores: number;
  inTransit: number;
  chuteACount: number;
  chuteBCount: number;
  collectedTotal: number;
  destroyedCount: number;
  targetCount: number;
}

export class ProductionEngine {
  private readonly initialSupply: number;
  private readonly targetCount: number;
  private readonly processingTime = 4.0; // seconds in optimal range
  private readonly slots = new Map<string, KilnProductionSlot>();

  private remainingSupply: number;
  private chuteACount = 0;
  private chuteBCount = 0;
  private destroyedCount = 0;
  private nextChute: 'A' | 'B' = 'A';

  constructor(
    initialSupply = 20,
    targetCount = 20,
    kilnIds: string[] = ['kiln-a', 'kiln-b'],
  ) {
    this.initialSupply = initialSupply;
    this.targetCount = targetCount;
    this.remainingSupply = initialSupply;
    for (const id of kilnIds) {
      this.slots.set(id, {
        kilnId: id,
        state: 'STORED',
        progressSeconds: 0,
        requiredSeconds: this.processingTime,
      });
    }
  }

  public reset(): void {
    this.remainingSupply = this.initialSupply;
    this.chuteACount = 0;
    this.chuteBCount = 0;
    this.destroyedCount = 0;
    this.nextChute = 'A';
    for (const slot of this.slots.values()) {
      slot.state = 'STORED';
      slot.progressSeconds = 0;
    }
  }

  public loadKiln(kilnId: string): boolean {
    const slot = this.slots.get(kilnId);
    if (!slot || slot.state !== 'STORED' || this.remainingSupply <= 0) {
      return false;
    }
    this.remainingSupply -= 1;
    slot.state = 'LOADED';
    slot.progressSeconds = 0;
    return true;
  }

  public markCoreDestroyed(kilnId: string): void {
    const slot = this.slots.get(kilnId);
    if (!slot || slot.state === 'STORED' || slot.state === 'DESTROYED') {
      return;
    }
    slot.state = 'DESTROYED';
    this.destroyedCount += 1;
  }

  public update(
    dt: number,
    kilnTemperatures: Record<string, number>,
    autoDistribute = true,
  ): void {
    for (const slot of this.slots.values()) {
      if (slot.state === 'STORED' && this.remainingSupply > 0) {
        this.loadKiln(slot.kilnId);
      }

      if (slot.state === 'LOADED' || slot.state === 'PROCESSING') {
        const temp = kilnTemperatures[slot.kilnId] ?? 25;
        if (temp >= 600 && temp <= 750) {
          slot.state = 'PROCESSING';
          slot.progressSeconds += dt;
          if (slot.progressSeconds >= slot.requiredSeconds) {
            slot.state = 'COMPLETED';
            if (autoDistribute) {
              this.deliverToChute(slot.kilnId, this.nextChute);
              this.nextChute = this.nextChute === 'A' ? 'B' : 'A';
            }
          }
        }
      }
    }
  }

  public deliverToChute(kilnId: string, chute: 'A' | 'B'): boolean {
    const slot = this.slots.get(kilnId);
    if (!slot || slot.state !== 'COMPLETED') return false;

    if (chute === 'A') this.chuteACount += 1;
    else this.chuteBCount += 1;

    slot.state = 'STORED';
    slot.progressSeconds = 0;
    return true;
  }

  public readSlot(id: string): KilnProductionSlot {
    const slot = this.slots.get(id);
    if (!slot) throw new Error('Unknown production kiln ' + id);
    return { ...slot };
  }

  public getSnapshot(): ProductionSnapshot {
    let activeCores = 0;
    for (const slot of this.slots.values()) {
      if (
        slot.state !== 'STORED' &&
        slot.state !== 'COLLECTED' &&
        slot.state !== 'DESTROYED'
      ) {
        activeCores += 1;
      }
    }

    return {
      initialSupply: this.initialSupply,
      remainingSupply: this.remainingSupply,
      activeCores,
      inTransit: 0,
      chuteACount: this.chuteACount,
      chuteBCount: this.chuteBCount,
      collectedTotal: this.chuteACount + this.chuteBCount,
      destroyedCount: this.destroyedCount,
      targetCount: this.targetCount,
    };
  }
}
