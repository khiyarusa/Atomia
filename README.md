# ⚛️ Atomia 5.0
**A true 3D, animated, colourful chemistry laboratory anyone can play with.**
Build molecules atom by atom in a glossy lit WebGL lab, watch reactions bubble, fizz and glow, explore all 118 elements, run freely in a 3D sandbox, complete story missions and learn chemistry by touching it. No knowledge needed to start; deep enough for experts to stay. Works in English and Persian (full RTL), light and dark lab themes, on web and desktop (Windows/macOS/Linux).

[فارسی](README.fa.md) · [Release 5.0.0](https://github.com/khiyarusa/Atomia/releases/tag/v5.0.0)

## Screenshots (real CI captures — 54 images, anti-paper pixel proof)
![Atomia home — true 3D lab hero](docs/screenshots/home-en.png)
![Molecule builder in 3D](docs/screenshots/builder-en.png)
![Reactions lab in 3D](docs/screenshots/reactions-en.png)
![Periodic table 3D element spotlight](docs/screenshots/periodic-en.png)
![States lab 3D chamber](docs/screenshots/states-en.png)
![Sandbox 3D atoms and bonds](docs/screenshots/sandbox-en.png)
![Home in Persian (RTL)](docs/screenshots/home-fa.png)
![Light lab theme](docs/screenshots/home-en-light.png)
- 🎨 **True 3D animated lab everywhere:** shared Three.js core with glossy PBR clearcoat atoms,
  generated environment reflections, key/rim/fill lights, ACES tone mapping, shadows, perspective
  orbit/zoom/pan with inertia, glossy bench/glassware/bokeh lab backdrop and day/night lab themes.
  Home hero water molecule rotates before any click; Builder, Reactions, Periodic, Missions, Quiz,
  Gallery, Sandbox and States are all real WebGL 3D. Temperature-scaled breathing atoms, spring
  bonds, snap/glow/break bursts, hover labels, ghost bond preview, gentle invalid-bond shake, 3D
  charge halos with ± legend; pooled GPU particles for bubbles/steam/smoke/precipitate/flame/colour
  waves; 3D states chamber; 3D sandbox physics. Quality tiers **Lite / Balanced / High / Ultra**
  auto-adapt (Lite is still shaded glossy 3D; DPR caps 1.0/1.5/2.0/2.0). Context loss/support shows an
  honest fa/en message + plain text description + retry — never a flat paper fallback.
- 🧪 **Modes (8):** Molecule Builder (charges, bond editor, undo/redo, VSEPR-inspired shape insight,
  free-build analysis, autosave + restore, JSON import/export, PNG share) · Reactions Lab (predict-first,
  multi-pathways, balanced equations, stoichiometry/limiting reagent, yield + rate teaching models,
  temperature effect, replay, pH/indicator/titration tools, browsable catalogue) · Periodic Table (118
  elements, combined filters, trend heatmaps + trend chart, 3D atom view, compare two elements) ·
  Experiments & Quests (19 hand-designed missions in 6 story chains with arcs, hints, stars, learning
  checks, reset) · Quiz & Learn (adaptive quiz, spaced repetition, mistake review, per-topic mastery,
  streaks) · Gallery (saved molecules, live 3D turntable + real WebGL-rendered thumbnails, collections, compare, rename, PNG cards from real render, strict
  JSON import/export, delete+undo) · Sandbox Physics & Tool Belt (deterministic particles up to 360,
  4 containers, 12 addable elements, heat/cool/stir/shake/pressure/light/electricity/catalyst/filter/
  evaporate/crystallize, thermometer/pH probe/balance/timer/magnifier, timeline undo/redo, named save
  slots, branch/duplicate/rename/delete+undo, autosave + crash recovery) · States Lab (temperature/
  pressure chamber, real units, ideal-gas readout, gas-law chart, phase observations and presets).
- 🌍 **English + Persian (full RTL):** **655** catalog strings rewritten warm and plain with fa/en
  parity, Persian-script and placeholder tests, localized digits, LTR-isolated formulas/equations,
  light + dark themes both passing WCAG AA token contrast, dismissible guided hints in every mode.
- 🔬 **Honest chemistry:** rule-based valence/bonds + curated data only. **118** elements with electron
  configuration, standard state, uses/safety and measured/predicted provenance; **77** hand-curated
  compounds including 3 isomer pairs; **74** hand-curated atom-balanced reactions with categories,
  energy direction, observations and safety; **19** missions. Includes indicators, solubility,
  electrochemistry basics, organic functional groups, periodic trend explanations, yield/rate models
  labeled as models, hazard guidance and a test-enforced forbidden-content safety list. Unknown
  molecules never get invented names or properties. Not a quantum simulator.
- 🎉 **Progression & delight:** XP/levels, daily streak, deterministic daily experiment suggestion,
  9 human fa/en achievements, cosmetic lab skins unlocked by level (never paywalls knowledge).
- ♿ **Accessibility:** full keyboard paths, skip link, visible focus, screen-reader narration,
  reduced motion, 44px touch targets, rem text scaling, color-blind-safe ✓/✗ and symbol+name labels.
  Automated a11y checks cover **52 screens** (all modes, periodic detail, command palette × fa/en ×
  dark/light). Keyboard orbit/zoom (arrows, +/-, 0/Home), live fa/en molecule narration.
- 🛡️ **Robustness & offline:** service-worker offline shell for web, fully offline desktop build,
  corrupt-save sanitizers, quota-safe storage, strict experiment import validation, WebGL context-loss
  recovery with retry, ErrorBoundary with fa/en message + retry/reload, offline/update banners.
- 🖥️ **Light & fast on weak systems:** adaptive tiers with dynamic resolution scaling, idle frame
  throttling, visibility pause, instancing/pooling, lazy per-mode chunks, Three.js isolated, worker
  layout, deferred weak-device hero behind a glossy skeleton, 5-minute soak with 0 B growth, measured
  hot-loop benchmark (`docs/perf-v5.md`). Weak-profile CI: initial JS ≈ 153 KB gzip (budget ≤ 300 KB
  / plan ≤ 1.5 MB), total JS ≈ 358 KB gzip, TTI ≈ 1.8 s on 4× CPU / 4 Mbps, flat 10 MB heap.
- 🧪 **Pixel proof that fails flat output:** deterministic Playwright SwiftShader screenshots on every
  CI run; committed thresholds check distinct colors ≥40, luminance gradient ≥80, bright specular
  ≥0.6%, shadow ≥1.5%, edges ≥1.2%, non-paper backdrop and 500 ms frame diff; a deliberate flat 2D
  fixture must fail. 54 CI screenshots + motion pairs archived every run; README images are CI shots.

## Verified counts
- **118** elements · **77** compounds · **74** reactions · **19** missions in **6** chains
- **655** bilingual fa/en strings · **54** tests / **210** cases · **54** CI screenshots
- Reports: `docs/audit-v5.md` (why v4 looked flat), `docs/perf-v5.md` (measured budgets & hot loops),
  `docs/bug-sweep-v5.md`, `docs/a11y-audit.md`, `docs/RELEASE-5.0.md`
- Honest limits: rule-based valence/bonds + curated data only (no quantum/ab-initio claims);
  VSEPR-inspired idealised layouts; 1 atm phase reference points; sandbox instruments are teaching
  models; installers unsigned (owner step); headless CI uses software graphics so GPU fps targets are
  reported with stall ceilings.

## Development
```bash
npm install
npm run typecheck
npm test
npm run validate:data
npm run build
node scripts/audit-counts.mjs           # reproducible content/test/LOC inventory
node scripts/bench-hotloops.mjs         # equivalent: npm run bench:hotloops
node scripts/visual-proof.mjs           # anti-paper pixel gate on screenshots
node scripts/e2e-beginner.mjs           # Playwright beginner E2E (en+fa)
node scripts/a11y-check.mjs             # accessibility checks across 52 screens
```
Workspace layout: `apps/studio` (React + Vite + Tauri), `packages/chem` (pure TS engine + solutions/kinetics), `packages/data` (validated datasets + zod schemas), `packages/render` (Three.js renderer, layout, sandbox, scene budgets), `packages/ui` (tokens, themes, i18n, a11y).

## CI & quality gates
- `.github/workflows/ci.yml`: typecheck, audit counts, data validation, **54 tests / 210 cases**,
  coverage, build, bundle budget, deterministic screenshots + anti-paper pixel proof + visual diff,
  throttled perf report (FCP/TTI/heap, 5-minute soak, draw calls, per-tier frames, weak p95 ceiling),
  beginner E2E fa+en and a11y checks across 52 screens.
- `.github/workflows/release.yml`: quality + screenshots + Tauri installers for Windows (exe+msi),
  Linux (deb/AppImage/rpm), macOS (dmg) with installer-size budgets, then publishes the GitHub Release
  with installers and CI screenshots archive.

## Data (honest counts — verified by `scripts/audit-counts.mjs` in CI)
| Dataset | Real count |
| --- | ---: |
| Elements | **118** with fa/en data (electron configuration, state, uses, hazards, provenance) |
| Compounds | **77** hand-curated, including 3 isomer pairs |
| Reactions | **74** hand-curated, atom-balanced, 8 categories, observations, safety |
| Missions | **19** hand-designed missions across **6** story chains |
| Strings | **635** bilingual catalog strings with parity tests |
| Tests | **195** cases in **50** files + Playwright E2E + a11y checks in CI |
| CI screenshots | **54** (all modes + periodic detail + more menu + 4 tiers in fa/en × dark/light) |

## Gallery — real CI screenshots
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
| <img src="docs/screenshots/periodic-en-light.png" width="400" alt="Periodic light English"> | <img src="docs/screenshots/periodic-fa-light.png" width="400" alt="جدول تناوبی فارسی روشن"> |

WebGL quality tiers: see `docs/screenshots/builder-tier-{low,medium,high,ultra}-{en,fa}.png`.
Reports: [`docs/perf-v4.md`](docs/perf-v4.md) · [`docs/reports/visual-diff-report.md`](docs/reports/visual-diff-report.md) · [`docs/reports/perf-report.md`](docs/reports/perf-report.md) · [`docs/reports/coverage-summary.json`](docs/reports/coverage-summary.json) · [`docs/audit-v4.md`](docs/audit-v4.md) · [`docs/bug-sweep-v4.md`](docs/bug-sweep-v4.md) · [`docs/chemistry-v4.md`](docs/chemistry-v4.md) · [`docs/freedom-v4.md`](docs/freedom-v4.md) · [`docs/effects-v4.md`](docs/effects-v4.md) · [`docs/modes-v4.md`](docs/modes-v4.md) · [`docs/texts-v4.md`](docs/texts-v4.md) · [`docs/a11y-audit.md`](docs/a11y-audit.md).

## Status
Stages 00–49 complete — **Atomia 4.0.0** released. See `PROGRESS.md` and `CHANGELOG.md`.

## Creator / سازنده
- **Amin (امین)**
- Telegram: [@mozrd](https://t.me/mozrd)
- Rubika: @angosht0

## License
MIT
