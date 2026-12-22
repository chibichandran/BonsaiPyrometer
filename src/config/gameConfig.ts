import {
  ASPECT_RATIO,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  FIXED_TIMESTEP,
  GAME_PHASE,
  GAME_TITLE,
  GAME_VERSION,
  MAX_FRAME_DELTA,
  TARGET_FPS,
  TOTAL_LEVELS,
} from './constants';
import type { GameConfig } from '@/types/game';

export const gameConfig: GameConfig = {
  title: GAME_TITLE,
  version: GAME_VERSION,
  phase: GAME_PHASE,
  canvasWidth: CANVAS_WIDTH,
  canvasHeight: CANVAS_HEIGHT,
  aspectRatio: ASPECT_RATIO,
  targetFps: TARGET_FPS,
  fixedTimestep: FIXED_TIMESTEP,
  maxFrameDelta: MAX_FRAME_DELTA,
  totalLevels: TOTAL_LEVELS,
};
