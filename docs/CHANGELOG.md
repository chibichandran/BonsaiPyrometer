# Changelog

## [1.0.0] - Phases 8–20: Complete Release Integration
- **Phase 8 (`v0.8.0`):** Ceramic core integrity & meltdown mechanics (`CoreIntegrityModel`, `GameOverModal`).
- **Phase 9 (`v0.9.0`):** Ceramic core supply & production pipeline (`ProductionEngine`).
- **Phase 10 (`v0.10.0`):** Dynamic branch growth & canopy pruning (`PruningEngine`).
- **Phase 11 (`v0.11.0`):** Level 1 tutorial & 30-objective progression (`TutorialObjectiveTracker`).
- **Phase 12 (`v0.12.0`):** Level 1 100-point scoring & star ranking (`ScoringSystem`).
- **Phase 13 (`v0.13.0`):** Level 2 *The Entangled Garden* layout (`EntangledGardenLayout`).
- **Phase 14 (`v0.14.0`):** Multi-kiln symmetric thermal coupling (`CoupledThermalNetwork`).
- **Phase 15 (`v0.15.0`):** Dual output chute balancing (`ChuteBalancer`).
- **Phase 16 (`v0.16.0`):** Level 2 6-minute challenge, victory & scoring (`Level2Manager`).
- **Phase 17 (`v0.17.0`):** Web Audio API procedural sound system (`AudioEngine`).
- **Phase 18 (`v0.18.0`):** Versioned localStorage saves & 20 achievements (`SaveManager`, `AchievementManager`).
- **Phase 19 (`v0.19.0`):** QA report & lint/warning cleanup (`docs/QA_REPORT.md`).
- **Phase 20 (`v1.0.0`):** Final release integration & documentation.

## [0.7.0] - Phase 7: Color-Based Filament Matching System

### Implemented
- Added `FilamentEngine`, `FilamentConfig`, `FilamentTypes`, and `StabilizationController` (bounded proportional feedback around `675°C`).
- Upgraded `FilamentRenderer` with custom Canvas symbols, selection rings, and radial cooldown arcs, plus `FilamentConnectionRenderer`.
- Integrated two-step filament matching (`E` while docked) into `SilentTerraceScene`, `GameplayHUD`, and `ThermalControlPanel` (monitoring-only).
- Added Phase 7 Vitest suite (`src/tests/phase7.test.ts`) and `docs/FILAMENT_MATCHING.md`.

## [0.6.0] - Phase 6: Real-Time Kiln Temperature Simulation

### Implemented
- Added deterministic `ThermalEngine`, `KilnThermalModel`, `ThermalZones`, `ThermalWarnings`, `TemperatureHistory`, and `TemperatureSensor`.
- Updated `KilnRenderer` (connected chimneys, animated analog gauges, temperature-driven furnace glow) and `PyrometerRenderer` (animated 270° needle, LIVE/HOLD readout).
- Added `ThermalControlPanel` and `TemperatureGraph` (open via `E` when docked to Kiln A or Kiln B) and live 10 Hz `GameplayHUD` updates.
- Added Phase 6 Vitest suite (`src/tests/phase6.test.ts`) and `docs/THERMAL_SIMULATION.md`.

## [0.5.0] - Phase 5: Pyrometer Movement and Interaction

### Implemented
- Added `PyrometerController`, `PyrometerConfig`, `PyrometerTypes`, `DockingSystem`, and `MovementCollision`.
- Implemented `PyrometerProbeRenderer` (54×72 brass/pruning probe), `CopperCableRenderer` (Bezier cable), `DestinationMarkerRenderer`, and `DockingIndicatorRenderer`.
- Integrated keyboard (`WASD`/Arrows, `Shift` precision, `Enter` dock, `H` home return) and point-and-click movement into `SilentTerraceScene` and `GameplayHUD`.
- Added Phase 5 Vitest suite (`src/tests/phase5.test.ts`) and `docs/PYROMETER_SYSTEM.md`.

## [0.4.0] - Phase 4: Game Engine Expansion and Input Controls

### Implemented
- Added centralized `InputManager`, `KeyboardInput`, `PointerInput`, and `InputBindings` with focus-loss clearing and single-consumption transient states.
- Added geometric collision utilities (`Geometry.ts`, `HitTest.ts`).
- Added `InteractionRegistry` (14 selectable objects), `InteractionManager`, `InspectionData`, `TargetCursorRenderer`, `InteractionHighlightRenderer`, `ObjectInspectionPanel`, and contextual `GameplayHUD`.
- Added `RuntimeState` transition validation and Vitest unit test suite (`npm test`).

## [0.3.0] - Phase 3: Bonsai Terrace Environment

### Implemented
- Created Level 1 (*The Silent Terrace*) single-screen sunrise environment (`SilentTerraceScene`, `EnvironmentRenderer`, `SilentTerraceLayout`).
- Implemented layered renderers: `SunriseSkyRenderer`, `MountainRenderer`, `TerraceRenderer`, `TerraceBonsaiRenderer` (Morning Pine & Crimson Maple), `KilnRenderer`, `PyrometerRenderer`, `FilamentRenderer` (A1–A3, B1–B3), `SupplyRenderer` (20/20 cores), `ChuteRenderer` (Chute A & B), and `EnvironmentParticles`.
- Added `GameplayHUD` and `PreviewPauseMenu` with `ENTER TERRACE PREVIEW` flow from Level 1 details.
- Added dev-only `DebugOverlay` (`F3` toggle) and `validateLevelEnvironment()` layout validator.

## [0.2.0] - Phase 2: Main Menu and Navigation

### Implemented
- Added smooth `BootScene` to `MainMenuScene` transition (~2s auto-advance or Enter/Space/Click skip).
- Implemented `MainMenuScene` with cached twilight Japanese garden (`GardenBackground`), flickering stone lanterns (`LanternRenderer`), handcrafted bonsai tree (`BonsaiRenderer`), and pooled ambient particles (`ParticleSystem`).
- Added original SVG `EmblemIcon` and asymmetric `MainMenu` with `PLAY GAME`, disabled `CONTINUE`, `HOW TO PLAY`, `SETTINGS`, and `CREDITS`.
- Implemented `LevelSelection` with Level 1 details modal and locked Level 2 card.
- Implemented 7-section `HowToPlay` manual with filament symbols, 6-zone temperature gauge, and planned controls.
- Implemented `SettingsPanel` with Display (Fullscreen API, Particles, Reduced Motion, Ambient Animations) and Audio session preferences.
- Implemented `Credits` screen and full keyboard/mouse navigation.

## [0.1.0] - Phase 1: Project Initialization and Game Architecture

### Implemented
- Initialized React, TypeScript (strict mode), Vite, and ESLint project structure.
- Created centralized configuration (`src/config/constants.ts`, `src/config/gameConfig.ts`) and core types (`src/types/game.ts`).
- Implemented `CanvasManager` with 1280 × 720 logical resolution, 16:9 aspect ratio preservation, high-DPI scaling, and `screenToCanvas` coordinate conversion.
- Implemented `GameLoop` with `requestAnimationFrame`, fixed 1/60s timestep, tab-switch delta clamping, and duplicate-loop prevention.
- Implemented `SceneManager`, `GameEngine`, and `BaseScene` with clean React StrictMode lifecycle support.
- Implemented `BootScene` with dark jade gradient, layered mountains, procedural bonsai silhouette, antique brass frame, glowing kiln emblem, falling cherry blossom petals, and `prefers-reduced-motion` support.
- Added project documentation (`README.md`, `docs/GAME_DESIGN.md`, `docs/DEVELOPMENT_ROADMAP.md`).

### Planned (Future Phases)
- Main menu, level selection, and gameplay scenes (Phases 2–16).
- Audio, achievements, save system, and final polish (Phases 17–20).
