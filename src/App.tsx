import { useCallback, useEffect, useRef, useState } from 'react';
import { GameEngine } from '@/engine/GameEngine';
import { BootScene } from '@/scenes/BootScene';
import { MainMenuScene } from '@/scenes/MainMenuScene';
import { SilentTerraceScene } from '@/scenes/SilentTerraceScene';
import { EntangledGardenScene, type GardenStatus } from '@/scenes/EntangledGardenScene';
import { getInspectionInfo } from '@/interaction/InspectionData';
import { DEFAULT_SETTINGS, type GameSettings } from '@/types/settings';
import type { MenuScreen } from '@/types/menu';
import { MainMenu } from '@/ui/MainMenu';
import { LevelSelection } from '@/ui/LevelSelection';
import { HowToPlay } from '@/ui/HowToPlay';
import { SettingsPanel } from '@/ui/SettingsPanel';
import { Credits } from '@/ui/Credits';
import { GameplayHUD } from '@/ui/GameplayHUD';
import { PreviewPauseMenu } from '@/ui/PreviewPauseMenu';
import { ObjectInspectionPanel } from '@/ui/ObjectInspectionPanel';
import { ThermalControlPanel } from '@/ui/ThermalControlPanel';
import { GameOverModal } from '@/ui/GameOverModal';
import { VictoryModal } from '@/ui/VictoryModal';
import { Level2VictoryModal } from '@/ui/Level2VictoryModal';
import type { Level1ScoreBreakdown } from '@/progression/ScoringSystem';
import type { Level2ScoreBreakdown } from '@/progression/Level2Manager';
import { loadFromStorage, saveToStorage } from '@/storage/SaveManager';
import { AudioEngine } from '@/audio/AudioEngine';
import type { PyrometerHudStatus } from '@/pyrometer/PyrometerTypes';
import { ThermalEngine } from '@/thermal/ThermalEngine';
import { FilamentEngine } from '@/filaments/FilamentEngine';
import type { FilamentHudSnapshot } from '@/filaments/FilamentTypes';
import { ProductionEngine, type ProductionSnapshot } from '@/production/ProductionEngine';
import type {
  KilnThermalSnapshot,
  SensorSnapshot,
} from '@/thermal/ThermalTypes';

type PreviewState = 'none' | 'active' | 'paused' | 'settings';

export function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const bootSceneRef = useRef<BootScene | null>(null);
  const terraceSceneRef = useRef<SilentTerraceScene | null>(null);
  const audioRef = useRef<AudioEngine>(new AudioEngine());

  const [bootComplete, setBootComplete] = useState(false);
  const [activeScreen, setActiveScreen] = useState<MenuScreen>('main');
  const [previewState, setPreviewState] = useState<PreviewState>('none');
  const [inspectingId, setInspectingId] = useState<string | null>(null);
  const [thermalControlKilnId, setThermalControlKilnId] = useState<string | null>(null);
  const [gameOverReason, setGameOverReason] = useState<string | null>(null);
  const [victoryScore, setVictoryScore] = useState<Level1ScoreBreakdown | null>(null);
  const [garden, setGarden] = useState<GardenStatus | null>(null);
  const [level2VictoryScore, setLevel2VictoryScore] = useState<Level2ScoreBreakdown | null>(null);
  const [level2Unlocked, setLevel2Unlocked] = useState<boolean>(
    () => loadFromStorage().unlockedLevel2,
  );
  const [hudContextText, setHudContextText] = useState(
    'WASD / Click to move • H Home • E Inspect',
  );
  const [pyrometerHud, setPyrometerHud] = useState<PyrometerHudStatus>({
    state: 'AT_HOME',
    rangeStatus: 'DOCKED',
    targetName: 'Central Pyrometer',
    distancePx: 0,
    precisionMode: false,
    dockedId: 'central-pyrometer',
    hint: 'Instrument connected • Right-Click to disengage',
  });
  const [thermalHud, setThermalHud] = useState<{
    kilnA: KilnThermalSnapshot;
    kilnB: KilnThermalSnapshot;
    sensor: SensorSnapshot;
  }>(() => {
    const init = new ThermalEngine();
    return {
      kilnA: init.getKilnSnapshot('kiln-a')!,
      kilnB: init.getKilnSnapshot('kiln-b')!,
      sensor: init.getSensorSnapshot(),
    };
  });
  const [filamentHud, setFilamentHud] = useState<FilamentHudSnapshot>(() =>
    new FilamentEngine().getHudSnapshot(),
  );
  const [productionHud, setProductionHud] = useState<ProductionSnapshot>(() =>
    new ProductionEngine(20, 20).getSnapshot(),
  );
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const settingsRef = useRef<GameSettings>(DEFAULT_SETTINGS);

  const fullscreenSupported =
    typeof document !== 'undefined' && Boolean(document.fullscreenEnabled);

  useEffect(() => {
    settingsRef.current = settings;
    engineRef.current?.setUserReducedMotion(
      settings.display.reducedMotion ? true : null,
    );
    audioRef.current.setVolumes({
      master: settings.audio.masterVolume / 100,
      music: settings.audio.musicVolume / 100,
      sfx: settings.audio.sfxVolume / 100,
      muted: settings.audio.muted,
    });
  }, [settings]);

  // Sync InputManager context with UI state
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    if (previewState === 'none') {
      engine.setInputContext('menu');
    } else if (inspectingId !== null || thermalControlKilnId !== null) {
      engine.setInputContext('modal');
    } else if (previewState === 'paused' || previewState === 'settings') {
      engine.setInputContext('paused');
    } else {
      engine.setInputContext('gameplay');
    }
  }, [previewState, inspectingId, thermalControlKilnId]);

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
      {
        getInputSnapshot: () => engine.getInputSnapshot(),
        onInspectRequest: (id) => setInspectingId(id),
        onThermalControlRequest: (kilnId) => setThermalControlKilnId(kilnId),
        onContextTextChange: (text) => setHudContextText(text),
        onPyrometerHudChange: (status) => setPyrometerHud(status),
        onThermalHudChange: (kilnA, kilnB, sensor) =>
          setThermalHud({ kilnA, kilnB, sensor }),
        onFilamentHudChange: (status) => setFilamentHud(status),
        onProductionHudChange: (status) => setProductionHud(status),
        onGameOver: (reason) => {
          engine.pause();
          setGameOverReason(reason);
        },
        onLevel1Victory: (score) => {
          engine.pause();
          setVictoryScore(score);
          setLevel2Unlocked(true);
          const save = loadFromStorage();
          save.unlockedLevel2 = true;
          save.level1BestScore = Math.max(save.level1BestScore, score.total);
          save.lastSavedAt = new Date().toISOString();
          saveToStorage(save);
        },
      },
    );
    terraceSceneRef.current = terraceScene;

    const level2Scene = new EntangledGardenScene(
      () => engine.isReducedMotion(),
      () => settingsRef.current.display,
      {
        getInputSnapshot: () => engine.getInputSnapshot(),
        onGameOver: (reason) => {
          engine.pause();
          setGameOverReason(reason);
        },
        onGarden: setGarden,
        onLevel2Victory: (score) => {
          engine.pause();
          setLevel2VictoryScore(score);
          const save = loadFromStorage();
          save.level2BestScore = Math.max(save.level2BestScore, score.total);
          save.lastSavedAt = new Date().toISOString();
          saveToStorage(save);
        },
        onPyrometerHudChange: (status) => setPyrometerHud(status),
        onThermalHudChange: (kilnA, kilnB, sensor) =>
          setThermalHud({ kilnA, kilnB, sensor }),
        onFilamentHudChange: (status) => setFilamentHud(status),
        onProductionHudChange: (status) => setProductionHud(status),
      },
    );

    engine.registerScene(bootScene);
    engine.registerScene(mainMenuScene);
    engine.registerScene(terraceScene);
    engine.registerScene(level2Scene);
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

      if (e.key === 'r' || e.key === 'R') {
        if (gameOverReason !== null) {
          e.preventDefault();
          setGameOverReason(null);
          engineRef.current?.resume();
          engineRef.current?.start(engineRef.current.getSnapshot().currentScene === 'EntangledGardenScene' ? 'EntangledGardenScene' : 'SilentTerraceScene');
          return;
        }
      }

      if (inspectingId !== null || thermalControlKilnId !== null || gameOverReason !== null) {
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
  }, [bootComplete, activeScreen, previewState, inspectingId, thermalControlKilnId, gameOverReason]);

  const handleEnterPreview = useCallback(() => {
    setInspectingId(null);
    setThermalControlKilnId(null);
    engineRef.current?.start('SilentTerraceScene');
    setPreviewState('active');
  }, []);

  const handleEnterLevel2 = useCallback(() => {
    setInspectingId(null);
    setThermalControlKilnId(null);
    engineRef.current?.start('EntangledGardenScene');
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
    setInspectingId(null);
    setThermalControlKilnId(null);
    engineRef.current?.resume();
    engineRef.current?.start('MainMenuScene');
    setGarden(null);
    setPreviewState('none');
    setActiveScreen(targetScreen);
  }, []);

  const handleCloseInspection = useCallback(() => {
    setInspectingId(null);
    terraceSceneRef.current?.setInspectingId(null);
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
  const inspectionInfo = inspectingId ? getInspectionInfo(inspectingId) : null;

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
                  hasSavedGame={level2Unlocked}
                  onContinue={handleEnterLevel2}
                  animateEmblem={animateUi}
                />
              )}
              {activeScreen === 'levels' && (
                <LevelSelection
                  onBack={() => setActiveScreen('main')}
                  onEnterPreview={handleEnterPreview}
                  onEnterLevel2={handleEnterLevel2}
                  level2Unlocked={level2Unlocked}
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
            <GameplayHUD
              garden={garden}
              onPause={handlePausePreview}
              pyrometerHud={pyrometerHud}
              kilnA={thermalHud.kilnA}
              kilnB={thermalHud.kilnB}
              sensor={thermalHud.sensor}
              filamentHud={filamentHud}
              productionHud={productionHud}
              contextText={
                inspectionInfo
                  ? `Inspecting: ${inspectionInfo.title}`
                  : hudContextText
              }
            />
            <ObjectInspectionPanel
              info={inspectionInfo}
              onClose={handleCloseInspection}
            />
            <ThermalControlPanel
              kiln={
                thermalControlKilnId
                  ? (terraceSceneRef.current?.getKilnSnapshot(thermalControlKilnId) ?? null)
                  : null
              }
              history={
                thermalControlKilnId
                  ? (terraceSceneRef.current?.getKilnHistory(thermalControlKilnId) ?? [])
                  : []
              }
              effect={
                thermalControlKilnId
                  ? (terraceSceneRef.current?.getKilnEffect(thermalControlKilnId) ?? null)
                  : null
              }
              onClose={() => setThermalControlKilnId(null)}
            />
            <GameOverModal
              isOpen={gameOverReason !== null}
              reason={gameOverReason ?? ''}
              onRestart={() => {
                setGameOverReason(null);
                engineRef.current?.resume();
                engineRef.current?.start(engineRef.current.getSnapshot().currentScene === 'EntangledGardenScene' ? 'EntangledGardenScene' : 'SilentTerraceScene');
              }}
              onMainMenu={() => {
                setGameOverReason(null);
                handleExitPreview('main');
              }}
            />
            <VictoryModal
              score={victoryScore}
              onReplay={() => {
                setVictoryScore(null);
                engineRef.current?.resume();
                engineRef.current?.start('SilentTerraceScene');
              }}
              onMainMenu={() => {
                setVictoryScore(null);
                handleExitPreview('main');
              }}
            />
            <Level2VictoryModal
              score={level2VictoryScore}
              onReplay={() => {
                setLevel2VictoryScore(null);
                engineRef.current?.resume();
                engineRef.current?.start('EntangledGardenScene');
              }}
              onMainMenu={() => {
                setLevel2VictoryScore(null);
                handleExitPreview('main');
              }}
            />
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
