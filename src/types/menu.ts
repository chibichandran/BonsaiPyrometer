export type MenuScreen =
  | 'main'
  | 'levels'
  | 'how-to-play'
  | 'settings'
  | 'credits';

export interface LevelInfo {
  id: 'level-1' | 'level-2';
  number: number;
  title: string;
  subtitle: string;
  environment: string;
  difficulty: 'Beginner' | 'Advanced';
  description: string;
  plannedFeatures: string[];
  status: 'Available for Preview' | 'LOCKED';
  unlockRequirement?: string;
}

export interface FilamentInfo {
  id: 'red' | 'blue' | 'yellow' | 'green' | 'purple';
  name: string;
  color: string;
  symbol: string;
  effect: string;
}

export interface TemperatureZone {
  range: string;
  label: string;
  color: string;
  description: string;
}

export interface ControlBinding {
  keys: string;
  action: string;
}
