import { LEVEL1_PREVIEW_HUD } from '@/config/level1Config';
import type { PyrometerHudStatus } from '@/pyrometer/PyrometerTypes';
import type { KilnThermalSnapshot, SensorSnapshot } from '@/thermal/ThermalTypes';

interface GameplayHUDProps {
  onPause: () => void;
  contextText: string;
  pyrometerHud: PyrometerHudStatus;
  kilnA: KilnThermalSnapshot;
  kilnB: KilnThermalSnapshot;
  sensor: SensorSnapshot;
}

export function GameplayHUD({
  onPause,
  contextText,
  pyrometerHud,
  kilnA,
  kilnB,
  sensor,
}: GameplayHUDProps) {
  const formatTrend = (rate: number) =>
    `${rate >= 0 ? '+' : ''}${rate.toFixed(1)}°C/s`;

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
              KILN A • {kilnA.zone.icon} {kilnA.zone.label}
            </span>
            <strong className="hud-temp" style={{ color: kilnA.zone.color }}>
              {kilnA.temperature.toFixed(1)}°C ({formatTrend(kilnA.temperatureRate)})
            </strong>
          </div>

          <div className="hud-panel hud-kiln-pill">
            <span className="hud-eyebrow">
              PYROMETER • {sensor.isLive ? 'LIVE' : sensor.isHold ? 'HOLD' : 'IDLE'}
            </span>
            <strong className="hud-value">
              {sensor.temperature !== null ? `${sensor.temperature.toFixed(1)}°C` : '--°C'} •{' '}
              {pyrometerHud.targetName}
            </strong>
          </div>

          <div className="hud-panel hud-kiln-pill">
            <span className="hud-eyebrow">
              KILN B • {kilnB.zone.icon} {kilnB.zone.label}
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
          Thermal Simulation • Esc / P Pause
        </div>
      </footer>
    </div>
  );
}
