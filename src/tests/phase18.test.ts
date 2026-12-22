import { describe, expect, it } from 'vitest';
import {
  createDefaultSave,
  parseSave,
  serializeSave,
} from '@/storage/SaveManager';
import { AchievementManager } from '@/progression/AchievementManager';

describe('Phase 18: Saves & Achievements', () => {
  it('serializes valid saves and recovers safely from corrupted JSON', () => {
    const save = createDefaultSave();
    save.unlockedLevel2 = true;
    save.level1BestScore = 95;

    const restored = parseSave(serializeSave(save));
    expect(restored.unlockedLevel2).toBe(true);
    expect(restored.level1BestScore).toBe(95);

    const corrupted = parseSave('{invalid_json');
    expect(corrupted.unlockedLevel2).toBe(false);
    expect(corrupted.level1BestScore).toBe(0);
  });

  it('registers 20 achievements and unlocks by ID', () => {
    const mgr = new AchievementManager();
    expect(mgr.getAll().length).toBe(20);
    expect(mgr.unlock('first-spark')).toBe(true);
    expect(mgr.unlock('first-spark')).toBe(false);
  });
});
