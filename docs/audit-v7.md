# Atomia v7 — Truth audit (stage 70)

Date: 2026-12-24. Branch `main` head at audit start: `ca28c20` (merge of v7 plan docs into main, parent v6.0.0 release `5e51446`). v6.0.0 is the shipped baseline being audited. No scene work was done in this stage: this document is measurement evidence for stages 71–79.

Artifacts committed next to this file under `docs/reports/v7-audit/`:

- `captures/` — 41 current CI hero captures copied verbatim from `docs/screenshots/` (home, builder, periodic, reactions, states, sandbox, gallery, quests, quiz, about × fa/en × light/dark + periodic-detail-en). These are the real v6 CI renders, not retouched.
- `contact-sheet.png` / `contact-sheet.json` — 10×4 contact sheet of those captures (rows = scenes, columns = en-dark, fa-dark, en-light, fa-light).
- `pixel-metrics-full.md` / `pixel-metrics-full.json` — plan §5.2 metric set on all 54 committed v6 screenshots (full-image; canvas-region numbers are produced in CI with the screenshot manifest by `scripts/v7-audit-metrics.mjs`, report-only in stage 70).
- `renderer-spike.md` / `renderer-spike.json` — live draw calls/triangles/frame times per hero scene + capability findings.
- `vertical-text.md` / `vertical-text.json` — DOM-geometry vertical-letter inventory.
- `save-fixtures/` — 11 fabricated v1–v6 save fixtures + `manifest.json`.

Reproduce: `node scripts/v7-audit-pack.mjs`, `node scripts/v7-audit-metrics.mjs docs/screenshots docs/reports/v7-audit/pixel-metrics-full.json docs/reports/v7-audit/pixel-metrics-full.md`, `node scripts/v7-vertical-text.mjs` (requires `npm run build`), `node scripts/v7-renderer-spike.mjs`, `node scripts/v7-save-fixtures.mjs`.

## 1. Reproduce Amin's complaint

CI baselines (`docs/screenshots/`) were captured by the existing `scripts/screenshots.mjs` pipeline (Playwright Chromium, SwiftShader WebGL, 1280×800, deterministic mode, Balanced tier). What they actually show:

- Home hero = water H₂O (3 atoms, 2 bonds) on the lab stage; no labels (`showLabels={false}`), no orbitals (`showOrbitals={false}`), ambient particles on.
- Builder = water H₂O (3 atoms, 2 bonds, O/H only) — two elements, not the ≥3 elements / ≥8 atoms census.
- Gallery = H₂O again (3 atoms, 2 bonds), because `featuredKey` starts as `featured-water` and the showcase list resolves the first compound (H₂O) when the featured key is absent from showcase.
- Periodic spotlight + periodic detail = one smooth sphere (single element, no labels, orbitals disabled).
- Quests first mission target = H₂O (3 atoms, 2 bonds, labels/particles/orbitals off).
- Quiz deterministic flashcard = one small molecule (H F, 2 atoms, 0 bonds, labels/particles/orbitals off).
- Reactions = three glass vessels with glowing liquid + pooled particles, no atom/molecule geometry or labels (reads as glassware, not chemistry detail).
- States = glass chamber with 54 instanced spheres (glossy, no bonds/labels, no element identity beyond colour).
- Sandbox = 54 random atoms in a beaker with occasional bonds (instanced, glossy, no labels).
- About = text panel only, no scene (creator corner present).

This matches Amin's "about four plain 3D circles, no detail, no aliveness, no effects" observation: default hero scenes fail the plan §3.1 census and the §5.2 pixel floors. Contact sheet: `docs/reports/v7-audit/contact-sheet.png`.

## 2. Scene census per hero scene (plan §3.1)

Source: audited from the scene code paths (`Home.tsx`, `MoleculeBuilder.tsx`, `PeriodicExplorer.tsx`, `QuestsLab.tsx`, `QuizLab.tsx`, `GalleryLab.tsx`, `ReactionsLab/ReactionScene.tsx`, `StatesLab/StateScene.tsx`, `SandboxLab.tsx`, `packages/render/src/renderer.ts`, `lab-renderer.ts`, `scene-env.ts`) at the exact default state captured by `scripts/screenshots.mjs`. There is **no live census hook in the app yet** (added in stage 75) — these are source-derived counts of the default capture and are labelled as such; stage 75 will verify live census agreement.

| Hero scene (default capture) | Atoms / elements | Bonds by order | Labels | Particle systems (tier Medium caps) | Props/environment | Lights | Animation | Census row verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home | 3 / 2 (O + 2 H) | 2 single | 0 (`showLabels=false`) | 1 ambient Points (Medium `particleMax` 300) | shared lab backdrop + bench + 5 glassware pieces + 3 silhouettes | hemi + key(soft shadow 1024) + rim + fill + specLight | autoRotate, life, particles | **FAIL** atoms≥8/≥3 elements, bonds≥5, labels, effects depth |
| Builder | 3 / 2 (H₂O) | 2 single | symbols O/H via Points atlas (3) | 1 ambient (300) + orbitals/electrons (on at Medium) | shared lab env | same 5 | autoRotate, life, spring bonds, particles | **FAIL** atoms/bonds/elements census; labels partial |
| Periodic (spotlight) | 1 / 1 | 0 | 0 (`showLabels=false`) | 1 ambient (300) | shared lab env | same 5 | autoRotate, particles | **FAIL** no nucleus/shells/orbitals → not a detailed single-atom study |
| Periodic detail | 1 / 1 | 0 | 0 | 1 ambient (300) | shared lab env | same 5 | autoRotate, particles | **FAIL** same as above; no waiver justified |
| Reactions | 0 atoms / 0 | 0 | 0 | 1 pooled GPU particle system, particles 500 | shared env + 3 glass vessels (beaker + 2 flasks) + flame cone + glow light | 5 shared + glow point light | reaction loop, bubbles/steam/flame driven by state | **FAIL** no atoms/molecule geometry/labels; glassware only |
| States | 54 spheres / 1 colour (substance colour) | 0 | 0 | 1 pooled particle system (Medium cap 2000) | glass chamber + base + glow ring + shared lab env | 5 shared + state point light | lattice vibration/liquid flow/gas motion, phase flash | **FAIL** no bonds/labels/multi-element or atomic detail; particle study not declared |
| Sandbox | 54 particles (6 random elements from 12-element list at seed 2024) / up to 6 | bonds only if physics formed (default 0) | 0 | 1 pooled system, trails on Medium | beaker + ring + shared lab env | 5 shared | physics step, pooled trails | **PASS** atoms≥8/≥3 elements; **FAIL** bonds≥5, labels, effects depth |
| Gallery (showcase default) | 3 / 2 (H₂O) | 2 single | 0 | 1 ambient (300) | shared lab env | 5 shared | autoRotate, particles | **FAIL** same as Home; thumbnails are separate small renders |
| Quests target | 3 / 2 (H₂O first mission) | 2 single | 0 (`showLabels=false`) | 0 (`showParticles=false`) | shared lab env | 5 shared | autoRotate | **FAIL** atoms/bonds/labels/particles |
| Quiz clue | 2 / 2 (H F) | 0 | 0 (`showLabels=false`) | 0 (`showParticles=false`) | shared lab env | 5 shared | autoRotate | **FAIL** atoms/bonds/labels/particles; not a molecule illustration |
| About | 0 | 0 | n/a | 0 | none (text panel) | n/a | none | **N/A by design** (text/creator corner; no chemistry hero scene) |

Waivers declared this stage: **none**. No scene currently qualifies for a single-atom-study waiver because nucleus/shells/electron motion are not implemented (stage 72).

Environment/lighting shared baseline (exists): `scene-env.ts` builds a canvas equirect environment (PMREM), day/night gradient backdrop, glossy bench plane with shadows, 5 glassware props + 3 silhouettes, hemisphere + key + rim + fill lights, ACES tone mapping + sRGB. Missing per §3: depth of field/fog layering, procedural surface detail, per-theme exposure tuning beyond 1.28/0.84, bloom on lab scenes.

## 3. Pixel metrics vs plan §5.2 floors (full-image, 54 v6 CI screenshots)

Metric definitions are in `scripts/v7-audit-metrics.mjs`: 5-bit quantised unique colours; 32-bin luminance Shannon entropy; luminance std-dev (0–255); Sobel-like gradient >24 edge ratio; HSV S>0.25 share; largest 5-bit colour share; L>0.92·255 highlights; L<0.08·255 shadows; non-background coverage from mean border colour difference >24; 12 hue bins >1%; frame delta from 500 ms motion pairs when manifest exists; 64-bit average hash for cross-scene diversity.

Full table: `docs/reports/v7-audit/pixel-metrics-full.md`. Summary (full-image, which includes UI chrome; canvas-only numbers will be measured by the new CI step):

- **54 / 54 screenshots fail at least one plan §5.2 floor** (even before canvas isolation). Cross-scene hash diversity minimum **8/64** (`periodic-en.png` vs `quests-en.png`, floor ≥12): the scenes look alike.
- Representative dark `-en` shots:

| Metric (floor) | home | builder | periodic | periodic-detail | reactions | states | sandbox | gallery | quests | quiz | about |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Unique colours ≥800 | 1969 | 1250 | 972 | 833 | 1575 | 1410 | 3076 | 1682 | 1063 | 966 | 387 |
| Entropy ≥5.5 bits | 2.79 | 3.07 | 2.35 | 3.84 | 3.09 | 2.85 | 3.18 | 2.67 | 2.41 | 2.26 | 2.07 |
| Lum std-dev ≥28 | 33.2 | 35.7 | 25.7 | 54.1 | 38.0 | 34.3 | 35.6 | 27.3 | 28.8 | 23.9 | 28.3 |
| Edge density ≥2.5% | 5.70% | 4.50% | 5.93% | 1.97% | 3.90% | 5.07% | 4.08% | 5.76% | 7.29% | 5.93% | 5.92% |
| Saturated share ≥8% | 98.2%* | 97.0%* | 98.4%* | 92.4%* | 96.9%* | 97.4%* | 96.0%* | 98.3%* | 97.5%* | 98.5%* | 97.6%* |
| Max flat colour ≤45% | 5.4% | 4.6% | 18.6% | 18.0% | 5.5% | 5.8% | 4.7% | 11.1% | 17.2% | 20.9% | 17.3% |
| Highlight 0.1–12% | 0.31% | 0.80% | 0.43% | 1.21% | 0.32% | 0.26% | 0.32% | 0.34% | 0.81% | 0.41% | 0.74% |
| Shadow 0.1–12% | 1.95% | 7.99% | 4.35% | **33.22%** | 4.81% | 5.60% | 2.62% | 10.32% | 2.23% | 2.86% | 2.21% |
| Subject coverage 20–85% | 9.9% | 13.5% | 6.2% | 78.4% | 15.9% | 13.4% | 21.0% | 9.9% | 5.8% | 5.2% | 4.1% |
| Hue bins >1% ≥6 | 4 | 3 | 2 | 3 | 4 | 3 | 3 | 3 | 2 | 2 | 2 |
| Floors failed (of 12 measured) | 3 | 3 | 4 | 4 | 3 | 3 | 2 | 4 | 3 | 4 | 4 |

\* HSV saturation is high in the dark theme because dark navy pixels have S>0.25; this metric alone does not imply rich colour. The real failures are entropy, hue diversity, subject coverage, dark-theme highlight/shadow range, and cross-scene sameness. Light-theme shots fail too (e.g. `home-en-light.png` entropy 3.30, highlights 35.75% > 12%, cover 17.2%, hue bins 2). Animation delta was not computed locally (motion frames live in the CI artifact); CI now writes `v7-audit-metrics.json/.md` with the manifest's scene regions and motion pairs.

**V7 target gap:** scenes need far higher visual entropy/colour/hue diversity, larger subject framing, more lighting range without blown whites, distinct compositions per mode, and labelled detailed atoms/bonds. Stage 75 locks the §5.2 floors; thresholds will not be lowered below the plan floors to pass a plain scene.

## 4. Renderer capability spike (evidence, not assumptions)

`docs/reports/v7-audit/renderer-spike.md` — measured live on the built app under Playwright Chromium SwiftShader, 1280×800, Balanced (`medium`) tier, dark/en (10-frame sample; software GL, stall measurements only):

| Scene | Draw calls | Triangles | Pixel ratio | Canvas CSS | Avg frame | p95 frame |
| --- | ---: | ---: | ---: | --- | ---: | ---: |
| home | 30 | 9,330 | 1 | 501×234 | 572.2 ms | 1916.6 ms |
| builder | 33 | 10,986 | 1 | 1190×526 | 451.8 ms | 783.3 ms |
| periodic | 29 | 6,438 | 0.65 | 188×188 | 353.7 ms | 1066.6 ms |
| reactions | 59 | 23,366 | 1 | 1190×526 | 1092.5 ms | 2066.6 ms |
| states | 30 | 62,544 | 1 | 1140×352 | 731.5 ms | 2283.3 ms |
| sandbox | 30 | 35,344 | 1 | 1190×526 | 1261.1 ms | 2300.0 ms |
| gallery | 31 | 7,698 | 0.65 | 655×238 | 272.2 ms | 800.0 ms |
| quests | 28 | 6,978 | 0.65 | 218×168 | 124.1 ms | 166.7 ms |
| quiz | 28 | 7,002 | 0.65 | 260×156 | 222.2 ms | 849.9 ms |

Existing capabilities (code evidence with locations):

- Three.js r169; `MeshPhysicalMaterial` clearcoat atoms (`renderer.ts:354`), `MeshStandardMaterial` bonds/glass/bench; ACES filmic tone mapping + sRGB output (`renderer.ts:103-105`, `scene-env.ts`).
- Instancing: atoms, ghost/solid, rim, charges, bonds + caps, orbitals, electrons, lone pairs (`renderer.ts:166-176`); states instanced spheres cap 220, sandbox instanced atoms 360 / bonds 420 (`lab-renderer.ts`).
- Environment: generated equirect canvas env → PMREM (`scene-env.ts:98+`), hemisphere + key directional with PCFSoftShadowMap + rim + fill; shared lab backdrop, bench, 5 glassware props + 3 silhouettes.
- Post: `UnrealBloomPass` only in molecule renderer for high/ultra in dark theme (`renderer.ts:401-409, 1073`); no composer in lab scenes. No DOF, vignette, FXAA, SMAA.
- Labels: single `Points` shader with CanvasTexture atlas, symbol text, clamped 18–64 px (`renderer.ts:555-593`); no collision avoidance; many scenes pass `showLabels={false}`.
- Particles: pooled GPU `Points` shader in lab scenes (`ParticlePool`, tier caps 500/2000/6000); ambient Points in molecule scene (Medium 300, High 700, Ultra 1400, Low 120).
- Bond geometry: instanced cylinders + caps; bond order implemented as parallel strands (`renderer.ts:739-745`); aromatic uses order≥2, no inner dashed ring/dative styling.
- Adaptive tiers: `quality.ts` profiles low/medium/high/ultra with pixel ratio caps 1/1.5/2/2, atom detail 12/18/28/40, shadows off/on(1024)/on(2048)/on(2048), bloom off/off/on/on, dynamic resolution scaling (`scaling.ts`), device hints + FPS adaptive (`AdaptiveQuality`). No min-dwell 10 s/hysteresis guarantee yet (plan §4.6) — cooldown is frames not seconds.
- Camera: perspective 42° fov, OrbitControls damping, min/max distance, autoRotate; no deterministic named camera presets per scene beyond current defaults.
- Missing for v7: nucleus proton/neutron clusters, electron shells occupancy from element data, fresnel shader + procedural roughness/bump, surface detail, DOF/vignette/FXAA, per-mode camera presets, DOM/sprite label system with collision avoidance, dual-theme post/lens tuning, aromatic/dative bond distinction, atom/molecule labels in reactions/states, live scene census hook, zero-allocation verification counter.

## 5. Vertical-letter text inventory (plan §8)

Script: `scripts/v7-vertical-text.mjs` — DOM geometry per visible text node (line count via Range rects, average chars/line, width vs longest word). Matrix: 7 screens (home, builder, periodic, reactions, about, settings dialog, help dialog) × 2 languages (fa/en, RTL/LTR) × 3 viewport sizes (820×620, 1280×800, 1600×1000) × 2 root text scales (100%, 200%) = **84 combos**, **8,007 visible text elements inspected**. Result: **0 violations reproduced**; no screenshots needed because no instance was found. Report: `docs/reports/v7-audit/vertical-text.md|json`.

Honest scope note: this stage's matrix covers the §8 named screens; stage 76 extends the regression to every mode, adds SPA-forced window-size/200% scale checks, property tests on text primitives, and screenshots/baselines for the matrix. Text-bug prevention by construction (min-inline-size floors, overflow-wrap policy, flex/grid min-width:0, logical properties, bidi-isolated chemistry tokens) is audited next in stage 76.

## 6. Copy inventory (plan §9 purge list)

Scanned `packages/ui/src/i18n.ts` (764 catalog keys), `apps/studio/src/*.tsx`, `README.md`, `README.fa.md`, `CHANGELOG.md`, `docs/RELEASE-6.0.md` for the purge list (unlock, seamless, revolutionary, cutting-edge, delve, elevate, supercharge, fast-paced world, game-changing, unleash, next-level, state-of-the-art, breathtaking, effortless, empower, dive into, world-class, best-in-class + Persian equivalents).

- True marketing-voice hits: **0**.
- Flagged literal/UX uses to review in stage 76 (not marketing, benign):
  - `packages/ui/src/i18n.ts:101` `lockedHint` ("unlock it" → finish previous mission), `:414` `resetQuestConfirmBody` ("unlocked missions"), `:572` `cosmeticNote` ("free and unlocked"), `:573` `skinRequiresLevel` ("Unlocks at level"); Persian "باز می‌شود/باز می‌مانند" at `:438`, `:572`, `:573`, `:668`.
  - `README.fa.md:41`, `CHANGELOG.md:61`, `docs/RELEASE-6.0.md:100`: "پیشرفت یکپارچه" (unified progression — descriptive, but on review list); `CHANGELOG.md:180`: "cosmetic lab skins unlocked by level".
- Exclamation-mark strings: 11 catalog entries use `!` (en + fa), all celebration/feedback lines (e.g. `emptyBuilderHint`, `mix`, `questComplete`, `correct`, `tourSuccess`, `predictionCorrect`, `firstRunDone`, `mistakesCleared`, `crossQuestComplete`, `notInDatabaseHint`, `sandboxTip`) — stage 76 humanises/reduces where not warranted.

Stage 76 adds `copy-lint` to CI and purges/rewrite flags; this stage only measured.

## 7. Creator corner (plan §7.5)

What v6 actually shows:

- `AboutPanel.tsx:16-21`: section "Creator corner / سازنده" with **Amin (امین)**, Telegram link `@mozrd` (`https://t.me/mozrd`, `target=_blank rel=noreferrer`), Rubika `@angosht0`.
- `App.tsx:228`: footer button "Creator / سازنده: Amin · Telegram @mozrd · Rubika @angosht0" (navigates to About).
- `README.md:143-144` and `README.fa.md:140-141`: Amin, Telegram link `@mozrd`, Rubika `@angosht0`.
- `share.ts:71`: share card footer "Amin · @mozrd".
- Active CI captures `about-en.png` / `about-fa.png` show the About creator corner (no About screenshot text changes needed).
- Rubika is present; it must be kept, never enlarged into a banner, never dropped.

## 8. Beginner census (plan §7.3)

Measured control inventory from v6 CI (`docs/baselines/v6-before-manifest.json`, `docs/declutter-v6.md` post-v6 counts in run 51501949772; 1280×800 dark, en/fa) plus primary-action audit:

| Default state | Visible controls total en/fa | Above fold en/fa | Primary buttons/actions (source) | Primary choices a beginner faces >3? |
| --- | --- | --- | --- | --- |
| Home | 31 / 32 | 15 / 16 | 1 `.primary` CTA (Build a molecule) + 2 hero secondary paths (Play missions, Explore elements) + 2 quiet links (search, new here) + 8 mode doors + 2 topbar icons (theme/lang) etc. | **Yes**: 3 hero actions + 2 quiet links + 8 mode doors = 13 choice targets above the fold (plan §7.3 target max 3). Needs stage 76 quiet-door consolidation/hiding. |
| Builder | 76 / 76 | 46 / 46 | 1 primary (Start / Add); 20-atom tray is content; 5 templates; 6 recents; connect selects; disclosures | **Yes** for choices (atom tray + templates + recents + controls); core "add atom" is one primary but >3 visible choices. |
| Reactions | 126 / 126 | 37 / 37 | 1 primary (Mix!); 2 reactant selects + predict yes/no + suggestions + surprise + temperature | **Yes** (selects/prediction/suggestions visible before Mix). |
| Periodic | 39 non-tile + 118 tiles | 34 non-tile + tiles | 0 `.primary`; search + spotlight + 3 quick filter chips + 118 tiles | **Yes** (118 element choices are content; non-tile quick choices >3). |
| States | 18 / 18 | 8 / 8 | 0 `.primary`; substance select + 4 presets + 2 sliders | **Borderline**: 1 select + 4 presets = 5 choices; core action is one slider. |
| Sandbox | 60 / 61 | 12 / 13 | 1 primary (add/play); 12 element buttons + pour + 12 tools + timeline | **Yes** (12-element add row + tools visible). |
| Missions | 41 / 41 | 18 / 18 | 1 primary (Continue current mission); 6 arc cards + 6 category tabs + mission list | **Yes**. |
| Quiz | 17 / 17 | 12 / 12 | 1 primary (Answer/Next); 4 mode tabs + options | **Borderline** (4 mode tabs + 2–4 options). |
| Gallery | 57 / 57 | 11 / 11 | 0 `.primary`; 2 tabs + search + 3 filters + compare + card actions | **Yes** (many secondary actions visible). |
| About | creator corner + replay tour | same | 1 action (Replay tour) | No (≤3). |

Exact per-state control counts >3 are recorded above; stage 76 must reduce default primary choices to ≤3 per state (quiet door/disclosure), with census test in CI.

## 9. Perf baselines (weak-system profile, plan §11)

Source: committed v6 CI report `docs/reports/perf-report-v6.md` (run 51501949772) + bundle/installer release v6.0.0 assets + stage 70 spike.

| Budget | v6 measured baseline | Evidence / note |
| --- | ---: | --- |
| Initial JS (gzip) | 168,473 B | perf report; budget ≤307,200 B |
| Total JS (gzip) | 379,457 B | perf report; budget ≤1,572,864 B |
| Cold start to interactive (doors visible) | 1,849 ms | perf report (4× CPU throttle) |
| First contentful paint | 2,044 ms | perf report |
| DOMContentLoaded | 1,537 ms | perf report |
| JS heap after load (idle RAM proxy) | 10,600,000 B (10.6 MB) | perf report |
| Idle CPU (60 s, no input) | **Not measured** | no CPU-time probe in v6; stage 77 adds gate/measurement or records explicit waiver |
| Soak heap growth (5 min, 32 switches) | 0 B | perf report |
| Weak-tier p95 frame (software GL, 4× CPU) | 100 ms | ≤300 ms stall ceiling; hardware target 33 ms reported |
| Fixed-scene FPS low/medium/high/ultra | 56 / 31 / 23 / 14 | Caffeine 24 atoms, software GL |
| Hero scene draw calls / p95 frames | 28–59 calls, 6.4k–62.5k tris; frame p95 166.7–2300 ms | stage 70 spike table above (software GL, Balanced) |
| Mode switch median | 20 ms (max 32 ms) | ∵skeleton; first rich frame not separately measured in v6 |
| Bundle/installer sizes | web dist total JS 379,457 B gzip; AppImage 82.84 MB, deb 3.30 MB, rpm 3.30 MB, exe 2.19 MB, msi 3.13 MB, dmg 3.74 MB, screenshots tarball 22.29 MB | v6.0.0 release verified assets (PROGRESS stage 69) |

Stage 77 will enforce plan §11 budgets with real measurements (including idle CPU and first-rich-frame switch) and stage 78 reports improvement or a written waiver.

## 10. Save/migration fixtures (stage 77 input, plan §10.4)

Committed under `docs/reports/v7-audit/save-fixtures/` (11 files + `manifest.json`). Formats:

| Fixture | Storage key / import | Shape |
| --- | --- | --- |
| `gallery-v1.json` | `atomia.gallery.v1` import | bare array of SavedMolecule |
| `gallery-v2.json` | gallery import | `{ version: 2, items: [...] }` |
| `gallery-v3.json` | gallery import/localStorage | `{ app, version: 3, schemaVersion: 3, items: [...] }` (collection optional) |
| `gallery-v3-ionic.json` | gallery import | v3 with charged atom `N⁺` graph |
| `experiment-v1.json` | sandbox experiment import | `{ app:"Atomia", kind:"experiment", version:1, name, savedAt, snapshot, heat, gravity }` |
| `builder-autosave-v1.json` | `atomia.builder.autosave.v1` | `{ graph, savedAt }` |
| `sandbox-autosave-v1.json` | `atomia.sandbox.autosave.v1` | ExperimentPayload |
| `sandbox-slots-v1.json` | `atomia.sandbox.slots.v1` | `SandboxSlot[]` |
| `progress-v1.json` | `atomia.progress.v1` | `{ completed: Record<id,{stars,completedAt}> }` |
| `labstats-v1.json` | localStorage lab stats | counters object |
| `prefs-v1.json` | localStorage keys | lang/theme/quality/sound/labTheme/firstRun |

Note: these are fabricated fixtures using the exact parser-expected shapes (old releases used the same storage keys; no archived v1–v5 user data was available on the build server). Stage 77 adds round-trip/corruption property tests over them; if a real legacy save surfaces later, add it to this folder.

## 11. Plan §15 unknowns — answered

| Unknown | Answer with evidence |
| --- | --- |
| Current census per hero scene (how plain in numbers) | §2 table: 0/10 chemistry hero scenes pass §3.1; default scenes show 1–3 atoms (2 elements) or particles with no labels; only Sandbox reaches ≥8 atoms but lacks bonds/labels/effects depth. |
| Current pixel metrics per screenshot | §3 + `pixel-metrics-full.md`: 54/54 fail ≥1 floor on full image; min cross-scene hash diversity 8/64. |
| Renderer capabilities (PBR/post/instancing present?) | §4: PBR clearcoat + env PMREM + shadows + instancing + pooled particles + bloom (molecule high/ultra dark) exist; nucleus/shells/surface shaders/DOF/vignette/FXAA/label collision/live census missing. |
| Where vertical-text instances live | §5: none reproduced across 84 combos / 8,007 text elements (7 screens × fa/en × 3 sizes × 100/200%); stage 76 extends matrix + prevention tests. |
| How much AI-voice copy exists | §6: 0 true purge-list hits; 4 app `unlock`/`باز` UX strings + 3 Persian "پیشرفت یکپارچه" release lines + 11 exclamation celebration strings on review list. |
| What creator corner currently shows | §7: About Amin (امین) + Telegram @mozrd link + Rubika @angosht0; footer button; README en/fa both links; share card Amin · @mozrd. |
| v6 perf baselines on throttled profile | §9: TTI 1,849 ms, FCP 2,044 ms, initial JS 168,473 B gzip, total 379,457 B, heap 10.6 MB, soak 0 B, weak p95 100 ms; idle CPU not measured (honest gap). |
| Save/migration fixtures | §10: 11 fabricated v1–v6 fixtures committed + manifest. |

## 12. Visual-review checklist sign-off for stage 70 captures (§5.4)

Reviewed the 41 v6 CI captures in `docs/reports/v7-audit/captures/` on the contact sheet. **These are baseline evidence, not approved v7 release screenshots — all chemistry hero captures FAIL the checklist.** Per-image collated result:

| Checklist item | Result for v6 captures |
| --- | --- |
| Chemistry subject obvious in 2 s; not circles on a void | **FAIL** for home/builder/periodic/periodic-detail/quests/quiz/gallery (1–3 smooth spheres), reactions/states (glassware/particles without atom identity). |
| Atoms glossy/PBR with highlight + rim; element colours distinct; labels legible | **PARTIAL**: gloss/highlight yes; labels absent in all captured hero scenes (showLabels=false); element diversity 1–2 in most. |
| Bonds visible as geometry; bond orders distinguishable | Only 2 single bonds in home/builder/gallery/quests; none in periodic/states/quiz; order rendering not visible in captures. |
| Environment present: bench/backdrop/props; ground shadow/contact | **PASS** (shared lab env + bench + glassware; contact shadow visible). |
| Lighting: key/fill/rim separation; no blown whites/crushed blacks | **PARTIAL/FAIL**: dark-theme highlight range low, light theme highlights >12% (blown UI/canvas), periodic-detail shadow 33%. |
| Particles/effects visible and appropriate | **PARTIAL**: ambient dots on home/builder/gallery/periodic; reactions/states/sandbox pooled effects present; quests/quiz have none. |
| Composition: subject 35–75% frame width, headroom, not hidden | **FAIL**: subject coverage 4.1–15.9% for most hero shots (too small in frame). |
| UI: spacious/tidy, max 3 primary choices, no vertical text, fa shaping, creator corner only in About | **PARTIAL**: no vertical-text violations (84 combos); designer copy mostly human; max-3 failed (§8); creator corner correct in About/footer. |
| Copy human, no marketing voice | **PASS** (0 true purge hits; flags on review list). |
| "Would Amin call this a mockup?" | **YES — FAIL.** Scenes are not acceptable for v7 release; stage 71–74 rebuild scene craft. |

## 13. CI evidence

- Added CI report-only step `v7 audit metrics (plan §5.2, report-only until stage 75)` in the screenshots job (`scripts/v7-audit-metrics.mjs` with the live manifest → canvas regions + 500 ms motion pairs) and uploads `v7-audit-metrics.json/.md` with the screenshots artifact.
- `docs/visual-qa.md` updated to point to plan §5 as the v7 gate authority.
- Stage 70 commit/CI evidence recorded in `PROGRESS.md` (SHA + run link + counts).
