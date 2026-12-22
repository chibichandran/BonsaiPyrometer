export type CoreCondition =
  | 'Intact'
  | 'Warm'
  | 'Stressed'
  | 'Damaged'
  | 'Critical'
  | 'Destroyed';

export interface CoreIntegritySnapshot {
  id: string;
  kilnId: string;
  health: number;
  maxHealth: number;
  thermalStress: number;
  crackSeverity: number;
  exposureDuration: number;
  meltdownCountdown: number | null;
  condition: CoreCondition;
}

export class CoreIntegrityModel {
  public readonly id: string;
  public readonly kilnId: string;
  public readonly maxHealth = 100;

  private health = 100;
  private thermalStress = 0;
  private exposureDuration = 0;
  private meltdownTimer = 3.0;
  private destroyed = false;

  constructor(id: string, kilnId: string) {
    this.id = id;
    this.kilnId = kilnId;
  }

  public reset(): void {
    this.health = this.maxHealth;
    this.thermalStress = 0;
    this.exposureDuration = 0;
    this.meltdownTimer = 3.0;
    this.destroyed = false;
  }

  public update(dt: number, coreTemperature: number): boolean {
    if (this.destroyed || dt <= 0) {
      return this.destroyed;
    }

    if (coreTemperature >= 950) {
      this.exposureDuration += dt;
      this.meltdownTimer = Math.max(0, this.meltdownTimer - dt);
      this.health = Math.max(0, this.health - 18 * dt);
      this.thermalStress = Math.min(100, this.thermalStress + 30 * dt);
      if (this.meltdownTimer <= 0 || this.health <= 0) {
        this.health = 0;
        this.destroyed = true;
      }
    } else if (coreTemperature > 850) {
      this.exposureDuration += dt;
      this.meltdownTimer = Math.min(3.0, this.meltdownTimer + dt * 0.5);
      const excess = coreTemperature - 850;
      this.health = Math.max(0, this.health - (2 + excess * 0.08) * dt);
      this.thermalStress = Math.min(100, this.thermalStress + 20 * dt);
      if (this.health <= 0) {
        this.destroyed = true;
      }
    } else if (coreTemperature > 750) {
      this.meltdownTimer = Math.min(3.0, this.meltdownTimer + dt);
      this.thermalStress = Math.min(100, this.thermalStress + 15 * dt);
    } else {
      this.meltdownTimer = Math.min(3.0, this.meltdownTimer + dt);
      this.thermalStress = Math.max(0, this.thermalStress - 12 * dt);
    }

    return this.destroyed;
  }

  public getCondition(coreTemperature: number): CoreCondition {
    if (this.destroyed || this.health <= 0) return 'Destroyed';
    if (this.health < 35 || coreTemperature >= 950) return 'Critical';
    if (this.health < 75) return 'Damaged';
    if (this.thermalStress > 25) return 'Stressed';
    if (coreTemperature >= 400) return 'Warm';
    return 'Intact';
  }

  public getSnapshot(coreTemperature: number): CoreIntegritySnapshot {
    return {
      id: this.id,
      kilnId: this.kilnId,
      health: this.health,
      maxHealth: this.maxHealth,
      thermalStress: this.thermalStress,
      crackSeverity: Math.round(100 - this.health),
      exposureDuration: this.exposureDuration,
      meltdownCountdown: coreTemperature >= 950 ? this.meltdownTimer : null,
      condition: this.getCondition(coreTemperature),
    };
  }
}
