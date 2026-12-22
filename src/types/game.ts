export type EngineStatus = 'idle' | 'running' | 'paused' | 'destroyed';

export type SceneId =
  | 'BootScene'
  | 'MainMenuScene'
  | 'SilentTerraceScene'
  | 'EntangledGardenScene'
  | 'LevelSelectionScene'
  | 'Level1Scene'
  | 'Level2Scene'
  | 'PauseScene'
  | 'GameOverScene'
  | 'VictoryScene'
  | 'ResultsScene';

export interface CanvasDimensions {
  logicalWidth: number;
  logicalHeight: number;
  displayWidth: number;
  displayHeight: number;
  dpr: number;
  scale: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface GameConfig {
  title: string;
  version: string;
  phase: string;
  canvasWidth: number;
  canvasHeight: number;
  aspectRatio: number;
  targetFps: number;
  fixedTimestep: number;
  maxFrameDelta: number;
  totalLevels: number;
}

export interface GameStateSnapshot {
  status: EngineStatus;
  currentScene: SceneId | null;
  reducedMotion: boolean;
}

export interface IScene {
  readonly id: SceneId;
  enter(): void;
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D): void;
  exit(): void;
  destroy(): void;
}
