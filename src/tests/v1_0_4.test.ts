import { describe, expect, it } from 'vitest';
import { AudioEngine } from '@/audio/AudioEngine';
import { AchievementManager } from '@/progression/AchievementManager';
import { createDefaultSave, parseSave, serializeSave } from '@/storage/SaveManager';

describe('v1.0.4: Audio, Saves & Achievements Integration', () => {
  it('syncs audio volumes, save state, and achievements', () => {
    const audio = new AudioEngine();
    audio.setVolumes({ master: 0.6, sfx: 0.5, muted: false });
    expect(audio.getVolumes().master).toBe(0.6);

    const ach = new AchievementManager();
    expect(ach.unlock('first-spark')).toBe(true);

    const save = createDefaultSave();
    save.unlockedAchievements = ['first-spark'];
    const restored = parseSave(serializeSave(save));
    expect(restored.unlockedAchievements).toContain('first-spark');
  });
});
