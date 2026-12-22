# Changelog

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
