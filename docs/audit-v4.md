# Atomia v4 — Truth audit of v3 (Stage 40)

Generated from the shipped source at commit `9637f44` (+ this stage's audit script).
Every number below is reproducible with `node scripts/audit-counts.mjs` (wired into CI quality job).

## 1. Real inventory (script-verified)

| Area | Real count | Notes |
| --- | ---: | --- |
| Elements | 118 | Full fa/en data, electron configuration, provenance, uses, safety |
| Compounds | 65 | Hand-curated; 3 explicit isomer pairs; no template filler |
| Reactions | 64 | Hand-curated, atom-balanced, 8 categories, all have provenance |
| Missions | 17 | Hand-designed across 6 story chains, learning checks, unlock gates |
| Quiz generators | 4 kinds | molecule / element / balance / flashcard, sourced from real datasets |
| UI catalog strings | 446 | fa/en parity + Persian-script + placeholder tests |
| Test files / cases | 33 / 134 | Vitest unit/UI/fuzz + Playwright E2E + a11y script in CI |
| CI screenshots | 54 | 11 modes × 2 langs × 2 themes + 4 tiers × 2 langs + extras |
| Modes | 8 core + design + about | Builder, Reactions, Periodic, States, Sandbox, Quests, Quiz, Gallery |

### Reaction effect inventory (v3)

Counted from reaction metadata (explicit or preset-inherited):

- `bubbles`: 8, `color`: 18, `precipitate`: 8, `flame`: 8, `heat`: 20, `smoke`: 6.
- The visual layer renders only six CSS effects on two static flasks; there is no per-reaction rate, temperature coupling, bond spring/break particles, idle atom wobble or day/night lab theme. **Gap → Stage 42.**

## 2. Ranked friction, defect and gap list (feeds Stages 41–48)

Severity: P0 = crash/data loss, P1 = blocks a beginner, P2 = confusing/heavy, P3 = polish.

| # | Sev | Area | Finding | Target |
| ---: | --- | --- | --- | --- |
| 1 | P2 | Home | Home is centered hero + 3 doors + chip row; no recent experiments, favorites, daily suggestion or search/command palette. Returning users must re-navigate. | 41 |
| 2 | P2 | Layout | Builder/Reactions/States/Sandbox use a fixed two-column grid; canvas does not claim the screen on mobile and panels do not float. | 41 |
| 3 | P2 | Onboarding | Only a single builder water tour; no skippable/resumable first-run path across the lab. | 41 |
| 4 | P1 | Chemistry visuals | Builder has no live atom wobble/breathing, bond spring on edit, break particles, or gentle invalid-bond shake; snap has minimal feedback. | 42 |
| 5 | P2 | Reaction visuals | Effects are static template HTML; no steam/glow/color wave, rate tied to temperature/concentration/catalyst, or data-driven intensity. | 42 |
| 6 | P2 | Ambience | No day/night lab theme, sound is only tiny UI beeps (no reaction/ambient design), no idle cinematic orbit toggle (autoRotate exists but unused in Builder). | 42 |
| 7 | P1 | Sandbox | Hard cap 220 particles; only 6 addable elements; only heat/gravity sliders; no containers, pour/mix/split, tool belt, instruments, timeline/snapshots, save slots or experiments export/import. | 43 |
| 8 | P2 | Freedom/undo | Builder history is capped at 40 and not persisted; closing/reloading loses work (no autosave/crash recovery). Gallery only has delete-confirm without undo. | 43 |
| 9 | P2 | Content | 65 compounds / 64 reactions / 17 missions is solid but lacks acids/bases indicators, solubility rules, electrochemistry, yield/rate-factor controls and a safety forbidden-content test. | 44 |
| 10 | P2 | Progression | Stars and quiz totals only; no XP/levels, achievements, unlockable cosmetic themes/glassware, daily experiment suggestion or mistake review queue. | 45 |
| 11 | P2 | Mode depth | Gallery lacks collections and side-by-side compare; Period/States lack a gas-law mini graph; Quiz lacks explain-why per option; Sandbox has no lively feedback. | 45 |
| 12 | P2 | Texts | Some strings are technical/long ("Schematic diagram", "stoichiometry & limiting reagent" without plain gloss); error helper strings are serviceable but not warm. | 46 |
| 13 | P2 | Perf | Auto quality adapts to FPS but has no idle render throttling (RAF always renders), no dynamic resolution scaling, no texture/atlas cap beyond label atlas, and idle sandbox keeps simulating. | 47 |
| 14 | P2 | A11y | 44px targets, skip link and narration are in place, but several new controls in 41–47 need explicit labels and live-region checks; color-blind check is manual. | 48 |
| 15 | P3 | Data | Element values intentionally incomplete (missing measured values shown as "Not listed"); not a defect, kept honest. | — |

No P0 crashers or reproducible data-loss paths were found in this pass: state updates in the builder store are history-safe, corrupt localStorage payloads are sanitized, and imports are validated by zod. One silent truncation risk (gallery import capped at 100 entries without telling the user) is queued for Stage 43 alongside save slots.

## 3. Text quality notes

- 446 catalog keys, all with en/fa parity. Longest English string is recorded by the counting script; a snapshot lives in CI logs.
- Robotic/technical spots found: "Schematic diagram", "Theoretical product", "Reactant" usage in the stoichiometry block, and several compound safety lines that read like lab manuals. Rewritten in Stage 46 with plain glosses.
- Persian copy is natural overall, with a few translated-sounding mission hints ("the mystery is in what they make"). Rewritten in Stage 46.
- No untranslated fallback keys: parity test fails the build on any missing fa or placeholder mismatch.

## 4. Performance baseline (measured in CI, Stage 36 run 51310911671)

- Initial JS gzip: **67,969 B** (budget ≤ 300 KB); total JS gzip: **302,114 B** (budget ≤ 1.5 MB).
- TTI (doors visible, 4× CPU / 4 Mbps): **1,976 ms**; FCP/DOM loaded within budgets; load heap **10 MB**.
- Long-session soak: 32 mode switches / 30.4 s, peak growth **0 B**.
- Fixed-scene (Caffeine, 24 atoms, SwiftShader software WebGL): low 44 fps / medium 29 / high 3 / ultra 10. Hardware targets differ; floors are stall detectors.
- Findings: render loop runs unconditionally even when idle/offscreen; sandbox loop never pauses when tab hidden. Both addressed in Stage 47 with visibility-aware idle throttling and tests.

## 5. Accessibility & i18n gaps (v3 baseline)

- PASS in CI: 48 screens, 1363 controls, touch targets ≥44 px, skip-link keyboard path, RTL body direction, LTR chemical formulas, single h1, labeled fields, live regions.
- Gaps to carry forward: new Stage 41–47 widgets must keep labels/live regions; no automated contrast check of dynamic inline colors (documented manual check); reduced-motion coverage must extend to every new animation.

## 6. Screenshot inventory

54 PNG baselines in `docs/screenshots/` (see `scripts/screenshots.mjs`): 11 modes (`home, builder, reactions, periodic, states, sandbox, quests, quiz, gallery, design, about`) × en/fa × dark/light, plus `periodic-detail-en`, `more-menu-en`, and 4 quality tiers × en/fa.

## 7. Input map for Stages 41–49

- **41 UI/UX 4.0:** design tokens refresh, canvas-first layout, floating panels, first-run path, command palette, recent/favorites, spring micro-interactions, all states.
- **42 Living lab:** atom life, bond spring/break/snap, reaction effects driven by data (rate/heat/steam/glow), day/night theme, sound design, camera inertia/idle rotate, effect kill switches.
- **43 Freedom:** expanded sandbox containers/mixtures/tool belt/instruments, timeline snapshots/branch/autosave/save slots, experiment files, free-build recognition.
- **44 Chemistry depth:** hand-authored additions (compounds/reactions/missions), pH indicators, solubility, electrochemistry, organic intro, reaction rate/yield models, safety content-list tests.
- **45 Modes depth & progression:** new capability per mode, XP/achievements/daily suggestion/cosmetic themes, quiz mistake review, gallery collections/compare.
- **46 Texts:** warm plain rewrite fa/en, guided hints, human errors with fix-it actions.
- **47 Optimization:** enforced budgets, idle throttling, dynamic resolution, visibility-aware loops, lazy loading, Auto quality measurement evidence.
- **48 Bug sweep & QA:** hostile pass, scenario/a11y/reduced-motion/scalable-text/visual QA.
- **49 Release 4.0.0:** version everywhere, changelog/notes/README, tag, CI installers, published release, final PROGRESS milestone.
