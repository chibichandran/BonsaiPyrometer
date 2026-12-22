import { useState } from 'react';
import type {
  KilnThermalSnapshot,
  PowerLevel,
  TemperatureSample,
  ThermalCommand,
} from '@/thermal/ThermalTypes';
import { Modal } from './components/Modal';
import { TemperatureGraph } from './TemperatureGraph';

interface ThermalControlPanelProps {
  kiln: KilnThermalSnapshot | null;
  history: readonly TemperatureSample[];
  onCommand: (kilnId: string, cmd: ThermalCommand) => void;
  onClose: () => void;
}

const POWER_LEVELS: PowerLevel[] = [25, 50, 75, 100];

export function ThermalControlPanel({
  kiln,
  history,
  onCommand,
  onClose,
}: ThermalControlPanelProps) {
  const [power, setPower] = useState<PowerLevel>(kiln?.selectedPower ?? 50);

  return (
    <Modal
      isOpen={kiln !== null}
      title={kiln ? `${kiln.name.toUpperCase()} — THERMAL CONTROL` : ''}
      onClose={onClose}
    >
      {kiln && (
        <div className="thermal-panel">
          <p className="thermal-preview-badge">
            Thermal Preview Controls • Target Range: 600–750°C
          </p>

          <div className="thermal-readout-grid">
            <div className="thermal-stat">
              <span>Kiln Temperature</span>
              <strong style={{ color: kiln.zone.color }}>
                {kiln.temperature.toFixed(1)}°C
              </strong>
            </div>
            <div className="thermal-stat">
              <span>Core Temperature</span>
              <strong>{kiln.coreTemperature.toFixed(1)}°C</strong>
            </div>
            <div className="thermal-stat">
              <span>Trend</span>
              <strong>
                {kiln.temperatureRate >= 0 ? '+' : ''}
                {kiln.temperatureRate.toFixed(1)}°C/s
              </strong>
            </div>
            <div className="thermal-stat">
              <span>Thermal Zone</span>
              <strong style={{ color: kiln.zone.color }}>
                {kiln.zone.icon} {kiln.zone.label}
              </strong>
            </div>
          </div>

          {kiln.warningMessage && (
            <p className="thermal-warning-banner" role="alert">
              {kiln.zone.icon} {kiln.warningMessage}
            </p>
          )}

          <TemperatureGraph samples={history} />

          <div className="thermal-power-row">
            <span>Power:</span>
            {POWER_LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`brass-btn ${
                  power === lvl ? '' : 'brass-btn--secondary'
                }`}
                onClick={() => setPower(lvl)}
              >
                {lvl}%
              </button>
            ))}
          </div>

          <div className="thermal-actions-row">
            <button
              type="button"
              className="brass-btn"
              onClick={() => onCommand(kiln.id, { type: 'HEAT', power })}
            >
              HEAT ({power}%)
            </button>
            <button
              type="button"
              className="brass-btn"
              onClick={() => onCommand(kiln.id, { type: 'COOL', power })}
            >
              COOL ({power}%)
            </button>
            <button
              type="button"
              className="brass-btn brass-btn--secondary"
              onClick={() => onCommand(kiln.id, { type: 'STOP' })}
            >
              STOP
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
