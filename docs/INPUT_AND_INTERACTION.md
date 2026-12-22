# Input and Interaction System (`v0.4.0`)

## 1. Architecture
- **`InputManager`** (`src/input/InputManager.ts`): Coordinates `KeyboardInput` and `PointerInput`, tracks `activeMethod` (`keyboard` | `pointer`), clears held inputs on window `blur` and `visibilitychange`, and consumes transient `pressed`/`released` states once per fixed update.
- **`InteractionManager`** (`src/interaction/InteractionManager.ts`): Updates the targeting reticle (`320` logical px/s), resolves priority-ordered hit tests, and manages `IDLE`, `HOVERING`, `SELECTED`, and `INSPECTING` states.
- **`InteractionRegistry`** (`src/interaction/InteractionRegistry.ts`): Registers all **14** selectable objects from `SILENT_TERRACE_LAYOUT`.

## 2. Active Controls (Phase 4)
| Input | Action |
| :--- | :--- |
| `W / A / S / D` or `Arrow Keys` | Move targeting cursor |
| `Mouse Movement` | Aim targeting cursor |
| `Left Click` / `Enter` | Select hovered object (or clear on empty space) |
| `E` | Inspect targeted or selected object |
| `Right Click` | Cancel selection |
| `Escape` | Close inspection panel / return / pause |
| `P` | Pause or resume preview |
| `1` / `2` | Quick-select Kiln A / Kiln B |
| `F3` | Toggle development debug overlay |

## 3. Reserved Future Controls
- `Space` (Branch pruning), `Q` (Redirect supply left), `F` (Redirect supply right), `R` (Restart level), `3` / `4` (Level 2 kilns).

## 4. Automated Tests
Run `npm run test` (`vitest run`) to execute unit tests for geometry, hit testing, input consumption, cursor movement, priority/selection, and runtime state transitions.
