import type { Level2ScoreBreakdown } from '@/progression/Level2Manager';
import { Modal } from './components/Modal';

interface Level2VictoryModalProps {
  score: Level2ScoreBreakdown | null;
  onReplay: () => void;
  onMainMenu: () => void;
}

export function Level2VictoryModal({
  score,
  onReplay,
  onMainMenu,
}: Level2VictoryModalProps) {
  return (
    <Modal
      isOpen={score !== null}
      title="THE ENTANGLED GARDEN — COMPLETE"
      onClose={onMainMenu}
    >
      {score && (
        <div className="thermal-panel">
          <p className="thermal-preview-badge">
            {'★'.repeat(score.stars)}
            {'☆'.repeat(3 - score.stars)} • Overall Score: {score.total}/100
          </p>
          <div className="thermal-readout-grid">
            <div className="thermal-stat">
              <span>Thermal</span>
              <strong>{score.thermalManagement}/25</strong>
            </div>
            <div className="thermal-stat">
              <span>Production</span>
              <strong>{score.productionEfficiency}/20</strong>
            </div>
            <div className="thermal-stat">
              <span>Chute Balance</span>
              <strong>{score.chuteBalance}/20</strong>
            </div>
            <div className="thermal-stat">
              <span>Matching</span>
              <strong>{score.matchingAccuracy}/15</strong>
            </div>
            <div className="thermal-stat">
              <span>Core Preservation</span>
              <strong>{score.corePreservation}/10</strong>
            </div>
            <div className="thermal-stat">
              <span>Branch Management</span>
              <strong>{score.branchManagement}/5</strong>
            </div>
            <div className="thermal-stat">
              <span>Time Bonus</span>
              <strong>{score.remainingTimeBonus}/5</strong>
            </div>
          </div>
          <div className="modal-footer-actions">
            <button
              type="button"
              className="brass-btn brass-btn--secondary"
              onClick={onReplay}
            >
              Replay Level 2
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
