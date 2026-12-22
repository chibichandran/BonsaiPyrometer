export type RuntimeState =
  | 'BOOT'
  | 'MAIN_MENU'
  | 'LEVEL_SELECTION'
  | 'TERRACE_PREVIEW'
  | 'INSPECTION'
  | 'PAUSED'
  | 'SETTINGS';

const VALID_TRANSITIONS: Record<RuntimeState, readonly RuntimeState[]> = {
  BOOT: ['MAIN_MENU'],
  MAIN_MENU: ['LEVEL_SELECTION', 'SETTINGS'],
  LEVEL_SELECTION: ['MAIN_MENU', 'TERRACE_PREVIEW'],
  TERRACE_PREVIEW: ['INSPECTION', 'PAUSED', 'LEVEL_SELECTION', 'MAIN_MENU'],
  INSPECTION: ['TERRACE_PREVIEW', 'PAUSED'],
  PAUSED: ['TERRACE_PREVIEW', 'SETTINGS', 'LEVEL_SELECTION', 'MAIN_MENU'],
  SETTINGS: ['MAIN_MENU', 'PAUSED'],
};

export function canTransitionState(
  from: RuntimeState,
  to: RuntimeState,
): boolean {
  return VALID_TRANSITIONS[from].includes(to);
}
