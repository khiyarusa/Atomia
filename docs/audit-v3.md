# Atomia v3 — Full-product audit & defect inventory (Stage 30)

Hostile re-review of the whole v2 product (commit `2029eb8`) before any v3 fix.
Nothing here is fixed in Stage 30 except crashers (none found). Every count below is
reproducible with `node scripts/audit-counts.mjs` (also run as a CI step).

## 1. Real, script-verified counts

| Dataset / area | Real count | Notes |
| --- | ---: | --- |
| Elements | **118** | RAW table rows = 118, EXTRA rows = 118, 27 hand-written fun facts, 91 generated generic facts |
| Compound entries declared | **62** | 62 `addCompound` calls; 21 are formula-only (no bonds); 41 have SMILES structures |
| Compound structures that can match by structure | **41** | the remaining 21 only match by formula (honest `formula` badge) |
| Reaction declarations | **65** calls | after duplicate-reactant-set dedupe only **62** are reachable (3 are silently dropped, see defects) |
| Missions | **17** | across **6** chains: The Water Lab, Reaction Detective, Element Atlas, Phase Journey, Particle Playground, Knowledge Check |
| Quiz item bank | **0 fixed items** | 4 generators (molecule / element / balance / flashcard) drawing from 62 compounds, 118 elements, 62 reactions |
| i18n catalog keys | **303** | every key has non-empty en + fa with matching placeholders (tested) |
| Tests | **97** cases in **28** files | coverage gate only measures `packages/chem` |
| Screenshots committed | **30** | 11 modes × en/fa (22) + 6 tier captures + periodic detail + more menu |
| Catalog UI strings | fa + en | 303 keys in `packages/ui/src/i18n.ts` |

### LOC per mode (hand-verifiable, source lines)

| Mode | Files | LOC |
| --- | --- | ---: |
| App shell + Home | App.tsx, Home.tsx | 98 |
| Builder | MoleculeBuilder.tsx, store.ts | 373 |
| Reactions | ReactionsLab.tsx | 142 |
| Periodic | PeriodicExplorer.tsx | 135 |
| Quests | QuestsLab.tsx, progress.ts | 157 |
| Quiz | QuizLab.tsx, quizEngine.ts | 213 |
| Gallery | GalleryLab.tsx, gallery.ts, share.ts | 202 |
| Sandbox | SandboxLab.tsx, sandbox.ts | 281 |
| States | StatesLab.tsx | 110 |
| Design System | ComponentGallery.tsx | 110 |
| About | AboutPanel.tsx | 26 |

## 2. Data completeness gaps (chemical honesty)

- **Elements:** 118 rows exist, but the schema has **no electron configuration**, **no standard state**,
  **no element uses**, **no element hazards**, and **no predicted/unknown provenance flag**.
  - Missing property values: electronegativity `null` on 18, melting `null` on 7, boiling `null` on 12,
    density `null` on 4 (explicitly null — shown as “Not listed”, good).
  - 91 of 118 fun facts are auto-generated generic sentences (“X is element Z, a category in period P”),
    not curated facts. Discovery text is generic for 105 elements (“Identified by chemists in the
    18th–20th century”) and only says “ancient” / “synthesized” for the rest.
  - `As` has melting 1090 K and boiling 887 K (arsenic sublimes at 887 K at 1 atm; melting 1090 K is
    under pressure) — confusing as shown in the states lab.
  - Predicted superheavy-element values (Cn, Nh, Fl, Mc, Lv, Ts, Og and Rf–Rg density/points) are
    presented identically to measured values with no “predicted” marker. Radius 230 pm is a
    placeholder-like value for many superheavy elements.
  - States lab turns any element with boiling point into a substance; for elements that sublime
    (e.g. arsenic), the solid→liquid→gas model is misleading.
- **Compounds:** 62 entries, all curated with source note, but:
  - “Gypsum” uses formula `CaSO4` (that is anhydrous calcium sulfate; gypsum is `CaSO4·2H2O`).
  - “Epsom salt” uses `MgSO4` (Epsom salt is the heptahydrate `MgSO4·7H2O`).
  - “Bleach” is listed with formula `NaClO` (household bleach is a solution; fine as a simplified
    species but the card should say so).
  - 21 ionic/formula-only entries have no 3D structure (correct for ionic salts, but the builder
    can never structurally match them).
  - Only one compound is indexed per formula (`formulaIndex` keeps first), so formula matches can
    mislead for isomers; e.g. `C2H6O` is ethanol, but a dimethyl-ether graph would also get the
    formula match badge (badge is honest, text still risky).
  - No explicit isomer warning or list of known isomers.
- **Reactions:** 65 `addReaction` calls, but `usedReactantSets` indexes by reactant set only, so
  3 declarations are **silently dropped**:
  - duplicate `HCl + NH3` (synthesis + neutralization with identical products — one is dead code),
  - duplicate single-reactant `C6H12O6` (yeast fermentation vs lactic-acid fermentation — **lactic acid
    fermentation is unreachable**),
  - duplicate `CO2 + H2O` (carbonic acid vs photosynthesis — **photosynthesis is unreachable**).
  - Reaction metadata has no explicit energy-direction field (exo/endothermic) and no reaction
    category field; categories are inferred from free-text `type` presets only, and five preset types
    (synthesis/decomposition/combustion/neutralization/carbonate/metal-acid/...) are not surfaced in UI.
  - Stoichiometry, limiting reagent, titration and pH calculators exist in engine tests/docs only —
    no UI exposes stoichiometry, limiting reagent, pH scale or titration basics.
- **Missions:** 17 curated missions with story/reward/learning check (good), but step completion is
  **manual checkboxes**; the app does not verify the built molecule or run reaction from the quest,
  and there is no visible **reset progress** control (`resetProgress()` exists unused in progress.ts).
- **Quiz:** 4 generators only; no spaced-repetition scheduling, no per-topic mastery, no persisted
  streak across reloads (only best streak is stored; current streak resets on reload).

## 3. Stubs, dead ends, dead code

- `App.tsx` has an unreachable “comingSoon” fallback branch and the `comingSoon` i18n string still ships.
- `ModeId` includes `"settings"` with no screen or entry; `modeMeta.settings` is unused.
- `patternGenerated` i18n string is a leftover from v1 template data (never used).
- `store.ts` exposes `changeBondOrder`, `removeBond`, `addAtomsCount` but **no UI calls them** —
  users cannot change an existing bond's order or delete a single bond.
- `progress.ts` `resetProgress` is unused; `modeProgress.ts` resets all mode progress from Quiz only.
- Gallery card uses raw `atoms.length` / `bonds.length` numbers (unlocalized digits in fa).
- Gallery search-empty state reuses `noElementsFound` (“No elements match that search”) — wrong copy.
- Quiz stats/streak/totals render raw ASCII numbers, not `formatNumber` (fa digits missing).
- `importedCount` / `savedToGallery` placeholder filling uses raw `String(count)` in Gallery import;
  Persian digits are wrong in that one message.
- Periodic detail does not move focus to the opened card or restore focus to the tile on Close.
- No light theme anywhere (single dark theme only).
- No service worker / offline shell for web (desktop Tauri is offline; web claims “works offline”
  only after assets are cached by the browser heuristic).

## 4. UX confusion points found

1. **Reactions Lab picks a hidden fallback reaction:** if Flask A + Flask B have no curated pair,
   `mix()` falls back to `findReaction([first])`. E.g. H2O2 + NaCl silently shows H2O2 decomposition
   as if both were involved. Chemically misleading.
2. **Builder drag affordance:** hint says “drag from one atom to another”, but a click on any atom
   selects it and the first-time path relies on selecting oxygen then hydrogens and dragging; there
   is no visible bond line preview while dragging and no way to change/remove a bond after creating it.
3. **Sandbox atoms can be added without a cap**; stats show particle count but there is no step
   control, no visible fidelity warning at high counts, and the challenge “salt” only checks a
   Na–Cl bond exists, even if additional odd bonds exist.
4. **States Lab pressure slider** does not affect phase or particle visual (only the ideal-gas volume
   number), while the section title “Gas law playground” is next to the phase chamber; users expect
   the chamber to respond to pressure.
5. **Periodic Explorer filters** only search + family chips; no state/block/metal-type filters, no
   trends heatmaps, no compare, no 3D atom view despite docs promising it (CSS orbits only).
6. **Quiz** has no way to choose topic or see mastery; reset wipes all mode progress.
7. **Gallery** has no rename, no confirmation/undo on delete, no thumbnails (cards are text only).
8. **About** version string is hard-coded as “Version 2.0.0”, not read from package/config.
9. **First run** offline/update/error states are not designed; there is no ErrorBoundary — any
   render/runtime exception can white-screen. `localStorage` reads at App init (`readLastMode`, lang)
   are not wrapped in try/catch and can throw in restricted storage modes.
10. **`MoleculeBuilder` has no WebGL failure fallback** — `createMoleculeRenderer` throwing (no WebGL)
    crashes the room instead of showing a human message + 2D schematic.

## 5. Chemistry / math correctness observations

- Balancer, formula parser, valence and gas-law math are covered by property/fuzz tests and known
  values (passing). Stoichiometry uses limiting reagent ratio correctly.
- Reaction dropping bug (above) is the main content correctness defect: 3 curated reactions are not
  reachable and `findReaction` cannot distinguish reactions sharing the same reactants.
- `phaseAtTemperature` checks `tempK >= 10000 => plasma` even for substances whose boiling point is
  unknown; returns plasma for any element slider max? Slider max is max(1200, boiling+300) unless
  boiling is null: for unknown boiling -> max 1200, below 10000, safe.
- `elementBySymbol` linear scan called inside renderer per frame for sandbox particles; fine at 54,
  degrades at hundreds (Stage 35 perf cap).
- `compounds.ts` formula-only entries get a graph of disconnected atoms; valence test skips them
  (bonds.length === 0) — honest, but chemical formula recognition for these relies on formula only.

## 6. Performance measurements (v2 CI evidence, run 51275357086 / docs/reports)

| Metric | Measured (CI throttled profile) | Budget |
| --- | ---: | ---: |
| Initial JS gzip | 61,642 B | ≤ 300 KB (perf-report) / 1.5 MB (ci.yml current check sums all JS) |
| Total JS gzip | 278,221 B | ≤ 1.5 MB |
| FCP (CPU 4×, 4 Mbps, software WebGL) | 768 ms | ≤ 3500 ms |
| DOMContentLoaded | 622 ms | ≤ 5000 ms |
| JS heap after load | 10 MB | ≤ 180 MB |
| Low-tier FPS (software WebGL, 4× CPU) | 7 fps | ≥ 1 fps stall detector |
| Balanced / High / Ultra FPS | **not measured in CI** | 60 fps target on real hardware |
| Per-tier frame-budget tests with fixed scenes | **missing** | required by Stage 32 |
| Long-session memory soak | **missing** | required by Stage 36 |

Renderer facts: atoms/bonds are instanced (good), labels are one Sprite + draw call per atom
(draw calls exceed 60 for large molecules), bloom only on high/ultra, no soft shadow tuning per
tier beyond boolean, no Fresnel/contact shadow, bond order renders as parallel cylinders (already),
no charge/lone-pair indicators, no reaction particle effects in 3D (CSS only), no 2D schematic
fallback.

## 7. Accessibility gaps (vs docs/07)

- Touch targets: `.chip` / `.pill` / `.small-chip` / `.segmented button` padding yields ~28–34 px
  height (< 44 px recommended for touch).
- Periodic element detail: no focus management (focus stays on removed tile), no dialog semantics.
- States phase change and Sandbox goal completion are visual only — no `aria-live` announcement.
- Quiz/Quest answer feedback is in `role=status` (good); Builder narration exists (good).
- Color-blind safety: element tiles show symbol + name (good); bond/valence warnings rely on color
  plus text (good); chart-less app so no chart gap.
- Text scaling: tokens are px-based, no `rem` scaling check; layout mostly flexible.
- Reduced motion: global CSS rule disables CSS animation; WebGL respects `reducedMotion` flag;
  sandbox auto-pauses. No verification test for renderer reduced-motion behavior.
- Contrast test covers 8 token pairs only, not status chips on all backgrounds.
- No axe automated check in CI.
- Full keyboard path exists for Builder/Periodic/Reactions; Sandbox has no keyboard interaction on
  canvas (only buttons/sliders); Gallery/Quiz/Quests native controls.
- RTL: layout uses logical properties mostly; `.temp-mark` uses `margin-left`/`left` (LTR-specific)
  in RTL; sandbox canvas always dir=ltr (correct); some inline numbers raw in Quiz (see §3).

## 8. Screenshot inventory (docs/screenshots, 30 files)

- Modes en+fa (22): home, builder, reactions, periodic, states, sandbox, quests, quiz, gallery,
  design, about.
- Builder WebGL tiers en+fa (6): low, medium, high.
- Extra (2): periodic-detail-en, more-menu-en.
- Missing: dark/light pair (only dark exists), periodic filters/compare views, element 3D view,
  reactions outcome state, built water card state, mobile/touch viewport, focus-visible states,
  error/empty/loading states beyond design-system tiles.

## 9. Test & CI gaps

- Coverage gate measures only `packages/chem` (honest scope but UI/data coverage unmeasured).
- No Playwright e2e of beginner flows in CI (only scripted unit-level scenario + screenshots).
- No axe/a11y checks in CI.
- No corrupt-save / quota / WebGL-context-loss / storage-unavailable tests.
- No per-tier frame-budget test with fixed scenes.
- `visual-diff.mjs` compares only against committed baseline; no light theme baseline.
- `ci.yml` bundle budget sums all JS gzip (not initial) while `perf-report.mjs` checks initial
  (good) — two different budget definitions; should converge.

## 10. Stage 31–39 input map

| Stage | Main items from this audit |
| --- | --- |
| 31 | whole design system, light+dark, all states, ErrorBoundary, touch targets, light/dark screenshots |
| 32 | renderer FPS per tier + fixed scene tests, bond/charge/lone-pair indicators, schematic 2D fallback, draw-call reduction, reaction particle effects, lab ambience |
| 33 | element schema fields (electron config, state, uses, hazards, source/unknown/predicted), fix gypsum/Epsom naming or formulas, reaction multi-path keying + categories + energy direction + reachability, stoichiometry/pH/titration UI |
| 34 | builder bond order/delete/drag/charges; reactions predict/run/stoich/temperature/replay; periodic filters/trends/compare/3D view |
| 35 | quests auto-verify + reset; quiz spaced repetition + topics/mastery; gallery thumbnails/rename/confirm; sandbox pause/step/cap; states pressure coupling |
| 36 | initial-bundle convergence, offline, corrupt storage recovery, quota, context-loss, error boundary, soak |
| 37 | hostile fuzzing (all parsers/storage/state machines), UI/e2e/a11y tests, bug-sweep doc |
| 38 | a11y full pass, axe, touch targets, narration, RTL/number fixes, beginner proof |
| 39 | 3.0.0 version/changelog/readme/installers/release |

## Stage 33 counts note (historical audit kept as written)
Stage 33 added 3 curated isomers and fixed the dropped reaction declarations: the current script
output is now **118 elements, 65 compounds, 64 reactions, 17 missions / 6 chains**; README and
PROGRESS reflect the new script output. Stage 30 numbers above describe the v2 baseline.
