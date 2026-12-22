export interface DisplaySettings {
  fullscreen: boolean;
  particles: boolean;
  reducedMotion: boolean;
  ambientAnimations: boolean;
}

export interface AudioSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
}

export interface GameSettings {
  display: DisplaySettings;
  audio: AudioSettings;
}

export const DEFAULT_SETTINGS: GameSettings = {
  display: {
    fullscreen: false,
    particles: true,
    reducedMotion: false,
    ambientAnimations: true,
  },
  audio: {
    masterVolume: 80,
    musicVolume: 70,
    sfxVolume: 85,
    muted: false,
  },
};
