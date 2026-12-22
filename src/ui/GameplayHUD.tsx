import { LEVEL1_PREVIEW_HUD } from '@/config/level1Config';
import type { PyrometerHudStatus } from '@/pyrometer/PyrometerTypes';

interface GameplayHUDProps {
  onPause: () => void;
  contextText: string;
  pyrometerHud: PyrometerHudStatus;
}

export function GameplayHUD({
  onPause,
  contextText,
  pyrometerHud,
}: GameplayHUDProps) {
  return (
    <div className="hud-overlay" aria-label="Environment Preview HUD">
      {/* Top Bar */}
      <header className="hud-top-bar">
        <div className="hud-panel hud-panel--left">
          <span className="hud-eyebrow">{LEVEL1_PREVIEW_HUD.levelLabel}</span>
          <strong className="hud-title">{LEVEL1_PREVIEW_HUD.levelTitle}</strong>
        </div>

        <div className="hud-top-center">
          <div className="hud-panel hud-kiln-pill">
            <span className="hud-eyebrow">KILN A</span>
            <strong className="hud-temp">{LEVEL1_PREVIEW_HUD.kilnATemp}°C</strong>
          </div>
          <div className="hud-panel hud-kiln-pill">
            <span className="hud-eyebrow">PYROMETER</span>
            <strong className="hud-value">
              {pyrometerHud.rangeStatus.replace('_', ' ')} • {pyrometerHud.targetName}
              {pyrometerHud.distancePx !== null ? ` (${pyrometerHud.distancePx}px)` : ''}
            </strong>
          </div>
          <div className="hud-panel hud-kiln-pill">
            <span className="hud-eyebrow">KILN B</span>
            <strong className="hud-temp">{LEVEL1_PREVIEW_HUD.kilnBTemp}°C</strong>
          </div>
        </div>

        <div className="hud-top-right">
          <div className="hud-panel">
            <span className="hud-eyebrow">PRODUCTION</span>
            <strong className="hud-value">
              {LEVEL1_PREVIEW_HUD.productionCurrent} / {LEVEL1_PREVIEW_HUD.productionTarget}
            </strong>
          </div>
          <button
            type="button"
            className="brass-btn hud-pause-btn"
            onClick={onPause}
            aria-label="Pause Preview"
          >
            Pause
          </button>
        </div>
      </header>

      {/* Bottom Status Bar */}
      <footer className="hud-bottom-bar">
        <div className="hud-legend">
          <span className="hud-legend-item">
            <span className="hud-dot hud-dot--red" aria-hidden="true" /> ▲ Heat
          </span>
          <span className="hud-legend-item">
            <span className="hud-dot hud-dot--blue" aria-hidden="true" /> ❄ Cool
          </span>
          <span className="hud-legend-item">
            <span className="hud-dot hud-dot--yellow" aria-hidden="true" /> ◆ Stabilize
          </span>
        </div>

        <div className="hud-context-pill" aria-live="polite">
          {pyrometerHud.precisionMode ? '[PRECISION] ' : ''}
          {contextText}
        </div>

        <div className="hud-status-counters">
          <span>
            Supply: {LEVEL1_PREVIEW_HUD.supplyCurrent}/{LEVEL1_PREVIEW_HUD.supplyMax}
          </span>
          <span>A: {String(LEVEL1_PREVIEW_HUD.chuteACount).padStart(2, '0')}</span>
          <span>B: {String(LEVEL1_PREVIEW_HUD.chuteBCount).padStart(2, '0')}</span>
        </div>

        <div className="hud-preview-badge">
          Pyrometer Preview • Esc / P Pause
        </div>
      </footer>
    </div>
  );
}
