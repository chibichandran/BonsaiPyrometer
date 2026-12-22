import { useEffect, useState } from 'react';
import {
  FILAMENTS,
  PLANNED_CONTROLS,
  TEMPERATURE_ZONES,
} from '@/config/menuConfig';

interface HowToPlayProps {
  onBack: () => void;
}

const SECTION_TITLES = [
  '1. The Objective',
  '2. The Pyrometer',
  '3. Filament Matching',
  '4. Temperature Management',
  '5. Branch Management',
  '6. Supply Balancing',
  '7. Planned Gameplay Controls',
];

export function HowToPlay({ onBack }: HowToPlayProps) {
  const [sectionIndex, setSectionIndex] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setSectionIndex((prev) => Math.min(SECTION_TITLES.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setSectionIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <section className="panel-overlay" aria-label="How To Play">
      <div className="panel-container panel-container--wide">
        <header className="panel-header">
          <div>
            <p className="panel-eyebrow">FIELD MANUAL (PLANNED MECHANICS)</p>
            <h2 className="panel-title">HOW TO PLAY</h2>
          </div>
          <button
            type="button"
            className="brass-btn brass-btn--secondary"
            onClick={onBack}
          >
            Back to Main Menu
          </button>
        </header>

        <div className="htp-layout">
          <aside className="htp-sidebar" aria-label="Instruction Sections">
            {SECTION_TITLES.map((title, idx) => (
              <button
                key={title}
                type="button"
                className={`htp-tab ${idx === sectionIndex ? 'htp-tab--active' : ''}`}
                onClick={() => setSectionIndex(idx)}
              >
                {title}
              </button>
            ))}
          </aside>

          <div className="htp-content">
            <p className="htp-planned-banner">
              Note: All gameplay mechanics and controls below are planned for
              Phases 4–16.
            </p>

            {sectionIndex === 0 && (
              <div className="htp-section">
                <h3>The Objective</h3>
                <p>
                  Set inside miniature bonsai terraces,{' '}
                  <strong>Bonsai Pyrometer</strong> challenges you to balance
                  thermal science with traditional garden care.
                </p>
                <p>
                  Your goal is to fire fragile ceramic cores inside active kiln
                  zones by matching colored filaments, regulating kiln
                  temperatures, pruning overgrowing branch knots, and balancing
                  output between competing supply chutes.
                </p>
              </div>
            )}

            {sectionIndex === 1 && (
              <div className="htp-section">
                <h3>The Pyrometer</h3>
                <p>
                  The antique brass pyrometer is your primary instrument on the
                  terrace. Move it between nodes to:
                </p>
                <ul className="htp-list">
                  <li>
                    <strong>Inspect Kiln Temperature:</strong> Monitor live
                    thermal readings and detect overheating early.
                  </li>
                  <li>
                    <strong>Select &amp; Match Filaments:</strong> Route the
                    correct filament color into active pyrometer arrays.
                  </li>
                  <li>
                    <strong>Prune Canopy Knots:</strong> Cut back encroaching
                    bonsai branches before they block machinery.
                  </li>
                </ul>
              </div>
            )}

            {sectionIndex === 2 && (
              <div className="htp-section">
                <h3>Filament Matching</h3>
                <p>
                  Each filament carries a distinct color and engraved symbol for
                  clear visual identification:
                </p>
                <div className="filament-list">
                  {FILAMENTS.map((fil) => (
                    <div key={fil.id} className="filament-item">
                      <span
                        className="filament-badge"
                        style={{ backgroundColor: fil.color }}
                        aria-hidden="true"
                      >
                        {fil.symbol}
                      </span>
                      <div>
                        <strong>{fil.name}</strong>
                        <p>{fil.effect}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sectionIndex === 3 && (
              <div className="htp-section">
                <h3>Temperature Management</h3>
                <p>
                  Keep kiln zones within the <strong>Optimal</strong> window
                  (600°C–750°C) to fire ceramic cores safely:
                </p>
                <div className="temp-gauge-list">
                  {TEMPERATURE_ZONES.map((zone) => (
                    <div key={zone.label} className="temp-zone-row">
                      <span
                        className="temp-zone-swatch"
                        style={{ backgroundColor: zone.color }}
                        aria-hidden="true"
                      />
                      <span className="temp-zone-range">{zone.range}</span>
                      <strong className="temp-zone-label">{zone.label}</strong>
                      <span className="temp-zone-desc">{zone.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sectionIndex === 4 && (
              <div className="htp-section">
                <h3>Branch Management</h3>
                <p>
                  Living bonsai branches naturally grow across the terrace over
                  time. If left unchecked, <strong>overgrown branch knots</strong>{' '}
                  obstruct filament nodes and trap excess heat near kiln vents.
                </p>
                <p>
                  Use pruning actions or Jade Filaments to trim knots promptly
                  and keep your pyrometer pathways clear.
                </p>
              </div>
            )}

            {sectionIndex === 5 && (
              <div className="htp-section">
                <h3>Supply Balancing</h3>
                <p>
                  Processed ceramic cores exit through{' '}
                  <strong>two competing output chutes</strong> (Left &amp; Right).
                </p>
                <p>
                  Allowing one chute to overflow while the other starves stalls
                  terrace production. Redirect supply flow dynamically to
                  maintain steady equilibrium.
                </p>
              </div>
            )}

            {sectionIndex === 6 && (
              <div className="htp-section">
                <h3>Planned Gameplay Controls</h3>
                <div className="controls-grid">
                  {PLANNED_CONTROLS.map((ctrl) => (
                    <div key={ctrl.keys} className="control-row">
                      <kbd className="control-kbd">{ctrl.keys}</kbd>
                      <span>{ctrl.action}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <footer className="panel-footer">
          <div className="panel-footer__nav">
            <button
              type="button"
              className="brass-btn brass-btn--secondary"
              disabled={sectionIndex === 0}
              onClick={() => setSectionIndex((i) => Math.max(0, i - 1))}
            >
              Previous
            </button>
            <span className="htp-page-indicator">
              {sectionIndex + 1} / {SECTION_TITLES.length}
            </span>
            <button
              type="button"
              className="brass-btn brass-btn--secondary"
              disabled={sectionIndex === SECTION_TITLES.length - 1}
              onClick={() =>
                setSectionIndex((i) =>
                  Math.min(SECTION_TITLES.length - 1, i + 1),
                )
              }
            >
              Next
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
