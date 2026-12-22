export interface Level1ScoreBreakdown {
  temperatureManagement: number; // max 30
  matchingAccuracy: number; // max 20
  productionEfficiency: number; // max 20
  corePreservation: number; // max 15
  branchManagement: number; // max 10
  completionEfficiency: number; // max 5
  total: number;
  stars: 0 | 1 | 2 | 3;
  rankTitle: string;
}

export function calculateLevel1Score(params: {
  optimalTimeRatio: number;
  accuracyPercent: number;
  deliveredCores: number;
  targetCores: number;
  averageCoreHealth: number;
  prunedCount: number;
  elapsedSeconds: number;
}): Level1ScoreBreakdown {
  const temperatureManagement = Math.round(
    Math.min(1, Math.max(0, params.optimalTimeRatio)) * 30,
  );
  const matchingAccuracy = Math.round(
    (Math.min(100, Math.max(0, params.accuracyPercent)) / 100) * 20,
  );
  const productionEfficiency = Math.round(
    Math.min(1, params.deliveredCores / Math.max(1, params.targetCores)) * 20,
  );
  const corePreservation = Math.round(
    (Math.min(100, Math.max(0, params.averageCoreHealth)) / 100) * 15,
  );
  const branchManagement = Math.min(10, params.prunedCount * 2 + 4);
  const completionEfficiency = params.elapsedSeconds <= 240 ? 5 : 3;

  const total =
    temperatureManagement +
    matchingAccuracy +
    productionEfficiency +
    corePreservation +
    branchManagement +
    completionEfficiency;

  let stars: 0 | 1 | 2 | 3 = 0;
  let rankTitle = 'Apprentice';
  if (total >= 90) {
    stars = 3;
    rankTitle = 'Grand Bonsai Master';
  } else if (total >= 75) {
    stars = 2;
    rankTitle = 'Master Artisan';
  } else if (total >= 60) {
    stars = 1;
    rankTitle = 'Skilled Gardener';
  }

  return {
    temperatureManagement,
    matchingAccuracy,
    productionEfficiency,
    corePreservation,
    branchManagement,
    completionEfficiency,
    total,
    stars,
    rankTitle,
  };
}
