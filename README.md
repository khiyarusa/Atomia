# ⚛️ Atomia 7.0
**A true 3D, animated, colourful chemistry laboratory anyone can play with — now tidier, livelier and deeper.**

Open the app and one big button says **Build a molecule**. Build water, watch reactions bubble and glow, explore all 118 elements, run a free 3D sandbox, complete short story missions, practice with friendly quizzes and keep your creations in a living 3D gallery. No account, no cost, works offline, full English + Persian (RTL), light and dark lab themes, web and desktop (Windows / macOS / Linux).

[فارسی](README.fa.md) · [Release 7.0.0](https://github.com/khiyarusa/Atomia/releases/tag/v7.0.0)

## Screenshots (real CI captures — desktop 1280×800, mobile 390×844, light/dark, anti-paper pixel proof)
![Atomia home — true 3D lab hero](docs/screenshots/home-en.png)
![Molecule builder in 3D](docs/screenshots/builder-en.png)
![Reactions lab in 3D](docs/screenshots/reactions-en.png)
![Periodic table 3D element spotlight](docs/screenshots/periodic-en.png)
![States lab 3D chamber](docs/screenshots/states-en.png)
![Sandbox 3D atoms and bonds](docs/screenshots/sandbox-en.png)
![Home in Persian (RTL)](docs/screenshots/home-fa.png)
![Light lab theme](docs/screenshots/home-en-light.png)

## What v7 adds (real living 3D scenes + screenshot truth gates)
- **Richer lab everywhere:** glossy PBR element materials with procedural bump/roughness + rim, key/fill/rim/hemisphere lights + generated environment, lab bench/grid, glassware with coloured liquids, periodic-table wall poster, coloured ambient dust, contact shadows, ACES tone-mapped post pipeline (bloom/DOF/vignette by tier), closer deterministic framing.
- **Atom & molecule detail:** detailed nucleus cluster (protons = Z, common-isotope neutrons), electron shell rings with moving electrons and highlighted valence shell in Periodic detail/spotlight, chemically correct bond geometry (water 104.5°, methane tetrahedral, CO₂ linear, ammonia ~107°), visible bond orders, collision-avoided labels with ion notation, VSEPR-inspired layouts (honest limit).
- **Living scenes:** N₂/H₂O/CO₂/CH₄-style home trio, builder example hologram + rich templates, glowing caffeine gallery piece, micro-atomic element study, glassware reactions with data-driven bubbles/heat/precipitate/flame (no reaction = no fireworks) + teaching timeline scrub/pause/step, temperature/pressure state chamber, 54-particle sandbox, live 3D quiz clue and mission target.
- **Screenshot truth system:** every CI screenshot has scene/tier/theme/lang/viewport/seed/commit/census/metrics provenance + sidecar JSON; `scripts/v7-gates.mjs` enforces plan §5.2 pixel floors (colours, entropy, luminance, edges, saturation, flat share, highlights/shadows, subject coverage, hue diversity, animation delta, cross-scene DIVERSITY) on canvas regions plus live census vs committed manifests, and four committed negative fixtures (plain circles, empty stage, flat UI, frozen rich) that must fail at every tier floor. Baselines change only through explicit reviewed refresh dispatch; contact sheet artifact; metrics/property tests.
- **UI & words:** home shows max 3 primary choices with all labs behind one quiet disclosure; Comfortable/Compact spacing setting; creator corner links in About (Telegram @mozrd, Rubika @angosht0); copy lint purge list; 84-combo fa/en × sizes × 200% vertical-text DOM regression (0 violations across 9,575 text elements) + random-string property test.

## What makes v7 special
- 🧹 **Spacious, uncluttered, beginner-first:** home has one primary CTA (Build a molecule), two quieter
  paths (Play missions, Explore elements) and a calm 8-card mode grid with CSS-only living mini-visuals.
  Progress, achievements, daily idea and cosmetic skins live in a collapsed "Your journey" panel. The
  topbar is slim (brand/back/room, search, help `?`, theme, language, Settings sheet grouped by
  Appearance / Motion & quality / Language / Accessibility / Data & help). Advanced tools sit behind clear
  "More" disclosures.
- 🎨 **Design system 3.0 & lively motion:** roomy 4/8/12/16/24/32/48 spacing, 8 mode hues with WCAG AA
  contrast in dark + light, motion tokens 120/200/320/480 ms with spring variants, animated cards, sheen
  buttons, toggles, sliding tabs, sliders with value bubbles, skeleton shimmer, tooltips, ambient orbs,
  animated gradient hero. Every animation respects `prefers-reduced-motion` and a weak-tier profile.
- 🧪 **True 3D lab in every mode:** shared Three.js core with glossy PBR clearcoat atoms, generated
  environment reflections, key/rim/fill lights, ACES tone mapping, soft shadows, orbit/zoom/pan with
  inertia, glossy bench/glassware/bokeh backdrop, day/night lab themes. Home hero water molecule alive
  before any click; Builder, Reactions, Periodic, Missions, Quiz, Gallery, Sandbox and States all real
  WebGL 3D. Honest fa/en fallback message + text description + retry when WebGL is unavailable/lost.
- 🫧 **Living chemistry details:** builder tray search, recently used atoms, drag-out ghost, valence
  meter, animated formula tokens, compound celebration, quick templates, Tidy layout, approximate
  Measure overlay (labelled not lab geometry); reaction pour/rise + warm/cool energy cues labelled
  visual-only; states live gauges + phase-change announcement; sandbox pooled atom trails (off on weak
  devices) with honest `particles / 360` counter; pooled GPU particles with tier caps 500/2000/6000.
- 🧠 **All 8 modes deepened + unified progression:** Builder · Reactions Lab · Periodic Table (quick
  filters, slide-in detail, Add to builder, Quiz me) · Missions (animated chain map, 3-level hint ladder,
  animated stars) · Quiz (6 question generators incl. reaction product + state at 298 K, focus selector,
  optional timer, session summary with review links) · Gallery (hover-lift living cards, duplicate,
  collections, compare, schema v3 JSON export/import, delete+undo) · Sandbox · States Lab. XP/levels,
  daily streak, 9 achievements, cosmetic skins, daily suggestion, deterministic offline **Today's
  molecule** card and cross-mode quests computed from real stats.
- 🔬 **Honest hand-authored chemistry:** rule-based valence/bonds + curated data only. **118** elements
  with electron configuration, state, uses/safety, measured/predicted provenance; **85** hand-curated
  compounds (incl. 8 structured SMILES additions and 3 isomer pairs); **82** hand-curated atom-balanced
  reactions with categories, energy direction, observations and safety; **19** missions in **6** story
  chains; **15** everyday chemistry bridges. Rule-based plain-language explanation engine for
  valid/over-valence/unknown/formula-only/charged structures. Unknown shapes say unknown plainly and
  never get invented names/properties. Not a quantum simulator.
- 🌍 **English + Persian (full RTL):** **819** catalog strings with fa/en parity, Persian-script and
  placeholder tests, localized digits, LTR-isolated formulas/equations, light+dark WCAG AA tokens.
- ♿ **Accessibility:** full keyboard paths, skip link, visible focus, dialog focus traps + Esc restore,
  `?` shortcuts help, screen-reader narration, reduced motion, 44px touch targets, rem text scaling,
  color-blind-safe ✓/✗ and symbol+name labels. Automated a11y checks cover **52 screens**; CI produces
  18 mobile 390×844 captures and deuteranopia/protanopia simulations.
- 🛡️ **Robustness & offline:** service-worker offline shell for web, fully offline desktop build,
  corrupt-save sanitizers, quota-safe storage, strict import/export validation (schema v3, legacy v1/v2
  accepted), 500-atom builder cap with plain fa/en message, WebGL context-loss retry, ErrorBoundary with
  localized copy-diagnostics, offline/update banners.
- 🖥️ **Light on weak systems:** adaptive Lite/Balanced/High/Ultra tiers, Battery saver toggle, dynamic
  resolution scaling, idle throttling, visibility pause, instancing/pooling, lazy per-mode chunks,
  Three.js isolated, worker layout, deferred hero. CI gates: initial JS ≤ 300 KB gzip (measured ≈168 KB),
  total ≤ 1.5 MB gzip, TTI ≤ 2.5 s, FCP ≤ 3.5 s, heap ≤ 180 MB, 5-minute soak growth ≤ 30 MB (measured
  0 B), perceived mode switch median ≤ 300 ms, weak software-GL p95 ≤ 300 ms stall ceiling, molecule
  draw calls ≤ 60, pool caps 500/2000/6000.
- 🧪 **Pixel proof on every CI run:** deterministic Playwright SwiftShader screenshots; committed
  anti-paper thresholds (colors/luminance/specular/shadow/edges/backdrop/500 ms motion) with a deliberate
  flat 2D fixture that must fail; visual-diff gate (strict on push/PR; opt-in refresh via manual dispatch).

## Install & run
### Web (production build)
```bash
npm install
npm run build          # outputs apps/studio/dist
npm run preview        # serve locally on :4173
```
### Desktop installers (built by GitHub Actions on Windows / macOS / Linux)
Download from [Release 7.0.0](https://github.com/khiyarusa/Atomia/releases/tag/v7.0.0):
- Windows: `.exe` (NSIS setup) and `.msi`
- Linux: `.AppImage`, `.deb`, `.rpm`
- macOS: `.dmg` (Intel build; unsigned)
- `SHA256SUMS.txt` checksums and `atomia-7.0.0-screenshots.tar.gz`
Installers are **unsigned** (owner signing step). Desktop bundles are built only on GitHub Actions.

### System requirements
- Web: any modern browser with WebGL 2 (Chrome/Edge/Firefox/Safari). Works offline after first load.
- Desktop: Windows 10+, macOS 11+ (Intel), or a modern Linux desktop with WebKitGTK.
- Weak/old laptops: Auto picks Lite/Balanced/High/Ultra from device hints + FPS watchdog; Battery saver
  forces Lite (same colours/labels/chemistry, fewer particles/shadows/segments/pixel ratio).

## Verified counts (reproducible: `node scripts/audit-counts.mjs` in CI)
| Dataset | Real count |
| --- | ---: |
| Elements | **118** with fa/en data (electron configuration, state, uses, hazards, provenance) |
| Compounds | **85** hand-curated, including 3 isomer pairs and 8 v6 structured additions |
| Reactions | **82** hand-curated, atom-balanced, 8 categories, observations, safety |
| Missions | **19** hand-designed missions across **6** story chains |
| Everyday bridges | **15** linked to real curated compounds |
| Strings | **819** bilingual catalog strings with parity tests |
| Tests | **72** test files / **304** cases + Playwright E2E (en/fa) + 52-screen a11y gate in CI |
| CI screenshots | **62** desktop 1280×800 (each with sidecar manifest JSON + v7 pixel gates) + 36 compact 800×600 baseline pack + 18 mobile 390×844 + 4 color-blind simulations |

## Development & quality gates
```bash
npm install
npm run typecheck
npm test
npm run validate:data
npm run build
node scripts/audit-counts.mjs        # content/test/LOC inventory + count assertions
npm run bench:hotloops               # measured hot-loop benchmark
node scripts/screenshots.mjs         # Playwright screenshots (heavy; CI preferred)
node scripts/visual-proof.mjs        # anti-paper pixel gate
node scripts/e2e-beginner.mjs        # beginner scenario en + fa (first molecule < 180 s)
node scripts/a11y-check.mjs          # 52-screen accessibility gate
node scripts/a11y-visual.mjs         # mobile 390x844 + color-blind simulation artifacts
node scripts/perf-report.mjs         # throttled weak-profile budgets + 5-minute soak
```
Workspace layout: `apps/studio` (React + Vite + Tauri), `packages/chem` (pure TS engine), `packages/data`
(validated datasets), `packages/render` (Three.js renderer/lab scenes), `packages/ui` (tokens/i18n/a11y).
Heavy builds, screenshots, perf and installers run on GitHub Actions; local weak machines run typecheck +
unit tests only. See `docs/handover-v7.md` for architecture, adding content, tiers and CI maps.

## Reports & docs
`docs/audit-v6.md` · `docs/declutter-v6.md` · `docs/perf-v6.md` · `docs/chemistry-v6.md` ·
`docs/modes-v6.md` · `docs/usability-v6.md` · `docs/bug-sweep-v6.md` · `docs/copy-v6.md` ·
`docs/a11y-audit.md` · `docs/handover-v7.md` · `docs/RELEASE-7.0.md` · `docs/screenshots/`
(`docs/reports/` holds CI visual-proof, diff and perf reports).

## Honest limits
Rule-based valence/bonds + curated data only — no quantum/ab-initio claims. VSEPR-inspired idealised
layouts; Measure overlay is approximate from that idealised layout, not lab geometry. Phase boundaries
use 1 atm reference points. Sandbox instruments are playful teaching models. Formula-only compounds are
recognised by formula only and say "structure not verified". Headless CI uses SwiftShader software
graphics, so GPU fps targets are reported with stall ceilings. NVDA/VoiceOver human testing remains a
manual checklist on the shared CI box. Installers are unsigned (owner signing step).

## Creator / سازنده
- **Amin (امین)**
- Telegram: [@mozrd](https://t.me/mozrd)
- Rubika: @angosht0

## License
MIT
