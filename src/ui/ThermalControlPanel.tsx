import type {
  KilnThermalSnapshot,
  TemperatureSample,
} from '@/thermal/ThermalTypes';
import type { KilnEffectState } from '@/filaments/FilamentTypes';
import { Modal } from './components/Modal';
import { TemperatureGraph } from './TemperatureGraph';

interface ThermalControlPanelProps {
  kiln: KilnThermalSnapshot | null;
  history: readonly TemperatureSample[];
  effect: KilnEffectState | null;
  onClose: () => void;
}

export function ThermalControlPanel({
  kiln,
  history,
  effect,
  onClose,
}: ThermalControlPanelProps) {
  return (
    <Modal
      isOpen={kiln !== null}
      title={kiln ? `${kiln.name.toUpperCase()} — THERMAL MONITOR` : ''}
      onClose={onClose}
    >
      {kiln && (
        <div className="thermal-panel">
          <p className="thermal-preview-badge">
            Use matching filaments to regulate this kiln. • Target: 600–750°C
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
              <span>Active Effect</span>
              <strong>
                {effect && effect.mode !== 'IDLE'
                  ? `${effect.mode} (${effect.remainingSeconds.toFixed(1)}s)`
                  : 'IDLE'}
              </strong>
            </div>
          </div>

          {kiln.warningMessage && (
            <p className="thermal-warning-banner" role="alert">
              {kiln.zone.icon} {kiln.warningMessage}
            </p>
          )}

          <TemperatureGraph samples={history} />

          <div className="thermal-preview-badge">
            Red: Heat (10s) • Blue: Cool (6s) • Yellow: Stabilize 675°C (15s)
          </div>

          <div className="modal-footer-actions">
            <button type="button" className="brass-btn" onClick={onClose}>
              Close (Esc)
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
