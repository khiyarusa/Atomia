# Atomia v6 Stage 60 — Truth audit of v5 + frozen baselines

Date: 2026-12-24. Baseline commit before stage 60: `7637202` (docs v6 plan) on top of v5 release commit `77dcaad` / tag `v5.0.0`. Reproducible inventory: `node scripts/audit-counts.mjs` (wired into CI quality). Compact 800×600 baselines and the exact per-screen control inventory are produced in CI by `scripts/v6-baseline.mjs` and uploaded as the `v6-before-baselines` artifact (also under `screenshots`).

## 1. v5 claim verification

| v5 claim (README / PROGRESS) | Status | Evidence |
| --- | --- | --- |
| Release 5.0.0 published with Windows/macOS/Linux installers + screenshots archive | **verified** | GitHub release `v5.0.0` assets: AppImage 86.8 MB, deb 3.43 MB, rpm 3.44 MB, exe 2.27 MB, msi 3.25 MB, dmg 3.92 MB, screenshots tar.gz 22.95 MB. Release workflow run 51472995709 green. |
| Stages 50–59 pushed with green CI and PROGRESS evidence | **verified** | PROGRESS lines 576–776; final green CI on `77dcaad` (run 51470689630), tag run 51472995709. |
| Shared true-3D surface on Home + all 8 modes | **verified** | `MoleculeScene` used by Home, Builder, Gallery, Periodic, Quests, Quiz; `ReactionScene`/`StateScene`/`createSandboxRenderer` drive Reactions/States/Sandbox WebGL scenes. No flat SVG molecule fallback remains on the user path (honest text fallback + retry). |
| 118 elements / 77 compounds / 74 reactions / 19 missions in 6 chains | **verified** | `scripts/audit-counts.mjs`: elements 118, compounds 77, reactions 74 (74 reachable), missions 19 in 6 chains. |
| 655 bilingual strings with fa/en parity | **verified** | Catalog keys 655; `i18n.test.ts` asserts non-empty fa/en, Persian script and matching placeholders. |
| 54 tests / 210 cases | **verified by file scan** | `audit-counts.mjs` counts 54 test files / 210 `it()`/`test()` calls. CI quality runs the full suite including coverage. |
| Engine coverage ~98% lines | **verified** | `docs/reports/coverage-summary.json`: 98.09% lines/statements, 98.46% functions, 95.23% branches (packages/chem). |
| 54 CI screenshots, deterministic, anti-paper proof with flat fixture failing | **verified** | `docs/screenshots/` 54 PNGs; `visual-proof-report-v5.md`: every required scene PASS, deliberate flat 2D fixture FAIL as expected. |
| Creator corner Amin / @mozrd / @angosht0 | **verified** | Footer + AboutPanel (`creatorCorner`, `telegram`, `rubika` keys). |
| Weak-tier budgets measured (TTI 1.66 s, initial JS 154 KB gzip, soak 0 B growth) | **verified** | `docs/reports/perf-report-v5.md` from run 51470689630. |
| "Lively animated UI everywhere" | **partially true** | 3D scenes animate, but many UI surfaces are static/plain (headers, panels, toggles, list items, mode entry hints); home has a dense wall of chips/recents/checklist/progress cards. Addressed in stages 61–64. |
| "Spacious and uncluttered" | **not met / missing** | Home and modes show many always-visible secondary controls (favorites pills, recents, progress card, achievements, skins, first-run card, export/import, bond list, advanced details closed). Modes lack the one-primary-action + "More" disclosure rule. Addressed in stage 62 + mode passes. |
| No hard-coded UI strings | **mostly, small gaps** | `ComponentGallery.tsx` has literal badge `Atomia UI Kit v3`, messages `Aa 40`, `180ms`, `220ms`, `spring` (demo labels only, not localized); sandbox default snapshot name `"My experiment"` in a ref (overwritten from i18n when rendered? needs verify). Addressed in stage 68. |
| Beginner-first home = max 3 big choices | **partially true** | Three doors exist, but home also shows favorites (8 toggles), recents, continue, first-run checklist, lab progress/achievements/skins, daily suggestion, search chip before the plan's calm entry. Addressed in stage 62. |
| Honest chemistry, no invented quantum claims | **verified** | No "quantum" claims outside explicit limits text in `i18n.ts` ("not quantum simulation" / "not quantum or ab-initio calculations"). 77 compounds all hand-authored; 39 are formula-only with plain fact/uses (formula-match only, structure not verified is stated). Reactions reference `REACTION_SOURCE` and are balancer-verified. Remaining generic element fun facts (91) are formula/position statements, not invented properties — deepen in stage 65. |
| Offline service worker shell | **verified** | `apps/studio/public/sw.js` + registration only in production web; screenshots/offline banner tested. |
| Accessibility 52-screen CI suite | **verified** | `scripts/a11y-check.mjs` covers 52 screens in CI e2e job; a11y audit exists. |

**Exaggerated / broken / missing in v5 (not blockers, carried into v6):** clutter on home and modes; no explicit progressive-disclosure "More" in each mode; static non-3D controls with ad-hoc durations (180/220/260/320 ms not unified); home hero has 3D but mode cards do not have animated mini-visuals; sandbox chemistry "trail" effect absent; reaction product atom-rearrangement morph is a particle/glass cue rather than a rearranging atom path; cross-mode progression is stats-only (no cross-mode quests/daily molecule card beyond suggestion); some accessibility copy/help shortcut `?` absent; no per-mode screenshots at 800×600/mobile 390×844 in the main matrix; installer signing remains owner step.

## 2. Test suite & coverage (CI)

- Full CI quality job: typecheck, audit counts, data validation, unit/integration tests, coverage, build, bundle budget.
- Local scan (`bun scripts/audit-counts.mjs`): **54 test files / 210 cases**; no `.skip`/`.only` in test sources.
- Engine coverage (last committed CI report `docs/reports/coverage-summary.json`, packages/chem): **98.09% lines, 98.09% statements, 98.46% functions, 95.23% branches**.
- Flaky/skipped: none declared; deterministic screenshot mode fixes RNG + timestep. Quiz random anti-paper miss was fixed in `90d4ae9`.

## 3. Frozen baselines

- **1280×800**: 54 committed CI captures in `docs/screenshots/` (all modes + periodic detail + more menu + 4 quality tiers × fa/en × dark/light). Sizes and SHA-256 are frozen in `docs/baselines/v6-before-manifest.json`.
- **800×600**: 36 captures (home + 8 modes × fa/en × dark/light) produced by `scripts/v6-baseline.mjs` in the CI `screenshots` job → `v6-before-baselines/compact-800x600/` artifact.
- **Control inventory**: same script records visible controls (total, above-fold, non-tile, primary) and a 40-label sample for every screen × en/fa at 1280×800 → `v6-before-baselines/v6-before-manifest.json` (`controlInventory`).
- **Perf**: `docs/reports/perf-report-v5.md` / `.json` + CI run 51470689630 numbers reproduced in `docs/perf-v6.md`; stage 60 CI run also regenerates the report.

## 4. Chemistry honesty audit

- **Elements**: 118 rows, all with fa/en names, symbol, Z, group/period, category colour, mass, electron configuration; 27 hand-written fun facts + 91 short generic formula/position facts; missing measured values are `null` and shown as "Not listed" (`missingKnownValues`: eneg 18, melt 7, boil 12, density 4, radius 0). Honest.
- **Compounds**: 77 curated entries; 38 have SMILES structures (structure recognition), 39 are formula-only hand-authored entries (recognised by formula with explicit "structure not verified" badge; disconnected graph layout is used only for display, not claimed as real geometry). All have fa/en properties/uses/hazards/funFact/sourceNote (fallbacks explicitly say "not listed" rather than inventing values). 3 isomer pairs distinguished by structure. Honest; stage 65 can add more structured entries and everyday bridges.
- **Reactions**: 74 hand-authored, deduped reachable = 74, all categories covered, atom/charge balanced via `balanceEquation`; type presets supply conditions/observations/explanations/safety, no invented ΔH numbers (only exo/endo/neutral direction). Safety notes present; high-hazard reactions keep observation-only framing. Honest.
- **Missions**: 19 hand-designed in 6 arcs with learning checks gated to completion; no filler templates. Stage 66 adds solvability tests and map polish.
- **Quantum/ab-initio claims**: none; limits section explicitly disclaims quantum and exact VSEPR geometry.
- **Unknown handling**: `notInDatabase` / `analysisUnknown` state plainly in fa/en that no invented name/properties are given.

## 5. Animation audit (before stage 61)

| Area | Current motion | Duration/easing | Reduced motion | Weak tier |
| --- | --- | --- | --- | --- |
| Home hero 3D water | auto-rotate, breathing, ambient particles | renderer frame loop, 500 ms screenshot diff | auto-rotate/life off, static glossy 3D kept | WebGL deferred 1.8 s behind skeleton; Lite still lit |
| Builder 3D atoms/bonds | spring settle, thermal jiggle, snap pop, break burst, hover/ghost, invalid shake | life.ts springs; CSS `--spring` 180–260 ms | life/rotate off, CSS transitions off | Lite caps segments/shadows, shells off |
| Mode cards / doors | hover lift, press scale | 220 ms spring | disabled | same |
| Panels/cards | fade-rise on `.builder-side > *`, `.first-run-card`, hover lift | 260 ms | disabled | same |
| Reactions/States/Sandbox 3D | pooled particles, glassware flame/glow, phase change flash, thermal particle speed | renderer-driven | particles capped/stopped, calm 3D | particle caps reduced |
| Reactions CSS overlays | liquidRise, bubbleUp, flicker, settle, shockwave etc. (mostly legacy behind 3D) | 420–2600 ms ad-hoc | stopped | not tiered |
| Quiz/Quests/Gallery/Periodic UI | mostly instant state changes; gallery turntable 3D | hover chip transitions | off | 3D caps |
| Toasts/dialogs | toastIn/dialogIn/fadeIn | 160–220 ms | off | same |
| Loading | spinner + scene breathe | 0.9 s linear / 2.4 s alternate | off | same |
| Palette | item hover lift | 180 ms | off | same |

**Dead/static areas to enliven (stages 61–64):** home mode cards lack mini-visuals; tab/pill/toggle/slider active changes snap; gauge values/number readouts snap; periodic detail panel appears without transition; gallery cards have no hover/focus turntable; mission map nodes are a plain list; quiz answer feedback is not celebrated beyond color; empty/completion states are text-only; command palette result list enters without stagger.

## 6. Accessibility audit gaps

- Keyboard path and a11y CI suite (52 screens) pass, focus-visible ring exists, reduced-motion honored, 44px targets.
- **Gaps:** no `?` shortcuts help dialog; no focus-trap loop inside `ConfirmDialog`/palette (only initial focus + Esc); gallery/periodic detail panel transitions need focus management proof; mode cards rely on hover for reveal (fine since labels always visible); demo strings in ComponentGallery are not localized; color-blind simulation screenshots not yet captured; mobile 390×844 screenshot set not in CI; some icon-only topbar buttons have aria-label+title (ok) but no visible tooltip.

## 7. i18n audit

- 655 catalog keys, fa/en parity enforced by unit test; localized digits via `formatNumber`; formulas isolated via `isolateLtr` and `dir="ltr"`.
- Hard-coded strings found: `ComponentGallery.tsx` literal `Atomia UI Kit v3`, `Aa 40`, `28`, `20`, `16`, `14`, `12`, `180ms`, `220ms`, `spring`, `298 K` (design demo units — should be localized or marked decorative); `SandboxLab.tsx` `useRef("My experiment")` fallback for export filename (should use `t("experimentNameDefault")` when empty); some `title` attributes build English strings from element symbols (acceptable chemistry symbols, but localize action words). RTL: logical properties used; some legacy flex rows with `margin-left` (e.g. `.temp-mark`, `.ph-marker`, `.smoke`, `.flask`) are geometry markers, verified visually across fa/en screenshots. Stage 68 adds a hard-coded-string lint/test and fixes gaps.

## 8. v6 success metrics table (baseline → target)

| Metric | v5 baseline | v6 target | Measured in |
| --- | --- | --- | --- |
| Home primary choices | 3 doors + favorites/recents/search competing; ~30+ controls | ≤3 primary choices above fold, ≤14 visible above-fold controls | control inventory artifact + screenshots |
| Per-mode primary action | not explicit; many equal-weight actions visible | 1 visually dominant primary action; ≤12 above-fold non-tile controls (periodic tiles exempt as the content grid) | control inventory |
| Time to first molecule (beginner) | ~2 min via tour | <3 min unaided, 4-step tour ending with user-built H2O | e2e + self-test |
| Weak-tier p95 frame (software WebGL, 4× CPU) | 166.6 ms (ceiling ≤300 ms) | keep ≤300 ms CI ceiling; hardware weak target ≤33 ms reported | perf-report |
| Initial JS gzip | 153,876 B (budget 307,200 B) | ≤450 KB plan budget, keep existing stricter 300 KB gate unless measured evidence | bundle-budget |
| Total JS gzip | 358,509 B (budget 1,572,864 B) | ≤1.5 MB | bundle-budget |
| TTI (CI profile) | 1,658 ms | ≤3.5 s plan / keep ≤2.5 s gate | perf-report |
| 5-min soak peak heap growth | 0 B | ≤30 MB (keep 0 B target) | perf-report |
| Tests | 54 files / 210 cases | increase each stage; no skips | audit-counts + CI |
| Content | 118 / 77 / 74 / 19 | grow hand-authored only in stage 65; counts asserted | audit-counts + data tests |
| Strings | 655 keys | grow with every new UI string, parity test | audit-counts + i18n test |
| Screenshots | 54 (1280×800) | 54 + compact matrix + mobile/weak/high (stage 68) | screenshot artifact |

## 9. Carry-forward backlog (mapped to stages)

- Stage 61: design tokens 3.0 (space/radius/elevation/mode hues/semantic AA), motion system tokens 120/200/320/480, animated controls/toggles/sliders/cards, component gallery refresh, reduced-motion/weak-tier token variants.
- Stage 62: home rewrite (hero + 1 primary + 2 secondary; 8-card calm grid with mini-visuals; below-fold journey), 4-step tour, settings declutter, shortcuts help, `More` disclosure in modes.
- Stage 63: builder polish (tray search/recents/drop validity glow, templates, tidier, animated formula tokens, celebration, camera fixes).
- Stage 64: reaction/states/sandbox living animations (pour/morph cue, energy cues, gauges, trails toggle + honest counter), particle pool caps 500/2000/6000.
- Stage 65: hand-authored compounds/reactions additions, everyday chemistry bridges, explanation engine plain-language, search deep links.
- Stage 66: all 8 modes deepened + unified progression, daily molecule, cross-mode quests, badges shelf, mission map nodes, quiz modes/summary, gallery detail/living thumbs, builder templates/tidy/measure.
- Stage 67: enforced budgets + FPS watchdog hysteresis, cleanup/dispose audit, bench gates, weak-vs-high screenshots.
- Stage 68: i18n/key-parity/no-hardcoded lint, keyboard help + focus trap, a11y visual (color-blind/zoom/mobile), hostile QA, bug-sweep-v6, beginner acceptance.
- Stage 69: release 6.0.0, docs/readmes/changelog, installers + checksums, handover-v6.
