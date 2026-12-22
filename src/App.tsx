import { useCallback, useEffect, useRef, useState } from 'react';
import { GameEngine } from '@/engine/GameEngine';
import { BootScene } from '@/scenes/BootScene';
import { MainMenuScene } from '@/scenes/MainMenuScene';
import { SilentTerraceScene } from '@/scenes/SilentTerraceScene';
import { DEFAULT_SETTINGS, type GameSettings } from '@/types/settings';
import type { MenuScreen } from '@/types/menu';
import { MainMenu } from '@/ui/MainMenu';
import { LevelSelection } from '@/ui/LevelSelection';
import { HowToPlay } from '@/ui/HowToPlay';
import { SettingsPanel } from '@/ui/SettingsPanel';
import { Credits } from '@/ui/Credits';
import { GameplayHUD } from '@/ui/GameplayHUD';
import { PreviewPauseMenu } from '@/ui/PreviewPauseMenu';

type PreviewState = 'none' | 'active' | 'paused' | 'settings';

export function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const bootSceneRef = useRef<BootScene | null>(null);
  const terraceSceneRef = useRef<SilentTerraceScene | null>(null);

  const [bootComplete, setBootComplete] = useState(false);
  const [activeScreen, setActiveScreen] = useState<MenuScreen>('main');
  const [previewState, setPreviewState] = useState<PreviewState>('none');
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

    const terraceScene = new SilentTerraceScene(
      () => engine.isReducedMotion(),
      () => settingsRef.current.display,
    );
    terraceSceneRef.current = terraceScene;

    engine.registerScene(bootScene);
    engine.registerScene(mainMenuScene);
    engine.registerScene(terraceScene);
    engine.start('BootScene');

    return () => {
      engine.destroy();
      engineRef.current = null;
      bootSceneRef.current = null;
      terraceSceneRef.current = null;
    };
  }, []);

  // Boot skip via Enter or Space
  useEffect(() => {
    if (bootComplete) return;

    const handleKeySkip = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        bootSceneRef.current?.triggerSkip();
      }
    };

    window.addEventListener('keydown', handleKeySkip);
    return () => window.removeEventListener('keydown', handleKeySkip);
  }, [bootComplete]);

  // Menu Escape key & Preview Pause (Escape / P) & Dev Debug (F3)
  useEffect(() => {
    if (!bootComplete) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (previewState === 'none') {
        if (e.key === 'Escape' && activeScreen !== 'main') {
          e.preventDefault();
          setActiveScreen('main');
        }
        return;
      }

      if (e.key === 'F3' && import.meta.env.DEV) {
        e.preventDefault();
        terraceSceneRef.current?.toggleDebug();
        return;
      }

      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        if (previewState === 'active') {
          engineRef.current?.pause();
          setPreviewState('paused');
        } else if (previewState === 'paused') {
          engineRef.current?.resume();
          setPreviewState('active');
        } else if (previewState === 'settings') {
          setPreviewState('paused');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [bootComplete, activeScreen, previewState]);

  const handleEnterPreview = useCallback(() => {
    engineRef.current?.start('SilentTerraceScene');
    setPreviewState('active');
  }, []);

  const handlePausePreview = useCallback(() => {
    engineRef.current?.pause();
    setPreviewState('paused');
  }, []);

  const handleResumePreview = useCallback(() => {
    engineRef.current?.resume();
    setPreviewState('active');
  }, []);

  const handleExitPreview = useCallback((targetScreen: MenuScreen) => {
    engineRef.current?.resume();
    engineRef.current?.start('MainMenuScene');
    setPreviewState('none');
    setActiveScreen(targetScreen);
  }, []);

  const handleApplySettings = useCallback(
    async (next: GameSettings) => {
      setSettings(next);

      if (!fullscreenSupported) return;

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

        {bootComplete && previewState === 'none' && (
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
                <LevelSelection
                  onBack={() => setActiveScreen('main')}
                  onEnterPreview={handleEnterPreview}
                />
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

        {bootComplete && previewState !== 'none' && (
          <div className="game-ui-layer">
            <GameplayHUD onPause={handlePausePreview} />
            {previewState === 'paused' && (
              <PreviewPauseMenu
                onResume={handleResumePreview}
                onOpenSettings={() => setPreviewState('settings')}
                onReturnToLevels={() => handleExitPreview('levels')}
                onReturnToMainMenu={() => handleExitPreview('main')}
              />
            )}
            {previewState === 'settings' && (
              <SettingsPanel
                settings={settings}
                fullscreenSupported={fullscreenSupported}
                onApply={handleApplySettings}
                onBack={() => setPreviewState('paused')}
              />
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default App;
