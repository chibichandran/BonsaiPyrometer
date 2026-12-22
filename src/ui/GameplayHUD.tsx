import { GAME_VERSION } from '@/config/constants';
import { LEVEL1_PREVIEW_HUD } from '@/config/level1Config';
import type { FilamentHudSnapshot } from '@/filaments/FilamentTypes';
import type { PyrometerHudStatus } from '@/pyrometer/PyrometerTypes';
import type { KilnThermalSnapshot, SensorSnapshot } from '@/thermal/ThermalTypes';
import type { ProductionSnapshot } from '@/production/ProductionEngine';

interface GameplayHUDProps {
  onPause: () => void;
  contextText: string;
  pyrometerHud: PyrometerHudStatus;
  kilnA: KilnThermalSnapshot;
  kilnB: KilnThermalSnapshot;
  sensor: SensorSnapshot;
  filamentHud: FilamentHudSnapshot;
  productionHud: ProductionSnapshot;
}

export function GameplayHUD({
  onPause,
  contextText,
  pyrometerHud,
  kilnA,
  kilnB,
  sensor,
  filamentHud,
  productionHud,
}: GameplayHUDProps) {
  const formatTrend = (rate: number) =>
    `${rate >= 0 ? '+' : ''}${rate.toFixed(1)}°C/s`;

  const formatEffect = (mode: string, rem: number) =>
    mode === 'IDLE' ? 'Idle' : `${mode} (${rem.toFixed(1)}s)`;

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
            <span className="hud-eyebrow">
              KILN A • {formatEffect(filamentHud.kilnAEffect.mode, filamentHud.kilnAEffect.remainingSeconds)}
            </span>
            <strong className="hud-temp" style={{ color: kilnA.zone.color }}>
              {kilnA.temperature.toFixed(1)}°C ({formatTrend(kilnA.temperatureRate)})
            </strong>
          </div>

          <div className="hud-panel hud-kiln-pill">
            <span className="hud-eyebrow">
              {filamentHud.sourceNodeId
                ? `SELECTED: ${filamentHud.sourceNodeId} (${filamentHud.sourceColor?.toUpperCase()})`
                : `PYROMETER • ${sensor.isLive ? 'LIVE' : sensor.isHold ? 'HOLD' : 'IDLE'}`}
            </span>
            <strong className="hud-value">
              {sensor.temperature !== null ? `${sensor.temperature.toFixed(1)}°C` : '--°C'} •{' '}
              Matches: {filamentHud.stats.successfulMatches} (
              {filamentHud.stats.accuracyPercent !== null
                ? `${filamentHud.stats.accuracyPercent}%`
                : '--'}
              )
            </strong>
          </div>

          <div className="hud-panel hud-kiln-pill">
            <span className="hud-eyebrow">
              KILN B • {formatEffect(filamentHud.kilnBEffect.mode, filamentHud.kilnBEffect.remainingSeconds)}
            </span>
            <strong className="hud-temp" style={{ color: kilnB.zone.color }}>
              {kilnB.temperature.toFixed(1)}°C ({formatTrend(kilnB.temperatureRate)})
            </strong>
          </div>
        </div>

        <div className="hud-top-right">
          <div className="hud-panel">
            <span className="hud-eyebrow">PRODUCTION</span>
            <strong className="hud-value">
              {productionHud.collectedTotal} / {productionHud.targetCount}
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
            <span className="hud-dot hud-dot--red" aria-hidden="true" /> Heat
          </span>
          <span className="hud-legend-item">
            <span className="hud-dot hud-dot--blue" aria-hidden="true" /> Cool
          </span>
          <span className="hud-legend-item">
            <span className="hud-dot hud-dot--yellow" aria-hidden="true" /> Stabilize
          </span>
        </div>

        <div className="hud-context-pill" aria-live="polite">
          {pyrometerHud.precisionMode ? '[PRECISION] ' : ''}
          {filamentHud.feedbackMessage ?? contextText}
        </div>

        <div className="hud-status-counters">
          <span>
            Supply: {productionHud.remainingSupply}/{productionHud.initialSupply}
          </span>
          <span>A: {String(productionHud.chuteACount).padStart(2, '0')}</span>
          <span>B: {String(productionHud.chuteBCount).padStart(2, '0')}</span>
        </div>

        <div className="hud-preview-badge">
          v{GAME_VERSION} • Esc / P Pause
        </div>
      </footer>
    </div>
  );
}
