# Color-Based Filament Matching System (`v0.7.0`)

## 1. Six-Node Configuration
- **Kiln A:** `A1` (Red / Flame), `A2` (Blue / Snowflake), `A3` (Yellow / Diamond)
- **Kiln B:** `B1` (Red / Flame), `B2` (Blue / Snowflake), `B3` (Yellow / Diamond)

## 2. Directional Matching
The **first selected node** determines the target kiln; the **second matching node** on the opposite kiln completes the connection:
- `A1 → B1` / `B1 → A1`: **Heat** target kiln (`100%` for `10s`, `4s` cooldown)
- `A2 → B2` / `B2 → A2`: **Cool** target kiln (`100%` for `6s`, `4s` cooldown)
- `A3 → B3` / `B3 → A3`: **Stabilize** target kiln around `675°C` (`15s`, `6s` cooldown; requires kiln within `600–750°C`)

## 3. Controls
- `Enter`: Dock at in-range filament node
- `E`: Select first filament or complete match at second filament
- `Right-Click` / `H`: Cancel pending filament selection
