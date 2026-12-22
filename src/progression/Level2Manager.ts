import { ChuteBalancer } from '@/production/ChuteBalancer';

export interface Level2ScoreBreakdown {
  thermalManagement: number; // 25
  productionEfficiency: number; // 20
  chuteBalance: number; // 20
  matchingAccuracy: number; // 15
  corePreservation: number; // 10
  branchManagement: number; // 5
  remainingTimeBonus: number; // 5
  total: number;
  stars: 0 | 1 | 2 | 3;
}

export class Level2Timer {
  private remainingSeconds = 360; // 6 minutes

  public reset(): void {
    this.remainingSeconds = 360;
  }

  public update(dt: number, paused: boolean): void {
    if (paused || dt <= 0) return;
    this.remainingSeconds = Math.max(0, this.remainingSeconds - dt);
  }

  public getRemainingSeconds(): number {
    return this.remainingSeconds;
  }

  public isExpired(): boolean {
    return this.remainingSeconds <= 0;
  }

  public getWarningState(): 'NONE' | '60S' | '30S' {
    if (this.remainingSeconds <= 30) return '30S';
    if (this.remainingSeconds <= 60) return '60S';
    return 'NONE';
  }
}

export function evaluateLevel2Victory(params: {
  chuteA: number;
  chuteB: number;
  meltdown: boolean;
  remainingSeconds: number;
}): boolean {
  const total = params.chuteA + params.chuteB;
  return (
    total >= 50 &&
    ChuteBalancer.isWithinBalanceLimit(params.chuteA, params.chuteB) &&
    !params.meltdown &&
    params.remainingSeconds > 0
  );
}

export function calculateLevel2Score(params: {
  optimalTimeRatio: number;
  deliveredCores: number;
  chuteA: number;
  chuteB: number;
  accuracyPercent: number;
  averageCoreHealth: number;
  prunedCount: number;
  remainingSeconds: number;
}): Level2ScoreBreakdown {
  const thermalManagement = Math.round(params.optimalTimeRatio * 25);
  const productionEfficiency = Math.round(
    Math.min(1, params.deliveredCores / 50) * 20,
  );
  const imbalance = ChuteBalancer.getImbalancePercent(
    params.chuteA,
    params.chuteB,
  );
  const chuteBalance = Math.round(Math.max(0, 1 - imbalance / 20) * 20);
  const matchingAccuracy = Math.round((params.accuracyPercent / 100) * 15);
  const corePreservation = Math.round((params.averageCoreHealth / 100) * 10);
  const branchManagement = Math.min(5, params.prunedCount);
  const remainingTimeBonus = params.remainingSeconds >= 60 ? 5 : 2;

  const total =
    thermalManagement +
    productionEfficiency +
    chuteBalance +
    matchingAccuracy +
    corePreservation +
    branchManagement +
    remainingTimeBonus;

  const stars: 0 | 1 | 2 | 3 =
    total >= 90 ? 3 : total >= 75 ? 2 : total >= 60 ? 1 : 0;

  return {
    thermalManagement,
    productionEfficiency,
    chuteBalance,
    matchingAccuracy,
    corePreservation,
    branchManagement,
    remainingTimeBonus,
    total,
    stars,
  };
}
