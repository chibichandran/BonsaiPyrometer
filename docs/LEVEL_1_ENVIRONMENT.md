# Level 1 — The Silent Terrace Environment (`v0.3.0`)

## 1. Environment Description
A peaceful Japanese mountain bonsai terrace at sunrise (`1280 × 720` fixed single-screen camera, `16:9` aspect ratio).

## 2. Rendering Layers
1. **Sky (`SunriseSkyRenderer`):** Warm sunrise gradient, golden sun, subtle rays, drifting clouds, distant birds.
2. **Mountains & Garden (`MountainRenderer`):** Four desaturated mountain layers, morning mist, distant pagoda, bamboo fencing.
3. **Terraces (`TerraceRenderer`):** Stone retaining walls, moss seams, wooden workstation platforms.
4. **Equipment:** Two bonsai trees, two ceramic kilns, six filament nodes, central pyrometer, supply reservoir, and two output chutes.
5. **Foreground (`EnvironmentParticles`):** Falling cherry blossom petals and morning dust.
6. **HUD (`GameplayHUD`):** Top bar (Level, Kiln A/B 25°C, Production 0/20, Pause) and bottom status bar.

## 3. Workstation Coordinates & IDs
| Object | ID | Position (X, Y) |
| :--- | :--- | :--- |
| Left Bonsai (Morning Pine) | `bonsai-left` | (235, 290) |
| Right Bonsai (Crimson Maple) | `bonsai-right` | (1045, 290) |
| Kiln A | `kiln-a` | (265, 445) |
| Kiln B | `kiln-b` | (1015, 445) |
| Central Pyrometer | `central-pyrometer` | (640, 365) |
| Supply Reservoir | `supply-reservoir` | (640, 565) |
| Output Chute A | `chute-a` | (310, 590) |
| Output Chute B | `chute-b` | (970, 590) |

## 4. Filament Nodes
- **Kiln A:** `A1` (Red / Flame) at (430, 315), `A2` (Blue / Snowflake) at (430, 385), `A3` (Yellow / Stabilize) at (430, 455)
- **Kiln B:** `B1` (Red / Flame) at (850, 315), `B2` (Blue / Snowflake) at (850, 385), `B3` (Yellow / Stabilize) at (850, 455)

## 5. Preview Navigation & Controls
- **Enter Preview:** `Main Menu → Play Game → The Silent Terrace → View Details → ENTER TERRACE PREVIEW`
- **Pause / Resume:** `Escape` or `P`
- **Dev Debug Overlay:** `F3` (development builds only)
