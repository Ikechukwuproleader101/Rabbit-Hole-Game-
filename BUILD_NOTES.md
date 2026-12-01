# BUILD_NOTES — Step 0: Audit, Inventory & Asset Wiring

## 1. Asset Folder Name
Exact folder name in project root: `building block` (copied unchanged to `public/building-block/` so Vite serves every file cleanly over HTTP).

---

## 2. Complete Visual Inventory of `building block`

Every file in `building block` was opened and inspected visually, with dimensions and alpha transparency measured directly from the PNG files:

| File name | Size in px | What it shows | Has text baked in? | Transparent background? |
|---|---|---|---|---|
| `Banner.png` | 312 x 108 | White illustrated sitting rabbit with gray drop shadow on the left, followed by stylized white serif-curl text `"RABBIT HOLE"` | Yes (`RABBIT HOLE`) | Yes |
| `Comments.png` | 64 x 9 | Crisp black sans-serif text `"Comments"` | Yes (`Comments`) | Yes |
| `Connector01.png` | 341 x 298 | Terracotta brown (`#b96844`) L-shaped tunnel segment joining top edge and right edge, with a rounded bulbous outer elbow | No | Yes |
| `Connector02.png` | 303 x 296 | Terracotta brown (`#b96844`) curved L-shaped tunnel joining top edge and right edge, with a dipped inner notch and bowed lower-right arm | No | Yes |
| `Connector03.png` | 303 x 296 | Terracotta brown (`#b96844`) smooth sweeping curved L-bend joining top edge and right edge cleanly | No | Yes |
| `Connector04.png` | 370 x 293 | Terracotta brown (`#b96844`) straight orthogonal arms meeting at a chunky angled/chamfered corner block | No | Yes |
| `Connector05.png` | 271 x 306 | Terracotta brown (`#b96844`) organic winding arch/S-tunnel looping up from left, curving down, and flaring to the bottom-right | No | Yes |
| `Info bar 1.png` | 380 x 101 | Pale cream/beige horizontal banner (`#f2e1ca`) with centered black text `"No Twist Yet"`, overlapped at bottom center by a brown (`#b96844`) rectangle button with drop shadow and white stylized text `"TWIST"` | Yes (`No Twist Yet`, `TWIST`) | Yes |
| `Invisible rabbit.png` | 335 x 335 | Soft translucent/faded pale rabbit face peeking forward with ears up and two paws resting at bottom | No | Yes |
| `leaderboard.png` | 64 x 9 | Crisp black sans-serif text `"leaderboard"` | Yes (`leaderboard`) | Yes |
| `Nav Bar.png` | 367 x 36 | Three overlapping white folder-style tabs with curved top-right corners and soft bottom/right drop shadows labeled `"News"`, `"leaderboard"`, and `"Comments"` | Yes (`News`, `leaderboard`, `Comments`) | Yes |
| `News.png` | 30 x 9 | Crisp black sans-serif text `"News"` | Yes (`News`) | Yes |
| `Rectangle 28.png` | 80 x 22 | Solid light gray (`#d9d9d9`) flat rectangle | No | No |
| `Rectangle 29.png` | 80 x 22 | Solid light gray (`#d9d9d9`) flat rectangle | No | No |
| `Rectangle 30.png` | 151 x 28 | White horizontal strip with rounded top-right corner and dark shadow | No | Yes |
| `Rectangle 31.png` | 151 x 28 | White horizontal strip with rounded top-right corner and dark shadow | No | Yes |
| `Rectangle 32.png` | 151 x 28 | White horizontal strip with rounded top-right corner and dark shadow | No | Yes |
| `Rectangle 33.png` | 151 x 28 | White horizontal strip with rounded top-right corner and dark shadow | No | Yes |
| `Rectangle 34.png` | 167 x 36 | White folder-tab background shape with curved top-right corner and soft drop shadow | No | Yes |
| `Rectangle 35.png` | 167 x 36 | White folder-tab background shape with curved top-right corner and soft drop shadow | No | Yes |
| `Rectangle 36.png` | 167 x 36 | White folder-tab background shape with curved top-right corner and soft drop shadow | No | Yes |
| `Rectangle 37.png` | 167 x 36 | White folder-tab background shape with curved top-right corner and soft drop shadow | No | Yes |
| `Rectangle 38.png` | 115 x 36 | Narrower white folder-tab background shape with curved top-right corner and soft drop shadow | No | Yes |
| `Rectangle 39.png` | 115 x 36 | Narrower white folder-tab background shape with curved top-right corner and soft drop shadow | No | Yes |
| `Rectangle 40.png` | 115 x 36 | Narrower white folder-tab background shape with curved top-right corner and soft drop shadow | No | Yes |
| `Rectangle 41.png` | 115 x 36 | Narrower white folder-tab background shape with curved top-right corner and soft drop shadow | No | Yes |
| `Screen1.png` | 420 x 912 | Full splash frame: solid yellow (`#fecb00`) background with `Banner.png` centered horizontally (`left=15.2%`, `width=71.7%`, `top=37.6%`) | Yes (`RABBIT HOLE`) | No |
| `Screen2.png` | 420 x 912 | Full map frame: top `Nav Bar.png`, brown horizontal border line, square 5x5 burrow grid of dark brown circles (`#955033`) joined by brown tunnels (`#b96844`) with tiny root/crack marks & dirt specks, ghosted `Invisible rabbit.png` peeking in several holes, bottom brown divider line, empty yellow bottom area | Yes (`News`, `leaderboard`, `Comments`) | No |
| `Screen3.png` | 420 x 912 | Same burrow board + one opaque `Visible Rabbit.png` in bottom-left hole, plus `Info bar 1.png` (`"No Twist Yet"` + `"TWIST"` button) below the bottom divider line | Yes (Nav tabs, `No Twist Yet`, `TWIST`) | No |
| `Screen4.png` | 420 x 912 | Same top `Nav Bar.png` + HUD strip below it (`Carrot 2/6`, `Level 6`, `Saver [carrot icon]`, `Score 17` in white rectangular frames with brown borders), multiple `Visible Rabbit.png` on board, and info bar below showing twist text `"the rabbit on the left has just moved 2 spaces downwards. Sneeky!"` + `"TWIST"` button | Yes (Nav tabs, HUD labels/numbers, twist text, `TWIST`) | No |
| `Screen5.png` | 420 x 912 | Same as `Screen4.png`, with wide white modal box (`#ffffff`) overlaid across center of the map showing stylized brown heading `"Missed a Hole?"` and centered brown `"USE SAVER"` button with drop shadow | Yes (Nav tabs, HUD, `"Missed a Hole?"`, `"USE SAVER"`, twist text, `TWIST`) | No |
| `Tabloid - 1.png` | 2231 x 1224 | Component specification sheet on `#fecb00` yellow background with brown title box `"Building Blocks"`, labeling: `Invisible rabbit`, `Visible rabbit`, `Info bar 1`, `Info bar 2` (`Missed a Hole?` / `USE SAVER`), `Nav Bar`, and `Connector style 1` through `Connector style 5` | Yes (labels + component text) | No |
| `Visible Rabbit.png` | 335 x 335 | Opaque light cream/beige rabbit peeking forward with pink inner ears, dark brown eyes, whiskers, and two front paws | No | Yes |

---

## 3. Audit (Rule 9)

Audited the existing workspace before wiring Step 0:
1. **Removed prior invented/generated game code & UI:** Deleted all prior gameplay logic and custom UI/SVG components (`src/shared/game/`, `src/client/api/`, `src/client/level/`, `src/client/run/`, `src/client/map/`, and hand-styled components `GameScreen.tsx`, `RunOverScreen.tsx`, `SaverPrompt.tsx`, `MapStatic.tsx`, `Hole.tsx`, `Rabbit.tsx`, `InfoBar.tsx`, `Gallery.tsx`, `NavBar.tsx`, `PrimaryButton.tsx`).
2. **Removed invented splash copy & shadow:** Audited `src/client/components/Splash.tsx`, which previously included an un-designed `"Tap Anywhere to Play"` label (`text-xs font-mono ... animate-pulse`) and an added `drop-shadow-md` class. Removed both so the splash matches `Screen1.png` (`Banner.png` at ~74.3% width / max `312px` centered on `--bg`).
3. **Updated color sampling (`src/client/theme.css`):** Replaced approximated CSS colors (`--text-brand: #a8532e`, `--carrot: #f28c28`) with exact pixel hex values sampled directly from the PNG files.

---

## 4. Asset Manifest (`src/client/assets.ts`)

Every image path is centralized in `src/client/assets.ts` with URL-encoded filenames served from `public/building-block/`:
- `logo` -> `/building-block/Banner.png`
- `rabbitVisible` -> `/building-block/Visible%20Rabbit.png`
- `rabbitInvisible` -> `/building-block/Invisible%20rabbit.png`
- `infoBar1` -> `/building-block/Info%20bar%201.png`
- `infoBar2` -> `null` (no standalone PNG exported; present inside `Tabloid - 1.png` and `Screen5.png`)
- `navBar` -> `/building-block/Nav%20Bar.png`
- `connectorStyle1`..`connectorStyle5` -> `/building-block/Connector01.png`..`Connector05.png`
- `frameSplash` -> `/building-block/Screen1.png`
- `frameMap` -> `/building-block/Screen2.png`
- `frameNoTwist` -> `/building-block/Screen3.png`
- `frameTwist` -> `/building-block/Screen4.png`
- `frameMissed` -> `/building-block/Screen5.png`
- Additional exported fragments: `tabloid`, `news`, `leaderboard`, `comments`.

---

## 5. Theme Colors (`src/client/theme.css`)

Sampled directly from the PNGs:
- `--bg: #fecb00` (`Screen1.png`, `Screen2.png`, `Tabloid - 1.png`)
- `--tunnel: #b96844` (`Connector01.png`, `Tabloid - 1.png`)
- `--hole: #955033` (`Screen2.png` dark brown hole circles)
- `--text-brand: #b96844` (`Screen4.png` HUD labels & `Screen5.png` `"Missed a Hole?"`)
- `--button-bg: #b96844` (`Info bar 1.png` `"TWIST"` button & `Screen5.png` `"USE SAVER"` button)
- `--panel: #f2e1ca` (`Info bar 1.png` beige bar)
- `--surface-white: #ffffff` (`Nav Bar.png`, `Screen4.png` HUD chips, `Screen5.png` card)
- `--text-dark: #000000` (`Info bar 1.png` `"No Twist Yet"`, `Nav Bar.png` labels)
- `--carrot: #c05c00` (`Screen4.png` Saver carrot icon)

---

## 6. Missing Assets & Step 0 Placeholders

- `infoBar2` (`Missed a Hole?` + `USE SAVER`): no standalone PNG exists in `building block`; only present composited inside `Screen5.png` and `Tabloid - 1.png`.
- Custom font file: no font files exist in `building block` (display serif-curl typography for `"RABBIT HOLE"`, `"TWIST"`, `"USE SAVER"`, `"Carrot"`, `"Level"`, `"Saver"`, `"Score"`, `"Missed a Hole?"` is baked into PNGs; dynamic text uses local system sans-serif fallback).
- Step 0 `game` and `runOver` screen placeholders in `src/client/game.tsx` (marked `// PLACEHOLDER`), awaiting Phases 2–4.

---

## 7. Assumptions & Questions for the Owner

- **Assumptions:**
  - `Splash` renders `assets.logo` centered on `#fecb00` without extra text (`SPLASH_ENTRY = 'tap'`).
  - `Nav Bar.png` (`News`, `leaderboard`, `Comments`) appears at the very top of `Screen2.png`–`Screen5.png`, while the HUD row (`Carrot 2/6`, `Level 6`, `Saver`, `Score 17`) sits immediately below it in `Screen4.png` and `Screen5.png`. In `Screen2.png` and `Screen3.png`, that HUD row is omitted; for Phase 2 we will need to confirm whether `Screen4.png`'s HUD row is shown on live gameplay screens.
- **Questions for the owner:**
  1. Notice `Info bar 2` (`Missed a Hole?` / `USE SAVER`) does not have its own standalone PNG in `building block` (only `Info bar 1.png` does) — is rebuilding `Info bar 2` in HTML/CSS to match `Screen5.png` pixel-for-pixel acceptable, or should a standalone PNG be exported?
  2. Notice `Screen4.png` shows the white HUD bar (`Carrot 2/6`, `Level 6`, `Saver`, `Score 17`) right below `Nav Bar.png`, whereas `Screen2.png` and `Screen3.png` show only `Nav Bar.png` at the top. Should gameplay screens always display both `Nav Bar.png` and the `Carrot / Level / Saver / Score` HUD bar?
  3. Notice in `Screen2.png`–`Screen5.png`, the burrow board also has faint dark gray dirt specks and tiny crack lines around the perimeter, and the top-most row connects subtly upward with small tunnel stubs. Are those purely decorative texture or should the playable 5x5 board omit the stray top stubs so players aren't confused about tunnel paths?

---

## 8. Phase 1 Report: Game Logic (Pure TypeScript, No UI)

- **Built (`src/shared/game/`):**
  - `types.ts`: `Cell`, `Link`, `ConnectorStyle`, `GameMap`, `CurveballType`, `Curveball`, `LevelData`, `LevelResult`, `RunState`.
  - `rng.ts`: FNV-1a `hashString`, mulberry32 `createRng`, `randInt`, `shuffle`, `pick` (zero `Math.random()`).
  - `grid.ts`: `neighbours` in strict priority order (`UP`, `RIGHT`, `DOWN`, `LEFT`), `cellKey`, `sameCell`, `manhattan`.
  - `mapGen.ts`: `generateMap(dateKey, setIndex)` producing 12–16 connected holes, `0.35` extra link probability, and deterministic connector style `1..5`.
  - `movement.ts`: `linkedNeighbours`, `nextStep`, `walk`, `distancesFrom`, `stepToward` (no backtracking except dead ends).
  - `spawn.ts`: `pickSpawns(map, count, rng)`.
  - `curveballs.ts` & `resolve.ts`: both marked `// Answer logic. In production only the server may import this.` Implements `cranky`, `mirror`, `social`, `cavein`, and level resolution.
  - `difficulty.ts`, `level.ts`, `run.ts`: level table + growth formulas, `buildLevel` (up to 100 validated attempts for curveballs), `newRun`, and `applyLevelResult` (no saver carryover across sets).
  - `game.test.ts`: 7 Vitest test suites passing across 200 seeds (`npm test`).
- **Assumptions:**
  - **Cave-In center hole:** Since `(2, 2)` is not guaranteed to be an active hole on every generated map, `centerHoleFor(map)` picks the active hole with smallest Manhattan distance to `(2, 2)` (ties broken by smaller `row`, then smaller `col`).
  - **Score formula:** `+1` per caught rabbit (`config.SCORE_PER_CAUGHT_RABBIT`).

---

## 9. Phase 2 Report: Static Screens from Building Blocks

### What Was Built (`src/client/components/` & `src/client/game.tsx`)
- `Rabbit.tsx`: renders `assets.rabbitVisible` (`Visible Rabbit.png`) or `assets.rabbitInvisible` (`Invisible rabbit.png`), scaled uniformly.
- `Hole.tsx`: circular burrow holes matching `#955033` (~78% of cell / ~65px at 420px frame) with states `empty`, `carrot`, `rabbit`, `caught`, `escaped`.
- `NavBar.tsx`: renders `assets.navBar` (`Nav Bar.png`) at top, `#b96844` horizontal divider, and the 4-box HUD strip (`Carrot x/y`, `Level n`, `Saver`, `Score n`) from `Screen4.png`.
- `InfoBar.tsx`: beige panel (`#f2e1ca`) with centered dark text and a real `<button>` rendering the exact cropped `"TWIST"` button pixels from `Info bar 1.png`.
- `SaverPrompt.tsx`: dimmed backdrop over the map + centered white `#ffffff` card (`"Missed a Hole?"` + `"USE SAVER"` button) matching `Screen5.png`.
- `StaticMap.tsx`: square 5x5 grid with the 13 checkerboard holes from `Screen2.png` and hand-placed real connector PNG artwork (`Connector01.png`–`Connector04.png`), zero CSS tunnel bars or SVG lines.
- `GameScreen.tsx`: fixed `variant` (`idle`, `noTwist`, `twist`, `missed`) with fake data (`level: 6`, `carrots: 2/3`, `score: 17`, `saverAvailable: true`).
- `Gallery.tsx` (`#gallery` in dev): displays all components, all 5 connectors, and 390px comparisons next to `Screen1.png`–`Screen5.png`.
- `game.tsx`: edge-to-edge yellow (`#fecb00`) page background, centered column (`max-w-[430px]`, no horizontal scroll at 360px), and dev-only bottom switcher (`idle`, `noTwist`, `twist`, `missed`).

### Missing Assets (Placeholders Marked `// PLACEHOLDER: not in building blocks`)
1. `Hole.tsx` (`carrot`, `caught`, `escaped` states): minimal inline SVG carrot (`--carrot`), catch badge, and dashed miss ring.
2. `NavBar.tsx` (standalone `Saver` carrot icon): no standalone carrot PNG exists in `building block`; minimal inline SVG carrot dimmed (`opacity-30`) when unavailable.
3. `InfoBar` & `SaverPrompt` dynamic typography: no standalone font file exists in `building block`, so system sans-serif is used for dynamic labels while the `"TWIST"` button uses the cropped PNG artwork directly.
4. `runOver` screen in `game.tsx`: simple placeholder waiting for future phases.

### Design Match Report (Measured Values at 390px–420px Column Width)
Screenshot capture is unavailable in headless CLI, so exact measured coordinates and colors were matched against `Screen1.png`–`Screen5.png`:
- **Splash (`Screen1.png`):** `#fecb00` full-screen background; `Banner.png` scaled to `74.3%` (`max-w-[312px]`) matching `left=15.2%, width=71.7%` visible bounds. Difference: centered vertically with flexbox (`justify-center`) rather than fixed `top: 37.6%` so both inline feed and expanded frames stay centered cleanly.
- **Map & Grid (`Screen2.png`):** `Nav Bar.png` (`87.4%` width, top aligned) + `5px` `#b96844` horizontal divider (`y=84..88` in `Screen2`, `y=65..69` in `Screen4`). 5x5 square map uses 13 checkerboard holes (`#955033`, `~78%` cell diameter matching ~64px holes on 84px cells) and uniformly scaled `Connector01`–`Connector04` PNG sprites behind the holes. Difference: purely decorative perimeter dirt specks, tiny crack lines, and stray top-edge tunnel stubs from `Screen2.png` were omitted so tunnels match valid grid paths.
- **No Twist (`Screen3.png`):** `5px` `#b96844` bottom divider + `InfoBar` (`90.5%` width, `66px` `#f2e1ca` panel, `96x29` `"TWIST"` artwork overlapping `-15px` into `44px`-tall button hit box). Difference: phase 2 spec requires showing `NavBar` live text (`Carrot 2/3`, `Level 6`, `Saver`, `Score 17`) across all four variants, whereas `Screen2.png`/`Screen3.png` omitted the HUD chip row.
- **Twist (`Screen4.png`):** HUD chip row (`4` white `#ffffff` `#d6c28b`-bordered boxes with `#fecb00` number chips) + 8 visible `Visible Rabbit.png` sprites in the matching holes (`(0,0),(0,2),(0,4),(1,3),(2,0),(2,2),(3,1),(4,0)`) + `"the rabbit on the left has just moved 2 spaces downwards. Sneaky!"` text (`Screen4.png` spells `"Sneeky!"`, corrected to `"Sneaky!"` per design rules doc).
- **Missed (`Screen5.png`):** Same as `twist` with dimmed backdrop + `#ffffff` centered `SaverPrompt` (`max-w-[353px]`, `min-h-[123px]` matching `84%` width x `123px` height at `y=282..404`) + `#b96844` `"Missed a Hole?"` heading + `160x36` `"USE SAVER"` button. Difference: `Screen5.png` has no dark backdrop scrim; added `bg-black/35` per spec 3.2 (`"shown over the map with a dimmed backdrop"`).

---

## 10. Phase 3 Report: Map Renderer (`src/client/map/`)

### Connector Study (3.2)
Every connector PNG in `building block` was opened and measured:
1. **`Connector01.png` (`341x298`):** Rounded bulbous outer elbow connecting `UP` (`x=33..125`, center `79`, thickness `92px`) and `RIGHT` (`y=162..258`, center `210`, thickness `96px`, with slight inward dip to `75px` mid-arm). Connects two adjacent edges (`corner`).
2. **`Connector02.png` (`303x296`):** Arched/bowed L-curve connecting `UP` (`x=2..101`, center `51.5`, thickness `99px`) and `RIGHT` (`y=151..294`, center `222.5`, flared thickness `143px`). Connects `UP` and `RIGHT`, but the flared right arm is asymmetrical with the `99px` top arm.
3. **`Connector03.png` (`303x296`):** Smooth sweeping L-curve connecting `UP` (`x=2..71`, center `36.5`, thickness `69px`) and `RIGHT` (`y=219..294`, center `256.5`, thickness `75px`). Clean nearly symmetric elbow (`~28%` scaled arm thickness at cell edges).
4. **`Connector04.png` (`370x293`):** Straight orthogonal arms meeting at a chunky chamfered block connecting `UP` (`x=44..126`, center `85`, thickness `82px`) and `RIGHT` (`y=158..245`, center `201.5`, thickness `87px`). Clean symmetric elbow (`~28%` scaled arm thickness at cell edges).
5. **`Connector05.png` (`271x306`):** Organic winding U/S-loop exiting at `LEFT` (`y=83..128`, `45px`) and `BOTTOM` (`x=208..242`, `34px`) around empty space (plus a tiny right-edge pixel artifact at `y=260`). Arms do not converge on a hole center and differ in thickness (`34px` vs `45px`).

### What Was Built
- `src/client/map/tunnels.ts`: pure `buildTunnelTiles(map, seedKey)` computing per-hole `sides` (`up`, `right`, `down`, `left`), tile `type` (`end`, `straight`, `corner`, `T`, `cross`), deterministic `rotation` (`0 | 90 | 180 | 270`), and seeded `flip` (using `createRng`, zero `Math.random()`).
- `src/client/map/TunnelLayer.tsx`: tile renderer behind the holes. Uses uniform arm crops from `assets.connectorStyle1`–`4` (`w-[28%]` centered at `50%` cell edge midpoint so neighbours meet cleanly with zero gaps), plus full rotated corner silhouettes for `corner` tiles in Styles `3` and `4`. Style `5` (`Connector05.png`) is stopped per Rule 3.3 and rendered with `#b96844` straight fallback bars (`// PLACEHOLDER: not in building blocks`).
- `src/client/map/MapView.tsx`: layers `TunnelLayer`, 5×5 `Hole` grid (only active holes interactive, `>= 44x44px`), and dev-only SVG logic overlay drawing exact `map.links` lines.
- `src/client/components/GameScreen.tsx` & `Gallery.tsx`: replaced Phase 2 `StaticMap` (deleted `StaticMap.tsx`) with `MapView`. Added 3-seed gallery previews, 5-style comparison, `dateKey` input, and `showLogicOverlay` toggle.
- `src/client/map/tunnels.test.ts`: Vitest validation across 200 seeds confirming every link sets opposite tile sides, `totalSides === 2 * links.length`, valid tile types, and determinism.
- `src/shared/config.ts`: added Phase 3–5 flags (`PROMPT_DECLINE`, `SAVER_TIMING`, `REVEAL_MODE`, `ONE_ATTEMPT_PER_DAY`) and timings (`REVEAL_HOLD_MS`, `NEAR_MISS_MS`), and removed transition classes from `InfoBar.tsx`/`SaverPrompt.tsx` per the no-animation rule.

### Missing Assets & Placeholders
- `Connector05.png` straight bar fallback in `TunnelLayer.tsx` (`// PLACEHOLDER: not in building blocks`) because Style 5's loop cannot join orthogonal grid hole centers without breaking path agreement.

### Design Match Report (Phase 3)
- Verified `MapView` in `GameScreen` (`360–430px` portrait) and `#gallery` (`390px` frames): `5x5` square grid sits directly beneath the `#b96844` top divider and above the bottom divider; all tunnel arms exit at `50%` edge midpoints with `28%` cell thickness matching the visual weight in `Screen2.png`–`Screen5.png`, and match every `map.links` overlay segment cleanly.
- No CSS animations, transitions, keyframes, or sound added anywhere.

### Assumptions & Questions for the Owner
- **Assumptions:**
  - Styles `1` and `2` use straight vertical arm crops (`x=33..125` from `Connector01.png`, `x=2..101` from `Connector02.png`) across all tile types so neighbouring edges always join at exact `50%` midpoints without thickness steps (`Connector02`'s flared `143px` right arm vs `99px` top arm).
  - `REVEAL_MODE = 'run_ending_only'`, `PROMPT_DECLINE = 'backdrop_tap'`, `SAVER_TIMING = 'after_miss'`, `ONE_ATTEMPT_PER_DAY = false`, `PLACEMENT_COMPLETE_MODE = 'auto_on_last_carrot'`, `SPLASH_ENTRY = 'tap'`, `READY_MODE = 'auto'`.
- **Questions for the owner:**
  1. `Connector05.png` (Style 5) is a winding arch whose arms exit at different widths (`34px` vs `45px`) around empty space rather than radiating from a hole center, so per Rule 3.3 it was stopped and uses plain `#b96844` straight bars. Should we export a new `Connector05` corner/elbow piece matching the `~80px` symmetric arm geometry, or omit Style 5 from `mapGen`?
  2. `Connector02.png` flares from `99px` on its `UP` arm to `143px` on its `RIGHT` arm, so only its `UP` arm crop is used at tile edges to prevent a mismatch seam. Is keeping that uniform arm crop preferred, or should `Connector02` be adjusted to match `Connector03`/`04`?

---

## 11. Phase 4 Report: One Playable Level (Local, No Server)

### What Was Built
- `src/client/api/GameApi.ts`: `ClientLevel` (contains no `finalPositions`, no `curveball`, and no `targetIndex`) and `GameApi` type.
- `src/client/api/LocalGameApi.ts`: dev adapter (`// Dev adapter. In production the server does this.`) using `buildLevel` and `resolveLevel` from `src/shared/game/`, plus `getDateKey()` with `?date=YYYY-MM-DD` query override.
- `src/client/level/levelMachine.ts`: pure reducer (`loading -> ready -> flash -> placing -> resolving -> result`), enforcing carrot limits, active-hole validation, toggle removal, and strict state checks.
- `src/client/level/useLevel.ts`: owns single-timer scheduling per state (`LEVEL_TEXT_MS = 1200`, `flashMs`, `PLACEMENT_AUTO_DELAY_MS = 600`, `RESULT_HOLD_MS = 1200`), cancels auto-submit when carrots are removed, and cleans up every timer on state change or unmount.
- `src/client/components/GameScreen.tsx` & `src/client/game.tsx`: playable `GameScreen` driven by `useLevel` (with static preview preserved for `#gallery`), plus dev-only `"Replay level"`, level number picker, and `PLACEMENT_COMPLETE_MODE` toggle.
- `src/client/level/level.test.ts`: Vitest verification of reducer transitions, placing rules, fake-timer auto/cancel behavior, exact `flashMs`, and `LocalGameApi.getLevel` answer omission.

### Missing Assets (Marked `// PLACEHOLDER: not in building blocks`)
- `"Level N"` overlay box during `ready` state (`GameScreen.tsx`).
- `"Near miss!"` overlay box and API retry prompt (`GameScreen.tsx`).

### Design Match Report (Phase 4 Moments)
- **Ready:** `NavBar` + empty burrow holes (`MapView`), no `InfoBar`, centered `"Level N"` badge matching brand `#b96844` / `#ffffff`.
- **Flash:** `Visible Rabbit.png` displayed instantly in `level.rabbits` holes for exact `flashMs`, no `InfoBar`.
- **Placing (No Twist Yet / Curveball):** `Invisible rabbit.png` shown in un-trapped rabbit holes, orange placeholder carrots in trapped holes, live `Carrot x/y` counter updating immediately, `InfoBar` displaying `"No Twist Yet"` or `twistText` + `TWIST` button matching `Screen3.png` & `Screen4.png`.
- **Result:** Rabbits revealed at true `result.finalPositions` with `caught` / `escaped` hole states (`RESULT_HOLD_MS = 1200`).
- Zero CSS animations, transitions, or sound effects used.

---

## 12. Phase 5 Report: Full Run (Progression, Saver & Run Over)

### What Was Built
- `src/client/run/runController.ts`: pure orchestration helpers delegating directly to `applyLevelResult` in `src/shared/game/run.ts` (`canOfferSaver`, `resultHoldMsFor`, `resolveRunStep`), keeping all rules inside `src/shared/game/`.
- `src/client/run/useRun.ts`: React hook owning `RunState` (`newRun()`), session `bestLevel`, `showSaverPrompt`, `nearMissNotice`, `REVEAL_MODE` hold timing, saver accept (`NEAR_MISS_MS = 1200`), and backdrop decline (`PROMPT_DECLINE = 'backdrop_tap'`).
- `src/client/components/RunOverScreen.tsx`: placeholder Run Over screen (`// PLACEHOLDER: not in building blocks`) styled with `--bg`, `--surface-white`, `--tunnel`, `--text-brand`, `--button-bg`, displaying `"Run over"`, `"Level reached"`, `"Score"`, `"Best level (this session)"`, and `"Try again"`.
- `src/client/game.tsx`: wired `Splash` -> `useRun` -> `GameScreen` -> `RunOverScreen`.
- `src/client/run/run.test.ts`: Vitest suite verifying 10-level progression, map swaps at levels 4/7/10, curveballs at 3/6/9, saver resets/spend/decline/2-miss failure, `SAVER_ALLOWED_ON_CURVEBALL = false`, and `REVEAL_MODE`.

### Final Flags (`src/shared/config.ts`)
- `PLACEMENT_COMPLETE_MODE = 'auto_on_last_carrot'`
- `SPLASH_ENTRY = 'tap'`
- `READY_MODE = 'auto'`
- `PROMPT_DECLINE = 'backdrop_tap'`
- `SAVER_TIMING = 'after_miss'`
- `REVEAL_MODE = 'run_ending_only'`
- `ONE_ATTEMPT_PER_DAY = false`

### Missing Assets & Design Match Report (Phase 5)
- Added `RunOverScreen.tsx` (`// PLACEHOLDER: not in building blocks`).
- Compared `"Missed a Hole?"` overlay against `Screen5.png` (white centered card `#ffffff`, `#b96844` heading and `"USE SAVER"` button, dimmed backdrop outside card handles `declineSaver`).
- Zero animations, transitions, sound, or storage used.

---

## 13. Phase 6 Report: Server, Redis Storage & Daily Post

### What Was Built
- `src/shared/game/ranking.ts` & `daily.ts` (+ `rankingDaily.test.ts`): `rankValue(levelReached, score)` (level first, then score), `decodeRankValue`, UTC `dateKey` utilities, and `puzzleNumber(dateKey, launchDate)`.
- `src/shared/api.ts` & `config.ts`: shared API request/response contracts (`InitGameResponse`, `StartRunResponse`, `SubmitCarrotsResponse`, `ContinueRunResponse`, `RunOverSummary`, `LevelRecord`, error codes) and Phase 6–8 flags (`RESUME_POLICY = 'replay_level'`, `LEADERBOARD_SCOPE = 'subreddit'`, `FEED_ENABLED = true`, `SPLASH_SHOW_DAILY_INFO = false`).
- `src/server/keys.ts` & `src/server/store.ts`: Redis key schema (`run:{dateKey}:{userId}`, `best:{userId}`, `streak:{userId}`, `lb:day:{dateKey}`, `lb:all`, `names`, `feed`, `stats:{dateKey}`, `app:meta`, `post:day:{dateKey}`, 14-day TTL) wrapped behind `Store` (`createRedisStore` using `watch`/`multi`/`exec` for atomic max updates, plus `createMemoryStore` for Vitest tests).
- `src/server/core/gameService.ts` & `src/server/routes/api.ts`: server-authoritative `GET /api/init`, `POST /api/run/start`, `GET /api/run/level`, `POST /api/run/submit`, `POST /api/run/continue`. Uses Devvit `context.userId`/`username` exclusively (guests can play without Redis writes), enforces idempotent submit & `finalizeRun`, best-of-day updates, consecutive/gap streak logic, 50-item feed trim, and both `RESUME_POLICY` modes (`replay_level` and `forfeit_level`).
- `src/server/core/post.ts`, `menu.ts`, `scheduler.ts`, `triggers.ts`, `index.ts`, & `devvit.json`: daily post creation (`Rabbit Hole #NNN`, deduplicated per UTC day, storing `launchDate` once in `app:meta`), moderator menu item (`Create today's Rabbit Hole post`), and cron scheduler task (`0 0 * * *` -> `/internal/scheduler/daily-post`).
- `src/client/api/ServerGameApi.ts` & `apiProvider.ts` + client migration: switched default client API to `ServerGameApi` (same-origin `/api/*`), keeping `LocalGameApi` behind a dynamic dev-only `import.meta.env.DEV` loader (`?local=1`), plus placeholder `"Something went wrong. Tap to retry."` and `"Log in to save your score."`.
- Tests (`src/server/server.test.ts` & `src/client/prodImportBoundary.test.ts`): direct route handler coverage + build guard verifying zero production client imports of `resolve.ts` or `curveballs.ts`.

---

## 14. Phase 7 Report: Leaderboard, Stats & Feed

### What Was Built
- `src/server/core/gameService.ts` & `src/server/routes/api.ts`: implemented `GET /api/leaderboard?scope=today|all` (top 10 + player's own rank even outside top 10, read-only `own: null` when logged out), `GET /api/stats` (community pass rate & curveball stats capped to player's reached levels, revealing `curveballType` only after finishing that level), and `GET /api/feed` (newest 20 runs, gated behind `FEED_ENABLED`).
- `src/client/api/GameApi.ts`, `ServerGameApi.ts`, `LocalGameApi.ts`: added `getLeaderboard`, `getStats`, `getFeed`.
- `src/client/components/LeaderboardScreen.tsx` (`// PLACEHOLDER: not in building blocks`): Today / All time / Feed tabs in brand colors (`--bg`, `--surface-white`, `--tunnel`, `--text-brand`, `--button-bg`), highlighting own rank inside or below top 10, plus Back button.
- `src/client/components/RunOverScreen.tsx` & `Splash.tsx`: added daily streak, best level, community clear-rate line (`"N% of players cleared Level X today"`), and `"Leaderboard"` button on `RunOverScreen` only; gated `SPLASH_SHOW_DAILY_INFO` cleanly on `Splash.tsx` (`false` by default).
- `src/server/social.test.ts`: tests leaderboard ordering/ranking, logged-out read-only safety, stats anti-leak checks, and feed sorting/cap/toggle.

### Missing Assets (Marked `// PLACEHOLDER: not in building blocks`)
- `LeaderboardScreen.tsx` (leaderboard & feed views).
- Optional daily text line in `Splash.tsx` (disabled when `SPLASH_SHOW_DAILY_INFO = false`).

---

## 15. Phase 8 Report: Share & Feed Splash

### What Was Built
- `src/shared/game/share.ts` & `share.test.ts`: pure deterministic `buildShareText(summary, puzzleNumber)` generating padded `#NNN 🥕` header, per-level emoji summary (`🟩` caught, `🟨` saved miss, `🟥` un-saved miss, curveball label in parentheses), `>12` level collapsing (`first 4`, `...`, `last 4`), and `"Reached Level N | Score S"` footer without revealing coordinates or answers.
- `src/client/components/RunOverScreen.tsx`: added `"Share"` button copying text via `navigator.clipboard.writeText` with `"Copied!"` feedback (plus selectable read-only fallback textarea + `"Copy this and paste it in the comments."` if clipboard is blocked).
- `src/server/core/post.ts`: configured daily `submitCustomPost` with `entry: 'default'` (`splash.html` inline view), `#fecb00` background color, `textFallback`, and `postData` metadata (`appDisplayName: 'Rabbit Hole'`, description, button label, and `Banner.png` logo path; Devvit Web `@devvit/reddit` `0.15.6` uses inline HTML entrypoints rather than Blocks splash props).

### Open Decisions & Final Config Flags
- `ONE_ATTEMPT_PER_DAY = false`
- `RESUME_POLICY = 'replay_level'`
- `LEADERBOARD_SCOPE = 'subreddit'`
- `FEED_ENABLED = true`
- `SPLASH_SHOW_DAILY_INFO = false`
- `PLACEMENT_COMPLETE_MODE = 'auto_on_last_carrot'`
- `SPLASH_ENTRY = 'tap'`, `READY_MODE = 'auto'`, `PROMPT_DECLINE = 'backdrop_tap'`, `SAVER_TIMING = 'after_miss'`, `REVEAL_MODE = 'run_ending_only'`

---

## 16. Feedback Update: Per-Level Maze Pattern, Hole/Tunnel Proportions & Wrong-Guess `X` Feedback

- **`MAP_CHANGES_EVERY_LEVEL: true` (`src/shared/config.ts`, `src/shared/game/level.ts`):** Updated `buildLevel` so each level (`1, 2, 3, ...`) generates a fresh maze pattern, while curveballs remain on every 3rd level (`3, 6, 9, ...`) and Saver still resets per 3-level set.
- **Open Maze Growth (`src/shared/game/mapGen.ts`):** Updated frontier selection to prefer branching into lower-degree cells (`EXTRA_LINK_CHANCE = 0.18`) so generated mazes spread cleanly like `Screen3.png`/`Screen4.png` instead of forming tight blobs.
- **Visual Proportions (`Hole.tsx`, `TunnelLayer.tsx`, `MapView.tsx`):** Tuned holes to `62%` of cell size and tunnels to `36%` cell thickness with rounded center hubs beneath holes and subtle dirt specks, scaled rabbits to `320%` of the hole box and carrots to `82% x 94%`.
- **No Spoilers & `X` Icon Feedback (`GameScreen.tsx`, `Hole.tsx`):** Rabbits completely vanish during `placing` (showing only empty holes + tapped carrot markers), and `result` displays a red/white `X` icon (`state="wrong"`) on any incorrect carrot guess, caught rabbits on right guesses, and escaped indicators on missed rabbits.

---

## 17. Owner Override: Smooth Vector Tunnels Instead of Cropped Connector PNGs

- Per direct owner instruction (*"You are not also supposed to render the maze from the connectors image you have in the building block folder... get the sample of how a maze pattern is supposed to be from one of the screen in the building blocks folder"*), `TunnelLayer.tsx` now renders continuous smooth rounded SVG burrow paths (`#b96844`, `strokeWidth={8.2}`, `strokeLinecap="round"`, `strokeLinejoin="round"`) with smooth curved elbows modeled directly on `Screen3.png` / `Screen4.png` instead of cropping `Connector01..05.png` images.
- Holes refined to `58%` of cell size (`Hole.tsx`) with `w-[340%]` rabbit sprite scaling so tunnels, holes, rabbits, and carrots all maintain clean `Screen3.png` / `Screen4.png` proportions across every generated per-level maze.

---

## 18. Curated Vector Maze Templates & Strict Zero-Ghost Visibility (`rabbit_hole_ai_bugfix_architecture_specification.md`)

- **Predefined Curated Maze Blueprints (`src/shared/game/mazeTemplates.ts`):** Added 5 distinct verified templates (`classic_grid` matching `Screen3.png`/`Screen4.png` with inner loop link `["h31","h40"]` and `["h42","h44"]`, `twin_loops`, `serpent_tunnel`, `diamond_vault`, and `spiral_burrow`). `generateMap(dateKey, mapIndex)` rotates through `MAZE_TEMPLATES` deterministically per level.
- **Single `500x500` Vector Burrow Board (`MapView.tsx` & `TunnelLayer.tsx`):** Replaced tiled grid divs with one unified `<svg viewBox="0 0 500 500" preserveAspectRatio="xMidYMid meet">` board (`cx = col * 100 + 50`, `cy = row * 100 + 50`), rendering low-contrast outer-margin roots & pebbles (Layer 1), continuous smooth `<path strokeWidth={38}>` tunnels directly from template edges (Layer 2), `<circle r={34}>` holes (Layer 3), and interactive hole `<button>` hit targets with `touch-action: manipulation` (Layer 4).
- **Graph-Based Curveball Pathing (`src/shared/game/movement.ts`):** `linkedNeighbours` now sorts connected template neighbors by Requirement 3 priority (`UP` -> `RIGHT` -> `DOWN` -> `LEFT`), guaranteeing diagonal and multi-cell template edges resolve deterministically with dead-end-only backtracking.
- **Zero-Ghost Rabbit Visibility (`theme.css`, `Hole.tsx`):** Enforced `.rabbit-sprite` (`opacity: 0; visibility: hidden; pointer-events: none`) and only mount rabbits during `flash` and `result`.

---

## 19. Desktop / PC Responsive Layout Update

- **`NavBar.tsx`, `GameScreen.tsx`, `game.tsx`:** Updated wide viewports (`>= 640px` / PC view) to match the desktop layout mockup:
  - The 3 overlapping white folder tabs (`News`, `leaderboard`, `Comments`) and the brown `#b96844` horizontal divider span **100% edge-to-edge** across the PC screen width.
  - Below the full-width top bar, the HUD row, square `500x500` burrow maze (`sm:max-w-[min(410px,55dvh)]`), and `InfoBar` (`"No Twist Yet"` / twist text + `"TWIST"` button) stay cleanly centered over the full-bleed `#fecb00` background without the mobile bottom divider floating in empty space (`sm:hidden`).
  - Mobile viewports (`< 640px`) continue displaying the `Nav Bar.png` + `430px` portrait stack matching `Screen1.png`–`Screen5.png`.

---

## 20. Sound Effects Wiring

- Copied `Sounds/u_2fbuaev0zn-select-sound-121244.mp3` and `Sounds/Success 2a.wav` into `public/sounds/` and registered `soundHoleTap` and `soundWin` in `src/client/assets.ts`.
- Added `src/client/sound.ts` (`playHoleTapSound`, `playWinSound`) safely guarded for browser `Audio` playback.
- Triggered `playHoleTapSound()` on hole taps during `placing` (`GameScreen.tsx`) and `playWinSound()` when a level result passes (`useLevel.ts`).
