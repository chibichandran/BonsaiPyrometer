# Handheld Pyrometer System (`v0.5.0`)

## 1. Architecture
- **`PyrometerController`** (`src/pyrometer/PyrometerController.ts`): Fixed-timestep movement controller with smooth acceleration (`1100 px/s²`), deceleration (`1400 px/s²`), max speed (`280 px/s`), precision speed (`110 px/s` with `Shift`), arrival tolerance (`3 px`), and docking state machine.
- **`DockingSystem`** (`src/pyrometer/DockingSystem.ts`): Defines 9 dockable anchors (`central-pyrometer`, `kiln-a`, `kiln-b`, `A1`–`A3`, `B1`–`B3`) and 5 inspectable-only anchors (`bonsai-left`, `bonsai-right`, `supply-reservoir`, `chute-a`, `chute-b`).
- **`MovementCollision`** (`src/physics/MovementCollision.ts`): Axis-separated movement resolution with boundary clamping and obstacle sliding (`collisionRadius = 15 px`).
- **Renderers:** `PyrometerProbeRenderer`, `CopperCableRenderer`, `DestinationMarkerRenderer`, `DockingIndicatorRenderer`.

## 2. Controls
- `WASD / Arrow Keys`: Move handheld pyrometer (overrides mouse destination)
- `Shift`: Precision movement mode (`110 px/s`)
- `Left Click`: Set destination or approach hovered object
- `Enter`: Dock at in-range dockable target (`<= 28 px`)
- `Right Click`: Cancel destination or disengage docked state
- `H`: Return to central home station and auto-dock
- `E`: Inspect nearby or selected object

## 3. Automated Tests
Run `npm run test` (`vitest run`) to execute both Phase 4 and Phase 5 test suites.
