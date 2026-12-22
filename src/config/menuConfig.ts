import type {
  ControlBinding,
  FilamentInfo,
  LevelInfo,
  TemperatureZone,
} from '@/types/menu';

export const LEVELS: LevelInfo[] = [
  {
    id: 'level-1',
    number: 1,
    title: 'THE SILENT TERRACE',
    subtitle: 'Level 1',
    environment: 'Peaceful Japanese bonsai garden at sunrise.',
    difficulty: 'Beginner',
    description:
      'Learn to control kiln temperatures, match colored filaments and protect fragile ceramic cores in a peaceful bonsai terrace.',
    plannedFeatures: [
      '2 kiln zones.',
      '6 filament nodes.',
      'Guided tutorial.',
      'Basic branch pruning.',
      'Automatic supply balancing.',
      'Production target of 20 ceramic cores.',
    ],
    status: 'Available for Preview',
  },
  {
    id: 'level-2',
    number: 2,
    title: 'THE ENTANGLED GARDEN',
    subtitle: 'Level 2',
    environment: 'A mysterious evening garden illuminated by lanterns.',
    difficulty: 'Advanced',
    description:
      'Manage interconnected kilns, balance competing output chutes and prevent rapidly growing branches from overwhelming the machinery.',
    plannedFeatures: [
      '4 kiln zones.',
      '12 filament nodes.',
      'Advanced thermal interactions.',
      'Dynamic branch growth.',
      'Manual supply balancing.',
      'Production target of 50 ceramic cores.',
    ],
    status: 'LOCKED',
    unlockRequirement: 'Complete The Silent Terrace to unlock.',
  },
];

export const FILAMENTS: FilamentInfo[] = [
  {
    id: 'red',
    name: 'Crimson Filament',
    color: '#B83232',
    symbol: '▲',
    effect: 'Increases kiln temperature.',
  },
  {
    id: 'blue',
    name: 'Cobalt Filament',
    color: '#3B7EA1',
    symbol: '▼',
    effect: 'Reduces kiln temperature.',
  },
  {
    id: 'yellow',
    name: 'Amber Filament',
    color: '#D4A037',
    symbol: '◆',
    effect: 'Stabilizes temperature fluctuations.',
  },
  {
    id: 'green',
    name: 'Jade Filament',
    color: '#2D6A4F',
    symbol: '✦',
    effect: 'Removes overgrown branch knots.',
  },
  {
    id: 'purple',
    name: 'Iris Filament',
    color: '#7B4B94',
    symbol: '◈',
    effect: 'Controls supply distribution.',
  },
];

export const TEMPERATURE_ZONES: TemperatureZone[] = [
  {
    range: 'Below 400°C',
    label: 'Underheated',
    color: '#4A7C9B',
    description: 'Kiln is too cold for ceramic core firing.',
  },
  {
    range: '400°C to below 600°C',
    label: 'Heating',
    color: '#C4A35A',
    description: 'Temperature is rising toward the firing window.',
  },
  {
    range: '600°C to 750°C',
    label: 'Optimal',
    color: '#6B8E4E',
    description: 'Ideal thermal equilibrium for stable production.',
  },
  {
    range: 'Above 750°C to 850°C',
    label: 'Warning',
    color: '#E76F32',
    description: 'Elevated heat; monitor fragile cores closely.',
  },
  {
    range: 'Above 850°C to below 950°C',
    label: 'Critical',
    color: '#D14B28',
    description: 'Dangerous thermal stress; cool immediately.',
  },
  {
    range: '950°C and above',
    label: 'Core meltdown',
    color: '#B83232',
    description: 'Catastrophic overheating; ceramic core fractures.',
  },
];

export const PLANNED_CONTROLS: ControlBinding[] = [
  { keys: 'WASD / Arrow Keys', action: 'Move pyrometer' },
  { keys: 'Mouse', action: 'Aim and select' },
  { keys: 'Left Click', action: 'Match filament' },
  { keys: 'Right Click', action: 'Cancel selection' },
  { keys: 'E', action: 'Inspect kiln' },
  { keys: 'Space', action: 'Prune branch' },
  { keys: 'Q', action: 'Redirect supply left' },
  { keys: 'F', action: 'Redirect supply right' },
  { keys: '1–4', action: 'Select kiln' },
  { keys: 'P / Escape', action: 'Pause' },
  { keys: 'R', action: 'Restart' },
];
