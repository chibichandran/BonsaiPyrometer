export const FILAMENT_CONFIG = {
  red: {
    colorHex: '#E34B3F',
    label: 'Red',
    effectDuration: 11, // s
    cooldownDuration: 3, // s
    power: 100 as const,
  },
  blue: {
    colorHex: '#4599DC',
    label: 'Blue',
    effectDuration: 4, // s
    cooldownDuration: 3, // s
    power: 75 as const,
  },
  yellow: {
    colorHex: '#E8C34A',
    label: 'Yellow',
    effectDuration: 25, // s
    cooldownDuration: 4, // s
    targetTemperature: 675,
    activationMin: 600,
    activationMax: 750,
    proportionalGain: 0.35, // 1/s
  },
  connectionAnimDuration: 0.75, // s
  feedbackDuration: 3.5, // s
} as const;
