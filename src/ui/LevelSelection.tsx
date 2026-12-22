import { useState } from 'react';
import { LEVELS } from '@/config/menuConfig';
import type { LevelInfo } from '@/types/menu';
import { LevelPreviewArt } from './components/LevelPreviewArt';
import { Modal } from './components/Modal';

interface LevelSelectionProps {
  onBack: () => void;
  onEnterPreview: () => void;
  onEnterLevel2?: () => void;
  level2Unlocked?: boolean;
}

export function LevelSelection({
  onBack,
  onEnterPreview,
  onEnterLevel2,
  level2Unlocked = false,
}: LevelSelectionProps) {
  const [selectedLevel, setSelectedLevel] = useState<LevelInfo | null>(null);

  return (
    <section className="panel-overlay" aria-label="Level Selection">
      <div className="panel-container panel-container--wide">
        <header className="panel-header">
          <div>
            <p className="panel-eyebrow">TERRACE ARCHIVE</p>
            <h2 className="panel-title">SELECT YOUR TERRACE</h2>
          </div>
          <button
            type="button"
            className="brass-btn brass-btn--secondary"
            onClick={onBack}
          >
            Back to Main Menu
          </button>
        </header>

        <div className="level-grid">
          {LEVELS.map((level) => {
            const isLocked =
              level.id === 'level-2' ? !level2Unlocked : level.status === 'LOCKED';
            return (
              <article
                key={level.id}
                className={`level-card ${isLocked ? 'level-card--locked' : ''}`}
              >
                <div className={`level-preview level-preview--${level.id}`}>
                  <LevelPreviewArt levelId={level.id} />
                  {isLocked && (
                    <div className="level-lock-badge">
                      <span className="level-lock-icon">🔒</span>
                      <span>LOCKED</span>
                    </div>
                  )}
                  <span className="level-difficulty-pill">
                    {level.difficulty}
                  </span>
                </div>

                <div className="level-card__body">
                  <div className="level-card__meta">
                    <span className="level-card__subtitle">{level.subtitle}</span>
                    <span
                      className={`level-status ${
                        isLocked ? 'level-status--locked' : 'level-status--ready'
                      }`}
                    >
                      {level.status}
                    </span>
                  </div>

                  <h3 className="level-card__title">{level.title}</h3>
                  <p className="level-card__env">{level.environment}</p>
                  <p className="level-card__desc">{level.description}</p>

                  <ul className="level-features">
                    {level.plannedFeatures.map((feat) => (
                      <li key={feat}>{feat}</li>
                    ))}
                  </ul>

                  <div className="level-card__actions">
                    {isLocked ? (
                      <p className="level-unlock-note">
                        {level.unlockRequirement}
                      </p>
                    ) : (
                      <button
                        type="button"
                        className="brass-btn"
                        onClick={() => setSelectedLevel(level)}
                      >
                        View Details
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <Modal
        isOpen={selectedLevel !== null}
        title={selectedLevel ? `${selectedLevel.subtitle} — ${selectedLevel.title}` : ''}
        onClose={() => setSelectedLevel(null)}
      >
        {selectedLevel && (
          <div className="level-modal-content">
            <p className="modal-notice">
              Gameplay is currently under development and will be implemented in
              upcoming phases.
            </p>
            <p>
              <strong>Environment:</strong> {selectedLevel.environment}
            </p>
            <p>
              <strong>Difficulty:</strong> {selectedLevel.difficulty}
            </p>
            <h4>Planned Objectives & Features</h4>
            <ul className="level-features">
              {selectedLevel.plannedFeatures.map((feat) => (
                <li key={feat}>{feat}</li>
              ))}
            </ul>
            <div className="modal-footer-actions">
              <button
                type="button"
                className="brass-btn brass-btn--secondary"
                onClick={() => setSelectedLevel(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="brass-btn"
                onClick={() => {
                  const id = selectedLevel.id;
                  setSelectedLevel(null);
                  if (id === 'level-2' && onEnterLevel2) {
                    onEnterLevel2();
                  } else {
                    onEnterPreview();
                  }
                }}
              >
                START LEVEL
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
