# ⚛️ Atomia
**A beautiful chemistry laboratory anyone can play with — for days.**
Build molecules atom by atom, watch real reactions, explore all 118 elements, complete experiments and quests, and learn chemistry by touching it. No knowledge needed to start; deep enough for experts to stay.

## Screenshots (rendered in CI)
![Atomia home](docs/screenshots/home-en.png)
![Molecule builder](docs/screenshots/builder-en.png)
![Periodic table](docs/screenshots/periodic-en.png)
![Reactions lab](docs/screenshots/reactions-en.png)
![Home in Persian](docs/screenshots/home-fa.png)

- 🎨 Gorgeous WebGL 3D atoms (instanced glossy spheres, CPK colors, soft lighting, labels) with adaptive quality tiers — smooth on weak machines.
- 🧪 Modes: Molecule Builder · Reactions Lab · Periodic Table Explorer · Experiments & Quests · Quiz & Learn · Gallery · Sandbox Physics · States Lab.
- 🌍 English + Persian (full RTL), beginner-first UI: 3-door home, 2-minute water tour, one clear action per screen.
- 🔬 Honest chemistry: rule-based valence/bonds + curated compound/reaction databases. Unknown molecules are never given invented names. Not a quantum simulator.
- 🖥️ Windows/macOS/Linux desktop (Tauri 2) + web build. Heavy builds/renders/installers run on GitHub Actions.

## Development
```bash
npm install
npm run typecheck
npm test
npm run validate:data
npm run build
```
Workspace layout: `apps/studio` (React + Vite + Tauri), `packages/chem` (pure TS engine), `packages/data` (versioned datasets + zod schemas), `packages/render` (Three.js renderer, layout, sandbox), `packages/ui` (tokens, i18n, a11y).

## CI & release
- `.github/workflows/ci.yml` runs typecheck, data validation, tests, web build and gzip bundle budget (<1.5 MB).
- `.github/workflows/release.yml` renders screenshots and builds Tauri installers for Windows/macOS/Linux (see `docs/RELEASE.md`).

## Data (honest counts)
| Dataset | Real count (Stage 20 audit) |
| --- | ---: |
| Elements | 118 with electron configuration, standard state, uses, hazards and predicted-value provenance |
| Compounds | 65 hand-curated, including 3 common isomer pairs (Stage 33; v2 had 62) |
| Reactions | 64 hand-curated, atom-balanced, categorized with energy direction (Stage 33; v2 had 62) |
| Quests | 17 hand-designed missions across 6 story chains (v2 Stage 25) |

See `docs/audit-v2.md` for the honest v1 audit and the v2 replacement plan. v2 replaces
template-generated data with hand-curated, sourced content and publishes exact new counts.

## Status
Stages 00–19 complete. See `PROGRESS.md` and `CHANGELOG.md`.


## Gallery — real CI screenshots (Stage 28)
All images below were captured by the CI `screenshots` job in headless Chromium (English + Persian, reduced motion) from the built app, then reviewed by `scripts/visual-diff.mjs`.

| English | فارسی (RTL) |
| --- | --- |
| <img src="docs/screenshots/home-en.png" width="400" alt="Home English"> | <img src="docs/screenshots/home-fa.png" width="400" alt="خانه فارسی"> |
| <img src="docs/screenshots/builder-en.png" width="400" alt="Molecule Builder English"> | <img src="docs/screenshots/builder-fa.png" width="400" alt="مولکول‌ساز فارسی"> |
| <img src="docs/screenshots/reactions-en.png" width="400" alt="Reactions Lab English"> | <img src="docs/screenshots/reactions-fa.png" width="400" alt="آزمایشگاه واکنش فارسی"> |
| <img src="docs/screenshots/periodic-en.png" width="400" alt="Periodic Table English"> | <img src="docs/screenshots/periodic-fa.png" width="400" alt="جدول تناوبی فارسی"> |
| <img src="docs/screenshots/states-en.png" width="400" alt="States Lab English"> | <img src="docs/screenshots/states-fa.png" width="400" alt="آزمایشگاه حالت‌ها فارسی"> |
| <img src="docs/screenshots/sandbox-en.png" width="400" alt="Sandbox Physics English"> | <img src="docs/screenshots/sandbox-fa.png" width="400" alt="فیزیک آزاد فارسی"> |
| <img src="docs/screenshots/quests-en.png" width="400" alt="Missions English"> | <img src="docs/screenshots/quests-fa.png" width="400" alt="مأموریت‌ها فارسی"> |
| <img src="docs/screenshots/quiz-en.png" width="400" alt="Quiz English"> | <img src="docs/screenshots/quiz-fa.png" width="400" alt="آزمون فارسی"> |
| <img src="docs/screenshots/gallery-en.png" width="400" alt="Gallery English"> | <img src="docs/screenshots/gallery-fa.png" width="400" alt="گالری فارسی"> |
| <img src="docs/screenshots/design-en.png" width="400" alt="Design System English"> | <img src="docs/screenshots/design-fa.png" width="400" alt="سیستم طراحی فارسی"> |
| <img src="docs/screenshots/about-en.png" width="400" alt="About English"> | <img src="docs/screenshots/about-fa.png" width="400" alt="درباره فارسی"> |

### WebGL quality tiers (fresh CI captures)
| Low | Medium | High |
| --- | --- | --- |
| <img src="docs/screenshots/builder-tier-low-en.png" width="260" alt="Builder low tier"> | <img src="docs/screenshots/builder-tier-medium-en.png" width="260" alt="Builder medium tier"> | <img src="docs/screenshots/builder-tier-high-en.png" width="260" alt="Builder high tier"> |

Visual QA report: [`docs/reports/visual-diff-report.md`](docs/reports/visual-diff-report.md) ·
Compiled quality-tier artifacts include Persian tier captures (`builder-tier-*-fa.png`) in `docs/screenshots/`.

## Creator / سازنده
- **Amin (امین)**
- Telegram: [@mozrd](https://t.me/mozrd)
- Rubika: @angosht0

## License
MIT
