import { useCallback, useEffect, useRef, useState } from 'react';
import { GameEngine } from '@/engine/GameEngine';
import { BootScene } from '@/scenes/BootScene';
import { MainMenuScene } from '@/scenes/MainMenuScene';
import { DEFAULT_SETTINGS, type GameSettings } from '@/types/settings';
import type { MenuScreen } from '@/types/menu';
import { MainMenu } from '@/ui/MainMenu';
import { LevelSelection } from '@/ui/LevelSelection';
import { HowToPlay } from '@/ui/HowToPlay';
import { SettingsPanel } from '@/ui/SettingsPanel';
import { Credits } from '@/ui/Credits';

export function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const bootSceneRef = useRef<BootScene | null>(null);

  const [bootComplete, setBootComplete] = useState(false);
  const [activeScreen, setActiveScreen] = useState<MenuScreen>('main');
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const settingsRef = useRef<GameSettings>(DEFAULT_SETTINGS);

  const fullscreenSupported =
    typeof document !== 'undefined' && Boolean(document.fullscreenEnabled);

  useEffect(() => {
    settingsRef.current = settings;
    engineRef.current?.setUserReducedMotion(
      settings.display.reducedMotion ? true : null,
    );
  }, [settings]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      return;
    }

    const engine = new GameEngine(canvas, container);
    engineRef.current = engine;

    let transitioned = false;
    const handleBootComplete = () => {
      if (transitioned) return;
      transitioned = true;
      engine.start('MainMenuScene');
      setBootComplete(true);
    };

    const bootScene = new BootScene(
      () => engine.isReducedMotion(),
      handleBootComplete,
    );
    bootSceneRef.current = bootScene;

    const mainMenuScene = new MainMenuScene(
      () => engine.isReducedMotion(),
      () => settingsRef.current.display,
    );

    engine.registerScene(bootScene);
    engine.registerScene(mainMenuScene);
    engine.start('BootScene');

    return () => {
      engine.destroy();
      engineRef.current = null;
      bootSceneRef.current = null;
    };
  }, []);

  // Boot skip via Enter, Space, or click
  useEffect(() => {
    if (bootComplete) {
      return;
    }

    const handleKeySkip = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        bootSceneRef.current?.triggerSkip();
      }
    };

    window.addEventListener('keydown', handleKeySkip);
    return () => window.removeEventListener('keydown', handleKeySkip);
  }, [bootComplete]);

  // Escape key returns to Main Menu from secondary screens
  useEffect(() => {
    if (!bootComplete || activeScreen === 'main') {
      return;
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setActiveScreen('main');
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [bootComplete, activeScreen]);

  const handleApplySettings = useCallback(
    async (next: GameSettings) => {
      setSettings(next);

      if (!fullscreenSupported) {
        return;
      }

      try {
        if (next.display.fullscreen && !document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        } else if (!next.display.fullscreen && document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {
        // Gracefully ignore unsupported or blocked fullscreen requests
      }
    },
    [fullscreenSupported],
  );

  const animateUi =
    !settings.display.reducedMotion && settings.display.ambientAnimations;

  return (
    <main className="game-viewport" ref={containerRef}>
      <div
        className="game-canvas-wrapper"
        onClick={() => {
          if (!bootComplete) {
            bootSceneRef.current?.triggerSkip();
          }
        }}
      >
        <canvas
          ref={canvasRef}
          className="game-canvas"
          aria-label="Bonsai Pyrometer Game Canvas"
        />

        {bootComplete && (
          <div className="game-ui-layer">
            <div
              key={activeScreen}
              className={`screen-transition ${
                settings.display.reducedMotion
                  ? 'screen-transition--reduced'
                  : ''
              }`}
            >
              {activeScreen === 'main' && (
                <MainMenu
                  onNavigate={setActiveScreen}
                  animateEmblem={animateUi}
                />
              )}
              {activeScreen === 'levels' && (
                <LevelSelection onBack={() => setActiveScreen('main')} />
              )}
              {activeScreen === 'how-to-play' && (
                <HowToPlay onBack={() => setActiveScreen('main')} />
              )}
              {activeScreen === 'settings' && (
                <SettingsPanel
                  settings={settings}
                  fullscreenSupported={fullscreenSupported}
                  onApply={handleApplySettings}
                  onBack={() => setActiveScreen('main')}
                />
              )}
              {activeScreen === 'credits' && (
                <Credits
                  onBack={() => setActiveScreen('main')}
                  animateEmblem={animateUi}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default App;
