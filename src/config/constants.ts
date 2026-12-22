export const GAME_TITLE = 'Bonsai Pyrometer';
export const GAME_VERSION = '0.17.0';
export const GAME_PHASE = 'Phase 17';

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const ASPECT_RATIO = CANVAS_WIDTH / CANVAS_HEIGHT;

export const TARGET_FPS = 60;
export const FIXED_TIMESTEP = 1 / TARGET_FPS;
export const MAX_FRAME_DELTA = 0.1; // 100ms cap to prevent tab-switch jumps

export const TOTAL_LEVELS = 2;

export const PALETTE = {
  midnightJade: '#0B1F1A',
  deepForest: '#12372A',
  emeraldGreen: '#2D6A4F',
  mossGreen: '#6B8E4E',
  walnutBrown: '#6F4E37',
  antiqueBrass: '#C4A35A',
  warmIvory: '#F5E9D3',
  kilnOrange: '#E76F32',
  crimsonRed: '#B83232',
  cherryBlossom: '#E8A9B5',
} as const;
