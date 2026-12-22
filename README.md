# Bonsai Pyrometer

A browser-based 2D logic, puzzle, and strategy game set inside miniature bonsai terraces.

**Current Phase:** Phase 4 — Game Engine Expansion and Input Controls (`v0.4.0`)

## Game Description

Set inside miniature bonsai terraces, **Bonsai Pyrometer** challenges players to match filament colors inside canopy-pruning pyrometer arrays and regulate kiln zones without melting fragile cores while balancing supply throughput between two competing output chutes and avoiding overgrowing branch knots.

- **Level 1 — The Silent Terrace:** A guided introductory stage where players learn filament matching, temperature regulation, and basic pruning.
- **Level 2 — The Entangled Garden:** An advanced multi-node stage featuring multiple kilns, competing output chutes, and dynamically growing branch knots that require rapid repositioning.

## Technology Stack

- **React** (UI shell & lifecycle integration)
- **TypeScript** (strict mode enabled)
- **Vite** (build tool & dev server)
- **HTML5 Canvas 2D** (1280 × 720 logical resolution, 16:9 aspect ratio, high-DPI scaling)
- **CSS** (custom properties & responsive viewport)
- **ESLint** (code quality & React hooks rules)

## Installation

```bash
npm install
```

## Development Commands

```bash
# Start local development server
npm run dev

# Type-check with TypeScript
npm run typecheck

# Lint codebase
npm run lint

# Build for production
npm run build
```

## Project Architecture

```text
BonsaiPyrometer/
  public/
    assets/
      images/
      audio/
      fonts/
  src/
    config/         # Centralized game constants and configuration
    engine/         # GameEngine, GameLoop, CanvasManager, SceneManager
    scenes/         # BaseScene and BootScene (future scenes planned)
    styles/         # CSS variables and global viewport styling
    types/          # TypeScript interfaces for engine, scenes, and state
    App.tsx         # React root mounting the Canvas engine
    main.tsx        # Application entry point
  docs/             # Game design, roadmap, and changelog
```

## Current Implemented Features (Phase 1 & Phase 2)

- Strict TypeScript + React + Vite + ESLint project setup
- Reusable HTML5 Canvas 2D engine (`GameEngine`, `CanvasManager`, `GameLoop`, `SceneManager`)
- Fixed 1/60s simulation timestep with tab-switch delta clamping
- Responsive 16:9 scaling (1280 × 720 logical resolution) with high-DPI support
- `BootScene` with ~2s entrance, safe skip (Enter/Space/Click), and smooth transition to `MainMenuScene`
- `MainMenuScene` featuring a cached twilight Japanese bonsai garden, stone lanterns, distant kiln, handcrafted bonsai tree, and pooled ambient particles (cherry blossoms, kiln embers, fireflies)
- Full keyboard- and mouse-accessible Main Menu (`PLAY GAME`, disabled `CONTINUE`, `HOW TO PLAY`, `SETTINGS`, `CREDITS`)
- `LevelSelection` with Level 1 preview modal and locked Level 2 card
- `HowToPlay` 7-section field manual with filament symbols, 6-zone temperature gauge, and planned controls
- `SettingsPanel` with Display (Fullscreen API, Particles, Reduced Motion, Ambient Animations) and Audio preference controls
- `Credits` screen
