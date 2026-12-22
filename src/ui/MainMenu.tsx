import { useEffect, useRef } from 'react';
import { GAME_PHASE, GAME_VERSION } from '@/config/constants';
import type { MenuScreen } from '@/types/menu';
import { EmblemIcon } from './components/EmblemIcon';
import { MenuButton } from './components/MenuButton';

interface MainMenuProps {
  onNavigate: (screen: MenuScreen) => void;
  onContinue?: () => void;
  hasSavedGame?: boolean;
  animateEmblem: boolean;
}

export function MainMenu({
  onNavigate,
  onContinue,
  hasSavedGame = false,
  animateEmblem,
}: MainMenuProps) {
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') {
        return;
      }
      const nav = navRef.current;
      if (!nav) return;

      const buttons = Array.from(
        nav.querySelectorAll<HTMLButtonElement>('button:not([disabled])'),
      );
      if (buttons.length === 0) return;

      e.preventDefault();
      const currentIndex = buttons.indexOf(
        document.activeElement as HTMLButtonElement,
      );
      let nextIndex = 0;

      if (e.key === 'ArrowDown') {
        nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % buttons.length;
      } else {
        nextIndex =
          currentIndex <= 0 ? buttons.length - 1 : currentIndex - 1;
      }

      buttons[nextIndex].focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="main-menu-overlay">
      <div className="main-menu-right">
        <header className="main-menu-header">
          <EmblemIcon size={72} animate={animateEmblem} />
          <h1 className="main-menu-title">
            <span>BONSAI</span>
            <span>PYROMETER</span>
          </h1>
          <div className="main-menu-divider" aria-hidden="true" />
          <p className="main-menu-tagline">
            Master the heat. Shape the canopy.
            <br />
            Preserve the core.
          </p>
        </header>

        <nav
          ref={navRef}
          className="main-menu-nav"
          aria-label="Main Menu Navigation"
        >
          <MenuButton
            label="PLAY GAME"
            icon="◈"
            onClick={() => onNavigate('levels')}
          />
          <MenuButton
            label="CONTINUE"
            icon="◇"
            disabled={!hasSavedGame}
            subtext={
              hasSavedGame
                ? 'Resume unlocked terrace.'
                : 'No saved game available.'
            }
            title={
              hasSavedGame
                ? 'Resume unlocked terrace.'
                : 'No saved game available.'
            }
            onClick={() => hasSavedGame && onContinue?.()}
          />
          <MenuButton
            label="HOW TO PLAY"
            icon="✦"
            onClick={() => onNavigate('how-to-play')}
          />
          <MenuButton
            label="SETTINGS"
            icon="⚙"
            onClick={() => onNavigate('settings')}
          />
          <MenuButton
            label="CREDITS"
            icon="✿"
            onClick={() => onNavigate('credits')}
          />
        </nav>
      </div>

      <footer className="main-menu-footer">
        <span className="main-menu-version">
          v{GAME_VERSION} • {GAME_PHASE}
        </span>
        <span className="main-menu-hints">
          ↑↓ Navigate • Enter / Space Select • Esc Back
        </span>
      </footer>
    </div>
  );
}
