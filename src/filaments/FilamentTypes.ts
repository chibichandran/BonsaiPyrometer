import type { Vector2 } from '@/environment/EnvironmentTypes';

export type ActiveFilamentColor = 'red' | 'blue' | 'yellow';

export type MatchingPhase =
  | 'IDLE'
  | 'SOURCE_SELECTED'
  | 'SUCCESS_FEEDBACK'
  | 'INVALID_FEEDBACK';

export type KilnEffectMode = 'IDLE' | 'HEATING' | 'COOLING' | 'STABILIZING';

export interface KilnEffectState {
  kilnId: string;
  mode: KilnEffectMode;
  remainingSeconds: number;
}

export interface FilamentNodeRuntime {
  id: string;
  kilnId: string;
  color: ActiveFilamentColor;
  symbol: 'flame' | 'snowflake' | 'stabilize';
  position: Vector2;
  radius: number;
  cooldownRemaining: number;
  cooldownTotal: number;
  available: boolean;
}

export interface ConnectionAnimation {
  from: Vector2;
  to: Vector2;
  colorHex: string;
  valid: boolean;
  elapsed: number;
  duration: number;
}

export interface MatchStatistics {
  evaluatedMatches: number;
  successfulMatches: number;
  incorrectMatches: number;
  redMatches: number;
  blueMatches: number;
  yellowMatches: number;
  currentStreak: number;
  bestStreak: number;
  accuracyPercent: number | null;
  lastMatchSummary: string | null;
}

export interface FilamentHudSnapshot {
  phase: MatchingPhase;
  sourceNodeId: string | null;
  sourceColor: ActiveFilamentColor | null;
  targetKilnId: string | null;
  feedbackMessage: string | null;
  feedbackIsError: boolean;
  kilnAEffect: KilnEffectState;
  kilnBEffect: KilnEffectState;
  stats: MatchStatistics;
}
