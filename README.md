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
| Elements | 118 |
| Compounds | 62 hand-curated (v2 Stage 23; v1 had 933 incl. 784 templates) |
| Reactions | 62 hand-curated, atom-balanced (v2 Stage 23; v1 had 331 incl. 271 templates) |
| Quests | 140 template → hand-designed chains replace them in v2 Stage 25 |

See `docs/audit-v2.md` for the honest v1 audit and the v2 replacement plan. v2 replaces
template-generated data with hand-curated, sourced content and publishes exact new counts.

## Status
Stages 00–19 complete. See `PROGRESS.md` and `CHANGELOG.md`.

## Creator / سازنده
- **Amin (امین)**
- Telegram: [@mozrd](https://t.me/mozrd)
- Rubika: @angosht0

## License
MIT
