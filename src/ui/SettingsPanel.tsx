import { useState } from 'react';
import { DEFAULT_SETTINGS, type GameSettings } from '@/types/settings';
import { Toggle } from './components/Toggle';
import { Slider } from './components/Slider';

interface SettingsPanelProps {
  settings: GameSettings;
  fullscreenSupported: boolean;
  onApply: (next: GameSettings) => void;
  onBack: () => void;
}

export function SettingsPanel({
  settings,
  fullscreenSupported,
  onApply,
  onBack,
}: SettingsPanelProps) {
  const [draft, setDraft] = useState<GameSettings>(settings);

  const handleApply = () => {
    onApply(draft);
    onBack();
  };

  const handleRestoreDefaults = () => {
    setDraft(DEFAULT_SETTINGS);
  };

  return (
    <section className="panel-overlay" aria-label="Settings">
      <div className="panel-container">
        <header className="panel-header">
          <div>
            <p className="panel-eyebrow">INSTRUMENT CALIBRATION</p>
            <h2 className="panel-title">SETTINGS</h2>
          </div>
          <button
            type="button"
            className="brass-btn brass-btn--secondary"
            onClick={onBack}
          >
            Back to Main Menu
          </button>
        </header>

        <div className="settings-sections">
          <div className="settings-group">
            <h3 className="settings-group__title">DISPLAY</h3>
            <Toggle
              id="setting-fullscreen"
              label="Fullscreen Mode"
              description={
                fullscreenSupported
                  ? 'Toggle browser fullscreen presentation.'
                  : 'Fullscreen is not supported in this browser environment.'
              }
              checked={draft.display.fullscreen}
              disabled={!fullscreenSupported}
              onChange={(val) =>
                setDraft((s) => ({
                  ...s,
                  display: { ...s.display, fullscreen: val },
                }))
              }
            />
            <Toggle
              id="setting-particles"
              label="Particle Effects"
              description="Cherry blossom petals, kiln embers, and fireflies."
              checked={draft.display.particles}
              onChange={(val) =>
                setDraft((s) => ({
                  ...s,
                  display: { ...s.display, particles: val },
                }))
              }
            />
            <Toggle
              id="setting-reduced-motion"
              label="Reduced Motion"
              description="Minimize ambient movement and screen transitions."
              checked={draft.display.reducedMotion}
              onChange={(val) =>
                setDraft((s) => ({
                  ...s,
                  display: { ...s.display, reducedMotion: val },
                }))
              }
            />
            <Toggle
              id="setting-ambient"
              label="Ambient Animations"
              description="Lantern flicker, drifting mist, and subtle foliage sway."
              checked={draft.display.ambientAnimations}
              onChange={(val) =>
                setDraft((s) => ({
                  ...s,
                  display: { ...s.display, ambientAnimations: val },
                }))
              }
            />
          </div>

          <div className="settings-group">
            <h3 className="settings-group__title">AUDIO</h3>
            <p className="settings-audio-note">
              Audio playback will be introduced in Phase 17. Controls below
              update session preferences.
            </p>
            <Slider
              id="setting-master-vol"
              label="Master Volume"
              value={draft.audio.masterVolume}
              disabled={draft.audio.muted}
              onChange={(val) =>
                setDraft((s) => ({
                  ...s,
                  audio: { ...s.audio, masterVolume: val },
                }))
              }
            />
            <Slider
              id="setting-music-vol"
              label="Music Volume"
              value={draft.audio.musicVolume}
              disabled={draft.audio.muted}
              onChange={(val) =>
                setDraft((s) => ({
                  ...s,
                  audio: { ...s.audio, musicVolume: val },
                }))
              }
            />
            <Slider
              id="setting-sfx-vol"
              label="Sound Effects Volume"
              value={draft.audio.sfxVolume}
              disabled={draft.audio.muted}
              onChange={(val) =>
                setDraft((s) => ({
                  ...s,
                  audio: { ...s.audio, sfxVolume: val },
                }))
              }
            />
            <Toggle
              id="setting-mute"
              label="Mute Audio"
              checked={draft.audio.muted}
              onChange={(val) =>
                setDraft((s) => ({
                  ...s,
                  audio: { ...s.audio, muted: val },
                }))
              }
            />
          </div>
        </div>

        <footer className="panel-footer">
          <button
            type="button"
            className="brass-btn brass-btn--secondary"
            onClick={handleRestoreDefaults}
          >
            Restore Defaults
          </button>
          <div className="panel-footer__nav">
            <button
              type="button"
              className="brass-btn brass-btn--secondary"
              onClick={onBack}
            >
              Cancel
            </button>
            <button
              type="button"
              className="brass-btn"
              onClick={handleApply}
            >
              Apply Settings
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
