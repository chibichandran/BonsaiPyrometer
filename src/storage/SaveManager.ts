export const SAVE_SCHEMA_VERSION = 1;
const SAVE_KEY = 'bonsai_pyrometer_save_v1';

export interface SaveData {
  schemaVersion: number;
  unlockedLevel2: boolean;
  level1BestScore: number;
  level2BestScore: number;
  unlockedAchievements: string[];
  lastSavedAt: string;
}

export function createDefaultSave(): SaveData {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    unlockedLevel2: false,
    level1BestScore: 0,
    level2BestScore: 0,
    unlockedAchievements: [],
    lastSavedAt: new Date().toISOString(),
  };
}

export function serializeSave(data: SaveData): string {
  return JSON.stringify(data);
}

export function parseSave(raw: string | null): SaveData {
  if (!raw) return createDefaultSave();
  try {
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      parsed.schemaVersion !== SAVE_SCHEMA_VERSION
    ) {
      return createDefaultSave();
    }
    return {
      schemaVersion: SAVE_SCHEMA_VERSION,
      unlockedLevel2: Boolean(parsed.unlockedLevel2),
      level1BestScore:
        typeof parsed.level1BestScore === 'number' &&
        Number.isFinite(parsed.level1BestScore)
          ? Math.max(0, Math.min(100, parsed.level1BestScore))
          : 0,
      level2BestScore:
        typeof parsed.level2BestScore === 'number' &&
        Number.isFinite(parsed.level2BestScore)
          ? Math.max(0, Math.min(100, parsed.level2BestScore))
          : 0,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements.filter((x) => typeof x === 'string')
        : [],
      lastSavedAt:
        typeof parsed.lastSavedAt === 'string'
          ? parsed.lastSavedAt
          : new Date().toISOString(),
    };
  } catch {
    return createDefaultSave();
  }
}

export function saveToStorage(data: SaveData): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(SAVE_KEY, serializeSave(data));
    return true;
  } catch {
    return false;
  }
}

export function loadFromStorage(): SaveData {
  if (typeof localStorage === 'undefined') return createDefaultSave();
  try {
    return parseSave(localStorage.getItem(SAVE_KEY));
  } catch {
    return createDefaultSave();
  }
}
