# Rabbit Hole

A daily Reddit memory and deduction puzzle built with **Devvit Web**, **React 19**, **Tailwind CSS 4**, **Vite**, and **Hono**.

Watch rabbits pop out of a 5×5 burrow tunnel network, remember their holes before they fade away, deduce the Twist movement rules on every 3rd level, and place carrot traps before the countdown hits `0:00:00`.

---

## How to Play

1. **Watch the Flash:** Rabbits appear briefly in the burrow holes (`Visible Rabbit`), visibly fade, and disappear into the tunnels.
2. **Place Carrot Traps:** Tap holes to mark where the rabbits are hiding while the per-level `1:00:00` (`M:SS:CC`) timer counts down.
3. **Read the Twist (Levels 3, 6, 9, …):** Every third level introduces a tunnel movement twist shown in the bottom info bar:
   - **Cranky Shift:** The top-most rabbit moves 3 steps along the tunnel.
   - **Mirror Hop:** The bottom-most rabbit jumps to its horizontally mirrored hole.
   - **Social Hop:** The left-most rabbit moves 1 step closer to the right-most rabbit along the shortest tunnel path.
   - **Cave-In:** The right-most rabbit's hole is blocked, so it retreats 1 step toward the center of the board.
4. **Retry Without Losing Progress:** Catch every rabbit to advance to the next level. Missing a hole or running out of time triggers **Missed a Hole?**, where you can jump straight to **Leaderboard** or **Retry Level** to replay the failed level (rather than restarting at Level 1).

---

## Features

- **Daily Seeded Puzzles & Automated Posts:** Every UTC day generates deterministic maps and rabbit layouts from the date seed. Includes both a scheduled daily cron job (`/internal/scheduler/daily-post`) and a moderator menu action (`Create today's Rabbit Hole post`) that create deduplicated `Rabbit Hole #NNN` splash posts.
- **Server-Authoritative Gameplay:** In production, rabbit final positions and curveball resolution (`resolve.ts`, `curveballs.ts`) stay strictly on the Hono/Devvit server backed by Redis (`src/server/prodImportBoundary.test.ts` enforces this boundary).
- **Leaderboards & Daily Streaks:** Track `Today`, `All time`, and recent completion `Feed` rankings (ordered by highest level reached, then score) alongside daily play streaks.
- **Web Audio & Animations:** Preloaded Web Audio API sound effects (background theme loop, hole tap, level clear, and level miss) with `HTMLAudioElement` fallback, plus short CSS animations that respect `prefers-reduced-motion`.

---

## Project Layout

```text
├── devvit.json                 # Devvit entrypoints (splash/game), scheduler, menu & triggers
├── public/
│   ├── building-block/         # Runtime sprites, banners, and tunnel artwork
│   └── sounds/                 # Bundled runtime audio assets (.mp3 / .wav)
└── src/
    ├── client/                 # React UI, splash/game entrypoints, audio, timer & local dev adapter
    │   ├── api/                # GameApi interface, ServerGameApi & LocalGameApi (?local=1)
    │   ├── components/         # NavBar, InfoBar, Splash, WoodButton, Hole, MissedHolePopup, LeaderboardScreen
    │   ├── level/              # Level state machine, useLevel & rAF M:SS:CC countdown timer
    │   ├── map/                # Burrow board SVG & tunnel renderer
    │   └── run/                # Run progression hook & timing helpers
    ├── server/                 # Hono API, Redis store, daily custom post creation, scheduler & menu routes
    └── shared/                 # Shared config, API contracts, deterministic map/level/curveball logic
```

---

## Getting Started

### Prerequisites

- **Node.js `>= 24.0.0`** (see `engines` in `package.json`)
- A Reddit developer account for testing and deploying on Devvit

### Setup & Local Development

```bash
npm install
```

#### Run on Reddit (Devvit Playtest)

```bash
npm run login   # Authenticate Devvit CLI with your Reddit account
npm run dev     # Starts devvit playtest (builds client/server and watches changes)
```

#### Preview Offline in a Browser

For local UI testing without connecting to Reddit, start Vite directly (`npx vite`) and append `?local=1` to use `LocalGameApi`:

- **Game view:** `/game.html?local=1`
- **Splash screen → Game:** `/game.html?local=1#splash`
- **Inline Reddit splash card:** `/splash.html`
- **UI component gallery:** `/game.html?local=1#gallery`

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Run `devvit playtest` against the dev subreddit |
| `npm run build` | Build client and server bundles (`vite build`) |
| `npm run test` | Run the full Vitest suite (`vitest run src`) |
| `npm run test:types` | Type-check client, server, and shared projects (`tsc --build`) |
| `npm run lint` | Run ESLint across `src/` |
| `npm run prettier` | Format workspace files with Prettier |
| `npm run login` | Log in to Devvit CLI |
| `npm run deploy` | Type-check, lint, and upload a new Devvit version (`devvit upload`) |
| `npm run launch` | Run `deploy` and publish (`devvit publish`) |

---

## License

BSD-3-Clause — see [LICENSE](LICENSE).
