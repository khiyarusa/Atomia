# Atomia v6 — Handover

## Architecture map
- `packages/chem/` — pure TypeScript chemistry engine: graph, valence/bond checks, formula parser/mass,
  balancer, stoichiometry, solutions (pH), kinetics model, phase/gas-law maths. No UI/WebGL imports.
  Unit coverage gate ≥90% (measured ~98% on engine).
- `packages/data/` — validated datasets + zod schemas: 118 elements, 85 curated compounds, 82 balanced
  reactions, 19 missions / 6 chains, indicators, solubility, electrochemistry, organic groups, trends,
  safety/forbidden-content list, 15 everyday bridges. `validateDatasets()` runs in CI.
- `packages/render/` — Three.js layer: `renderer.ts` (molecule scene: instanced atoms/bonds, PBR
  clearcoat, env, shadows, orbit/zoom/pan, life/springs, picking), `lab-renderer.ts` (reaction glassware,
  states chamber, sandbox container + shared `ParticlePool`), `quality.ts` (tier profiles + adaptive
  FPS controller), `scaling.ts`, `life.ts`, `layout.ts`, `scene-budget.ts`, `thumbnail.ts`.
- `packages/ui/` — tokens (`tokens.css` design system 3.0), i18n catalog (`i18n.ts`, 808 keys en+fa),
  a11y contrast helpers, version.
- `apps/studio/` — React + Vite + Tauri app: `App.tsx` shell/topbar/settings/help/palette wiring;
  `Home.tsx` hero + 8-mode grid + daily/cross-quest/journey; mode files `MoleculeBuilder.tsx`,
  `ReactionsLab.tsx`, `PeriodicExplorer.tsx`, `QuestsLab.tsx`, `QuizLab.tsx`, `GalleryLab.tsx`,
  `SandboxLab.tsx`, `StatesLab.tsx`, `ComponentGallery.tsx`, `AboutPanel.tsx`; `MoleculeScene.tsx`
  shared WebGL wrapper with honest fallback; `SettingsDialog.tsx`, `Feedback.tsx` (toast/empty/error/
  confirm/trapFocus), `ErrorBoundary.tsx`, `CommandPalette.tsx`, `uiPrimitives.tsx`, `styles-v6.css`.
  Pure helpers: `store.ts` (Zustand builder store, 500-atom cap), `builderExtras.ts`, `explain.ts`,
  `quizEngine.ts`, `progression.ts`, `modeProgress.ts`, `gallery.ts`, `share.ts`, `experimentFile.ts`,
  `reactionEffects.ts`, `sounds.ts`, `labPrefs.ts`, `progress.ts`.
- `scripts/` — `audit-counts.mjs`, `bundle-budget.mjs`, `screenshots.mjs`, `visual-assert.mjs`,
  `visual-proof.mjs`, `visual-diff.mjs` (10% strict; opt-in refresh), `v6-baseline.mjs`,
  `a11y-visual.mjs`, `a11y-check.mjs`, `e2e-beginner.mjs`, `perf-report.mjs`, `compress-dist.mjs`,
  `check-installer-size.mjs`, `generate-icon.mjs`, `bench-hotloops` via vitest.
- `.github/workflows/` — `ci.yml` (quality, screenshots, perf, e2e/a11y) and `release.yml`.

## How to add content (honest rules)
1. **Compound** (`packages/data/src/compounds.ts`): add `addCompound({ en, fa, smiles? | formula, category,
   properties, uses, hazards, funFact, sourceNote })`. Use SMILES when you know a real structure
   (structure recognition); formula-only entries are honest formula matches only. Run
   `npm run validate:data`; compounds test checks charge=0, valence limits, unique ids, source notes.
2. **Reaction** (`packages/data/src/reactions.ts`): `addReaction([...reactants], [...products], { type,
   name, category?, energyDirection?, conditions?, observations?, explanation?, safety? })`. The balancer
   verifies atom/charge conservation; tests also independent-count both sides and reject duplicates by
   equation. Keep safety info observation-only, never harmful instructions.
3. **Mission** (`packages/data/src/experiments.ts`): follow existing structure with chain, story, 2–4
   steps, hints, reward, learningCheck. Tests verify unlock chains are acyclic and start from a null
   `unlockAfter`.
4. **Everyday bridge** (`packages/data/src/everyday.ts`): reference an existing compound id; test asserts
   existence + fa/en copy.
5. **Elements** (`packages/data/src/elements.ts`): 118 rows must stay intact; missing/provisional values
   `null`/`predicted` with honest property notes/status.
6. Update counts in data tests + `scripts/audit-counts.mjs` expected block + README/CHANGELOG only from
   real computed numbers (`node scripts/audit-counts.mjs`).
7. Any new UI string goes in `packages/ui/src/i18n.ts` with en + fa (parity/script tests enforce).

## Quality tiers & weak systems
- `qualityProfile(tier)` in `packages/render/src/quality.ts`: low/medium/high/ultra (DPR caps 1/1.5/2/2,
  atom detail 12/18/28/40, ambient particleMax 120/300/700/1400, pooled `fxParticleCap` 500/2000/6000,
  shadows/bloom/rim). `AdaptiveQuality` downgrades below ~30 fps / upgrades above ~56 fps with cooldown
  hysteresis; manual tiers/URL `?quality=` override; Settings quality group + Battery saver forces low.
- `MoleculeScene.preferredQuality()` returns saved/query tier or auto (battery saver → low);
  `App` mirrors weak flag to `data-weak` for CSS (fewer blur/ambient animations).
- Renderers dispose geometries/materials/textures and call `forceContextLoss`; scenes pause on
  `document.hidden`/`IntersectionObserver`; dynamic resolution scaling in `scaling.ts`.

## Running checks locally vs CI
- Local weak machine: `bun run typecheck`, `bun test` (or `npm run typecheck && npm test`), `node
  scripts/audit-counts.mjs`; avoid heavy builds/screenshots/installers locally.
- GitHub Actions runs: quality (typecheck, counts, data, tests+coverage, build, bundle budget),
  screenshots (Playwright deterministic SwiftShader, anti-paper proof, visual diff, mobile + color-blind
  artifacts), perf (4× CPU + 4 Mbps + software GL profile, 5-min soak, mode switch, budgets), e2e/a11y
  (beginner scenario en+fa + 52-screen a11y). Release workflow builds Tauri installers and checksums.
- Baseline refresh for intentional UI redesign: `gh workflow run CI --ref main -f refresh_baselines=true`
  after reviewing anti-paper proof; normal push/PR stays strict.

## Known limits & owner steps
- Chemistry is rule-based + curated; not quantum/ab-initio; geometries idealized; measure overlay is
  approximate from idealized layout.
- Formula-only compounds are formula-matched only ("structure not verified").
- Installers remain unsigned until owner supplies signing secrets/certificates; `SHA256SUMS.txt` is
  generated for integrity.
- Human NVDA/VoiceOver session is a documented manual checklist (automated 52-screen gate + keyboard path
  run in CI).
- Weak GPU fps targets are reported alongside software-GL stall ceilings because CI uses SwiftShader.

## Creator corner
**Amin** — Telegram [@mozrd](https://t.me/mozrd) · Rubika @angosht0 · MIT License.
