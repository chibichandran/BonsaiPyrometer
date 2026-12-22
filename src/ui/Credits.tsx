import { GAME_PHASE, GAME_VERSION } from '@/config/constants';
import { EmblemIcon } from './components/EmblemIcon';

interface CreditsProps {
  onBack: () => void;
  animateEmblem: boolean;
}

export function Credits({ onBack, animateEmblem }: CreditsProps) {
  return (
    <section className="panel-overlay" aria-label="Credits">
      <div className="panel-container panel-container--credits">
        <div className="credits-card">
          <EmblemIcon size={84} animate={animateEmblem} />
          <h2 className="credits-title">BONSAI PYROMETER</h2>
          <div className="main-menu-divider" aria-hidden="true" />

          <div className="credits-block">
            <p className="credits-role">Game Design &amp; Development</p>
            <p className="credits-name">M.J. Prabhakaran</p>
          </div>

          <div className="credits-block">
            <p className="credits-role">Technology</p>
            <p className="credits-list">
              React • TypeScript • HTML5 Canvas • Vite
            </p>
          </div>

          <div className="credits-block">
            <p className="credits-role">Development Tools</p>
            <p className="credits-list">Antigravity • GitHub</p>
          </div>

          <div className="credits-block">
            <p className="credits-role">Version</p>
            <p className="credits-list">
              v{GAME_VERSION} — {GAME_PHASE}
            </p>
          </div>

          <button
            type="button"
            className="brass-btn"
            onClick={onBack}
          >
            Back to Main Menu
          </button>
        </div>
      </div>
    </section>
  );
}
