import type { Level1ScoreBreakdown } from '@/progression/ScoringSystem';
import { Modal } from './components/Modal';

interface VictoryModalProps {
  score: Level1ScoreBreakdown | null;
  onReplay: () => void;
  onMainMenu: () => void;
}

export function VictoryModal({
  score,
  onReplay,
  onMainMenu,
}: VictoryModalProps) {
  return (
    <Modal
      isOpen={score !== null}
      title="THE SILENT TERRACE — COMPLETE"
      onClose={onMainMenu}
    >
      {score && (
        <div className="thermal-panel">
          <p className="thermal-preview-badge">
            {'★'.repeat(score.stars)}
            {'☆'.repeat(3 - score.stars)} • {score.rankTitle} ({score.total}/100)
          </p>
          <p>Level 2 (The Entangled Garden) is now unlocked.</p>
          <div className="thermal-readout-grid">
            <div className="thermal-stat">
              <span>Thermal</span>
              <strong>{score.temperatureManagement}/30</strong>
            </div>
            <div className="thermal-stat">
              <span>Matching</span>
              <strong>{score.matchingAccuracy}/20</strong>
            </div>
            <div className="thermal-stat">
              <span>Production</span>
              <strong>{score.productionEfficiency}/20</strong>
            </div>
            <div className="thermal-stat">
              <span>Core Health</span>
              <strong>{score.corePreservation}/15</strong>
            </div>
          </div>
          <div className="modal-footer-actions">
            <button
              type="button"
              className="brass-btn brass-btn--secondary"
              onClick={onReplay}
            >
              Replay Level 1
            </button>
            <button type="button" className="brass-btn" onClick={onMainMenu}>
              Return to Main Menu
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
