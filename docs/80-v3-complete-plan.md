# Atomia v3 — Final Complete Professional Product (Stages 30–39)

> Owner instruction (2026-12-23): one more update that turns Atomia into a
> **complete, very professional product**, thinking through **every aspect and
> every section**, best possible work, very very complete. This plan is the
> contract. Nothing here is optional, nothing may be faked, and no number may
> be inflated.

## 0. Ground rules (non-negotiable, inherited + tightened)

1. **Evidence, not claims.** A stage is done ONLY when: code committed AND
   pushed to `main` on khiyarusa/Atomia AND CI green on that commit AND
   PROGRESS.md updated with commit hash + CI run evidence. A claim in a doc
   without a pushed commit + green CI does not count.
2. **No inflated numbers, no stubs.** Every count reported (compounds,
   reactions, missions, tests, elements) must be the real, deduplicated,
   hand-verifiable count from the shipped data/code. Auto-generated filler
   that exists only to raise a count is a defect; delete it or make it real.
   No placeholder screens, no dead buttons, no "coming soon" inside the app.
3. **Honest chemistry.** Rule-based valence/bonds + curated data only. Never
   claim quantum/ab-initio accuracy. State limits in-app in plain fa/en.
   Safety: no explosives/drug synthesis instructions; hazards are safety
   information only.
4. **Beginner-first, always.** Home = max 3 big choices. One clear thing per
   screen. Advanced features hidden until needed. Plain fa/en, no unexplained
   jargon. Acceptance test for every UI change: a zero-knowledge beginner
   succeeds unaided in under 5 minutes.
5. **Beautiful but light.** Heavy graphics detail is required AND it must run
   smoothly on weak systems (integrated GPU, 2 cores, ~2 GB RAM class).
   Adaptive quality is mandatory, not a setting buried in a menu: the app
   must auto-detect and degrade gracefully, and the user can override.
6. **Machine limits (moz1).** Heavy builds, renders, screenshots, installers
   run on GitHub Actions ONLY. Locally: typecheck + unit tests, one at a
   time. Never touch `~/kumo-moz`. Never change server auto-pause (30 min).
7. **Anti-overthinking.** Short reasoning, small steps: read stage → implement
   → test → commit → push → verify CI → next. Stuck on a bug more than a few
   minutes: record it in PROGRESS.md, move on, return in the bug-sweep stage.
8. **Creator corner** stays: Amin — Telegram @mozrd — Rubika @angosht0
   (small, About/footer).
9. **Every user-visible string** exists in fa AND en, RTL perfect, numbers
   and chemical formulas rendered correctly in both directions.

## 1. Product definition for v3 (what "complete professional product" means)

Atomia 3.0 is finished when ALL of the following are true and evidenced:

- A beginner installs it (Windows/macOS/Linux installer or web build), opens
  it, and within 5 minutes unaided: builds water, sees it recognized by name,
  runs one reaction, finishes one mission — in fa or en.
- All 8 modes are deep, real, and bug-free in normal use: Molecule Builder,
  Reactions Lab, Periodic Table Explorer, Experiments & Quests, Quiz & Learn,
  Gallery, Sandbox Physics, Temperature/Pressure states.
- Chemistry content is hand-authored/curated and correct: 118 elements with
  full data, compounds and reactions that a chemist would not flag as wrong,
  missions that teach something real.
- Graphics are genuinely rich (glossy PBR-ish atoms, soft shadows/reflections
  where the tier allows, particles, animated bonds, lab ambience, spring
  motion) with measured frame budgets per quality tier on weak hardware
  profiles, enforced in CI.
- UI is modern, simple, tidy, professional: consistent design system, no
  clutter, no dead ends, every state designed (empty, loading, error,
  offline, first-run, returning user).
- Accessibility: full keyboard path, screen-reader narration of the molecule,
  WCAG AA contrast, reduced-motion, scalable text, color-blind-safe element
  distinction (never color alone).
- Performance budgets enforced in CI (bundle, startup, frame time, memory).
- Test suite covers engine, data validity, UI flows, i18n parity, a11y,
  performance budgets, and scripted beginner scenarios in fa + en.
- Screenshots/visual QA generated in CI for every mode in fa + en, light and
  dark, reviewed against a checklist; regressions block the stage.
- Release 3.0.0 published: tag `v3.0.0`, GitHub Release with Windows
  (exe+msi), Linux (deb/AppImage/rpm), macOS (dmg) installers built by CI,
  release notes fa/en, CHANGELOG updated, README fa/en current with real
  screenshots and real counts.

## 2. Stages

### Stage 30 — Full-product audit & defect inventory
- Re-audit the entire v2 product as a hostile reviewer: every mode, every
  screen, every button, every string (fa/en), every data table.
- Produce `docs/audit-v3.md`: real counts (elements, compounds, reactions,
  missions, quiz items, tests, LOC per mode), every stub/dead end/inflated
  count found, every chemistry error found, every UX confusion point,
  performance measurements per tier, a11y gaps, screenshot inventory.
- Verify counts by script against shipped data; commit the counting script.
- Fix nothing yet except crashers; the audit is the input for stages 31–37.
- Gate: audit pushed, CI green, counts reproducible by the committed script.

### Stage 31 — Design system & UI completion
- One coherent modern design system: tokens (color, type scale, spacing,
  radius, elevation, motion), components (buttons, cards, panels, sliders,
  dialogs, toasts, empty/loading/error states), light + dark themes.
- Rebuild any screen that does not meet it. Home stays max 3 choices.
  Floating panels over the lab canvas where it helps; canvas gets the space.
- Every state designed: first run, returning, empty gallery, no results,
  invalid molecule, offline, update available, error with human message +
  fix-it action.
- Micro-interactions + spring motion, reduced-motion honored everywhere.
- Gate: screenshots fa/en × light/dark for every screen in CI; no screen
  with placeholder/dead UI; beginner scenario script still passes.

### Stage 32 — Graphics overhaul (detail + adaptive quality)
- Renderer: instanced atoms/bonds (keep), richer materials (clearcoat-like
  gloss, fresnel rim, environment reflection approximation), soft shadows,
  contact grounding, bond order rendering (single/double/triple/aromatic),
  charge/lone-pair indicators, electron-shell view, orbital-ish cloud view
  (honest label: schematic), particle effects for reactions (bubbles, heat
  shimmer, precipitate, gas), lab ambience (bench, glassware silhouettes,
  depth), smooth camera (orbit/zoom/pan, focus transitions, auto-frame).
- Quality tiers (Ultra/High/Balanced/Lite) auto-selected by measured frame
  time + device hints, switchable by user, persisted. Lite must hold 30 fps
  on integrated-GPU profile with a 200-atom scene; Balanced 60 fps target.
- No crude canvas circles anywhere; fallback if WebGL unavailable: clear
  human message fa/en + 2D schematic mode that still teaches.
- Gate: CI frame-budget tests per tier with fixed scenes; screenshots per
  tier; bundle budget still enforced.

### Stage 33 — Chemistry content depth (hand-authored, correct)
- Elements: all 118 with complete fa/en data (name, symbol, atomic number,
  mass, group/period/block, electron config, electronegativity, states,
  melting/boiling, density, discovery, uses, hazards, fun fact) — sourced,
  consistent, schema-validated; missing values explicitly marked unknown,
  never invented.
- Compounds: curated set where every entry has correct formula, structure,
  name fa/en, properties, uses, hazards, fun fact. Quality over count;
  report the real count. Recognition must match by structure and formula,
  including common isomers where the data supports it, and say so honestly
  when it cannot distinguish.
- Reactions: every reaction balanced, with conditions, observations (what you
  see), energy direction, safety note, fa/en explanation. Categories:
  synthesis, decomposition, combustion, acid–base, precipitation, redox,
  displacement, gas evolution. No dangerous synthesis instructions.
- Stoichiometry, limiting reagent, titration basics, pH scale, gas laws —
  correct math, unit-tested against known values.
- Gate: data validation tests (schema, balance, valence, duplicate check,
  fa/en parity) green in CI; counts in README/PROGRESS equal script output.

### Stage 34 — Modes depth I (Builder, Reactions, Periodic Table)
- Builder: drag/snap atoms, bond orders, charges, undo/redo history,
  auto-layout (VSEPR-ish), live valence feedback in plain language,
  formula/mass/name live, save to gallery, share card export (PNG), import/
  export JSON, keyboard building path.
- Reactions Lab: pick reactants → predict → run with animated observation,
  balanced equation, stoichiometry amounts, temperature effect, replay,
  "why" explanation fa/en.
- Periodic Table: full 118 grid, filters (group, block, state, metal type),
  trends heatmaps (electronegativity, radius, melting point), element detail
  panel with 3D atom view, compare two elements.
- Gate: per-mode flow tests + screenshots fa/en; no dead controls.

### Stage 35 — Modes depth II (Quests, Quiz, Gallery, Sandbox, States)
- Experiments & Quests: hand-authored mission chains that teach real
  chemistry in order, stars, hints that teach (not just answers), unlocks,
  local progression persisted, reset option.
- Quiz & Learn: flashcards + adaptive quiz (spaced repetition basics),
  streaks, per-topic mastery, fa/en.
- Gallery: saved molecules with thumbnails, search/filter, showcase cards,
  JSON import/export, PNG share cards, delete/rename, empty state.
- Sandbox Physics: deterministic toy particles, collisions, bonding on
  contact, heat/gravity controls, pause/step/reset, performance cap with
  graceful degradation at high particle counts.
- Temperature/Pressure: phase chamber, sliders with real units, ideal-gas
  readouts, phase-change observations for common substances, honest limits.
- Gate: per-mode flow tests + screenshots fa/en; progression persistence
  tested; sandbox frame budget at max particles.

### Stage 36 — Performance, lightness & robustness
- Budgets (CI-enforced): initial JS gzip, total bundle, startup time to
  interactive (web), memory ceiling in a long session, frame time per tier.
- Code-splitting per mode, lazy data loading, asset compression, no
  main-thread jank on mode switch, worker offloading where it measurably
  helps. Offline-capable after first load (web) / fully offline desktop.
- Robustness: corrupt saved data recovery, storage quota handling, WebGL
  context loss recovery, resize/orientation handling, error boundary with
  human fa/en message + restart action, no white screen ever.
- Gate: budget tests green in CI; long-session soak test; context-loss and
  corrupt-save tests pass.

### Stage 37 — Bug sweep & test expansion
- Hunt bugs like a hostile user: fuzz the chemistry graph, formula parser,
  reaction balancer, import JSON, mission state machine, quiz scheduler,
  gallery storage; property tests for conservation of atoms/charge.
- Expand tests: engine, data, UI flows (Testing Library), e2e beginner
  scenarios fa+en (Playwright in CI), a11y checks (axe or equivalent),
  i18n parity, contrast, performance budgets, screenshot regression.
- Every bug found: fix + regression test. Zero known crashers, zero dead
  buttons, zero untranslated strings at stage end; list in
  `docs/bug-sweep-v3.md` what was found and fixed.
- Gate: full suite green in CI; coverage reported honestly (no target
  gaming); bug list pushed.

### Stage 38 — Accessibility, i18n & beginner proof
- Full keyboard operation of every mode, visible focus, skip links,
  screen-reader narration (molecule description, reaction outcome, quiz
  feedback) fa/en, aria-live where needed, reduced motion, text scaling,
  color-blind-safe distinctions, touch targets ≥ 44px.
- fa/en parity audit: every string, every number format, RTL layout of
  every screen, chemical formulas LTR-embedded correctly.
- Beginner proof: scripted zero-knowledge scenarios fa+en (install → build
  water → recognition → reaction → quest → quiz) pass in CI; usability
  notes in `docs/usability-v3.md` with friction points fixed, not listed.
- Gate: a11y audit doc updated, axe checks green, scenarios green fa+en.

### Stage 39 — Release 3.0.0
- Version bump to 3.0.0 everywhere (package, Tauri config, About screen).
- CHANGELOG 3.0.0 fa/en summary; README fa/en refreshed with real counts and
  fresh CI screenshots; release notes fa/en.
- Tag `v3.0.0`; release workflow builds Windows exe+msi, Linux
  deb/AppImage/rpm, macOS dmg; publish GitHub Release with all assets.
- Final verification: CI green on the tagged commit, release assets present,
  screenshots in release, PROGRESS.md final milestone summary with evidence
  links (commits, CI runs, release URL).
- Signing remains an owner item if certificates are unavailable; state it
  plainly in release notes, do not block the release on it.
- Gate: published Release 3.0.0 URL + green CI on tag + assets verified.

## 3. Cross-cutting requirements (every stage)

- **Tests with the code**, not after: each stage adds/updates tests for what
  it changed; CI must be green before the next stage starts.
- **Screenshots**: CI regenerates mode screenshots fa/en when UI changes;
  visual QA checklist in `docs/visual-qa.md` kept current.
- **Docs**: PROGRESS.md updated per stage with commit + CI evidence;
  user-facing docs (README fa/en) never claim what the app does not do.
- **No regressions**: beginner scenarios + budgets + parity tests are
  permanent gates from the stage that introduces them.
- **Commit hygiene**: one logical change per commit, message names the stage;
  never force-push main; never commit secrets or `kumo-moz` content.

## 4. Definition of done (v3)

Stages 30–39 each evidenced by pushed commit + green CI; Release 3.0.0
published with installers; README counts equal script-verified real counts;
beginner scenarios pass fa+en; budgets enforced; zero known crashers/dead
UI/untranslated strings. Then stop and report — do not invent a v4.
