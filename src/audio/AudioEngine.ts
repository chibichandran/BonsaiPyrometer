export type SoundEffectId =
  | 'hover'
  | 'select'
  | 'dock'
  | 'match'
  | 'error'
  | 'prune'
  | 'warning'
  | 'meltdown'
  | 'victory';

export interface AudioVolumes {
  master: number; // 0-1
  music: number;
  sfx: number;
  ambient: number;
  muted: boolean;
}

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private volumes: AudioVolumes = {
    master: 0.8,
    music: 0.7,
    sfx: 0.85,
    ambient: 0.6,
    muted: false,
  };

  public unlock(): void {
    if (typeof window === 'undefined' || this.ctx) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtx) {
      this.ctx = new AudioCtx();
    }
  }

  public setVolumes(next: Partial<AudioVolumes>): void {
    this.volumes = { ...this.volumes, ...next };
  }

  public getVolumes(): AudioVolumes {
    return { ...this.volumes };
  }

  public playSfx(id: SoundEffectId): void {
    if (this.volumes.muted || !this.ctx) return;
    const gainValue = this.volumes.master * this.volumes.sfx * 0.15;
    if (gainValue <= 0.001) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const freqMap: Record<SoundEffectId, number> = {
      hover: 520,
      select: 660,
      dock: 440,
      match: 780,
      error: 210,
      prune: 340,
      warning: 880,
      meltdown: 140,
      victory: 980,
    };

    osc.type = id === 'error' || id === 'meltdown' ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(freqMap[id], now);
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }
}
