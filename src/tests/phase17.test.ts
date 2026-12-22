import { describe, expect, it } from 'vitest';
import { AudioEngine } from '@/audio/AudioEngine';

describe('Phase 17: Web Audio Engine', () => {
  it('manages volume channels, mute state, and safe headless playback', () => {
    const audio = new AudioEngine();
    audio.setVolumes({ master: 0.5, muted: true });
    expect(audio.getVolumes().master).toBe(0.5);
    expect(audio.getVolumes().muted).toBe(true);
    expect(() => audio.playSfx('match')).not.toThrow();
  });
});
