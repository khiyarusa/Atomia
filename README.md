# ⚛️ Atomia 3.0
**A beautiful chemistry laboratory anyone can play with — for days.**
Build molecules atom by atom, watch real reactions, explore all 118 elements, complete missions and quests, and learn chemistry by touching it. No knowledge needed to start; deep enough for experts to stay. Works in English and Persian (full RTL), light and dark themes, on web and desktop (Windows/macOS/Linux).

[فارسی](README.fa.md) · [Release 3.0.0](https://github.com/khiyarusa/Atomia/releases/tag/v3.0.0)

## Screenshots (captured in CI, 54 images across fa/en × light/dark + WebGL tiers)
![Atomia home](docs/screenshots/home-en.png)
![Molecule builder](docs/screenshots/builder-en.png)
![Periodic table](docs/screenshots/periodic-en.png)
![Reactions lab](docs/screenshots/reactions-en.png)
![Home in Persian](docs/screenshots/home-fa.png)
![Light theme home](docs/screenshots/home-en-light.png)

- 🎨 **Rich adaptive WebGL lab:** glossy PBR-ish clearcoat atoms, fresnel rim, contact shadow grounding, batched symbol labels, lone-pair dots, charge labels, single/double/triple/aromatic bonds, electron shells, schematic orbital cloud, reaction particles (bubbles, flame, precipitate, heat shimmer, smoke), lab bench/glassware ambience, smooth orbit/zoom/pan camera — plus a 2D schematic fallback when WebGL is unavailable. Quality tiers **Lite / Balanced / High / Ultra** are auto-selected from device hints + measured frame time, user-overridable and persisted.
- 🧪 **Modes (8):** Molecule Builder (charges, bond order editor, bond removal, undo/redo, VSEPR-ish layout, live valence/formula/mass/name, JSON import/export, PNG share, keyboard path) · Reactions Lab (predict-first, multi-pathway reactions, balanced equations, stoichiometry/limiting reagent, temperature effect, replay, pH & titration tools) · Periodic Table (118 elements, search + group/block/state/metal-type filters, trend heatmaps for electronegativity/radius/melting point, 3D atom view, compare two elements) · Experiments & Quests (17 hand-designed missions in 6 chains, hints, stars, learning checks, reset) · Quiz & Learn (flashcards + adaptive quiz, spaced-repetition due cards, per-topic mastery, streaks) · Gallery (saved molecules with SVG thumbnails, search/filter, rename, PNG cards, JSON import/export) · Sandbox Physics (deterministic particles, bonds, heat/gravity, pause/step/reset, cap 220 with graceful degradation) · States Lab (temperature/pressure chamber, real units, ideal-gas readout, phase observations and presets).
- 🌍 **English + Persian (full RTL):** 300+ catalog strings with parity tests, localized digits, LTR-isolated formulas/equations, light + dark themes both passing WCAG AA token contrast.
- 🔬 **Honest chemistry:** rule-based valence/bonds + curated data only. 118 elements with electron configuration, standard state, uses/safety and measured/predicted provenance; 65 curated compounds (including 3 isomer pairs); 64 curated atom-balanced reactions with categories, energy direction, observations and safety. Unknown molecules never get invented names or properties. Not a quantum simulator.
- ♿ **Accessibility:** full keyboard paths, skip link, visible focus, screen-reader narration (molecule, reaction outcome, quiz/quest feedback, phase/goal changes), reduced motion, 44px touch targets, rem text scaling, color-blind-safe ✓/✗ and symbol+name labels.
- 🛡️ **Robustness & offline:** service-worker offline shell for web, fully offline desktop build, corrupt-save sanitizers, quota-safe storage, WebGL context-loss recovery with retry, ErrorBoundary with fa/en message + retry/reload, offline/update banners.
- 🖥️ **Light & fast:** initial JS ≈ 69 KB gzip (budget ≤ 300 KB), total JS ≈ 302 KB gzip (budget ≤ 1.5 MB), modes lazy-loaded, Three.js isolated, worker layout for large molecules, FCP ≈ 1 s and TTI ≈ 2 s on a 4× CPU / 4 Mbps throttled profile, long-session soak tested.

## Development
```bash
npm install
npm run typecheck
npm test
npm run validate:data
npm run build
node scripts/audit-counts.mjs     # reproducible content/test/LOC inventory
node scripts/e2e-beginner.mjs     # Playwright beginner E2E (en+fa)
node scripts/a11y-check.mjs       # accessibility checks across 48 screens
```
Workspace layout: `apps/studio` (React + Vite + Tauri), `packages/chem` (pure TS engine + solutions math), `packages/data` (validated datasets + zod schemas), `packages/render` (Three.js renderer, layout, sandbox, scene budgets), `packages/ui` (tokens, themes, i18n, a11y).

## CI & quality gates
- `.github/workflows/ci.yml`: typecheck, audit counts, data validation, 134 tests / 33 files, coverage gate (engine: 98.09% lines, 98.46% functions, 95.23% branches), build, shared bundle budget (initial ≤300 KB / total ≤1.5 MB gzip), **54-image visual diff**, throttled perf report (TTI, FCP, heap, 32-switch soak, per-tier frame budgets), **E2E beginner scenarios en+fa**, **a11y checks 48 screens / 1363 controls**.
- `.github/workflows/release.yml`: quality + screenshots + Tauri installers for Windows (exe+msi), Linux (deb/AppImage/rpm), macOS (dmg), then publishes the GitHub Release with installers and CI screenshots.

## Data (honest counts — verified by `scripts/audit-counts.mjs` in CI)
| Dataset | Real count |
| --- | ---: |
| Elements | **118** with full fa/en data (electron configuration, state, uses, hazards, provenance) |
| Compounds | **65** hand-curated, including 3 isomer pairs (Ethanol/Dimethyl ether, Acetic acid/Methyl formate, Glucose/Fructose) |
| Reactions | **64** hand-curated, atom-balanced, 8 categories, energy direction, observations, safety |
| Missions | **17** hand-designed missions across **6** story chains |
| Tests | **134** cases in **33** files + Playwright E2E + a11y checks in CI |
| CI screenshots | **54** (11 modes + periodic detail + more menu in fa/en × dark/light + 4 tiers × 2 languages, plus tier extras) |

## Gallery — real CI screenshots (Stage 38 baselines)
All images are captured by the CI `screenshots` job in headless Chromium from the built app and reviewed by `scripts/visual-diff.mjs`.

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
| <img src="docs/screenshots/home-en-light.png" width="400" alt="Home light English"> | <img src="docs/screenshots/home-fa-light.png" width="400" alt="خانه فارسی روشن"> |
| <img src="docs/screenshots/builder-en-light.png" width="400" alt="Builder light English"> | <img src="docs/screenshots/builder-fa-light.png" width="400" alt="مولکول‌ساز فارسی روشن"> |

WebGL quality tiers: see `docs/screenshots/builder-tier-{low,medium,high,ultra}-{en,fa}.png`.
Reports: [`docs/reports/visual-diff-report.md`](docs/reports/visual-diff-report.md) · [`docs/reports/perf-report.md`](docs/reports/perf-report.md) · [`docs/reports/coverage-summary.json`](docs/reports/coverage-summary.json) · [`docs/audit-v3.md`](docs/audit-v3.md) · [`docs/bug-sweep-v3.md`](docs/bug-sweep-v3.md) · [`docs/a11y-audit.md`](docs/a11y-audit.md) · [`docs/usability-v3.md`](docs/usability-v3.md).

## Status
Stages 00–39 complete — **Atomia 3.0.0** released. See `PROGRESS.md` and `CHANGELOG.md`.

## Creator / سازنده
- **Amin (امین)**
- Telegram: [@mozrd](https://t.me/mozrd)
- Rubika: @angosht0

## License
MIT
