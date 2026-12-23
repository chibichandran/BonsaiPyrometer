import { Modal } from './components/Modal';

interface GameOverModalProps {
  isOpen: boolean;
  reason: string;
  onRestart: () => void;
  onMainMenu: () => void;
}

export function GameOverModal({
  isOpen,
  reason,
  onRestart,
  onMainMenu,
}: GameOverModalProps) {
  return (
    <Modal isOpen={isOpen} title={reason.includes('expired') || reason.includes('imbalance') ? 'GAME OVER' : 'CORE MELTDOWN — GAME OVER'} onClose={onRestart}>
      <div className="thermal-panel">
        <p className="thermal-warning-banner" role="alert">
          ☢ {reason}
        </p>
        <p>
          Press <strong>R</strong> or click Restart to reset the terrace.
        </p>
        <div className="modal-footer-actions">
          <button
            type="button"
            className="brass-btn brass-btn--secondary"
            onClick={onMainMenu}
          >
            Return to Main Menu
          </button>
          <button type="button" className="brass-btn" onClick={onRestart}>
            Restart (R)
          </button>
        </div>
      </div>
    </Modal>
  );
}
