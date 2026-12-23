# Atomia v4 — Mega Update: The Living, Free, Complete Lab (Stages 40–49)

> Owner instruction (2026-12-23, verbatim intent): update Atomia to an
> unbelievable degree — far more user-friendly UI, better texts, better
> features, livelier effects, cooler, more optimized, very very much more
> advanced, freer — a full, complete laboratory. This plan is the contract.
> Nothing here is optional, nothing may be faked, no number inflated.

## 0. Ground rules (non-negotiable, inherited + tightened)

1. **Evidence, not claims.** A stage is done ONLY when: code committed AND
   pushed to `main` on khiyarusa/Atomia AND CI green on that commit AND
   PROGRESS.md updated with commit hash + CI run evidence. A claim in a doc
   without a pushed commit + green CI does not count. Never trust your own
   summary; verify from GitHub.
2. **No inflated numbers, no stubs.** Every count (compounds, reactions,
   missions, quiz items, tests, elements, effects, tools) is the real,
   deduplicated, hand-verifiable count from shipped data/code, reproducible
   by a committed counting script. Auto-generated filler = defect; delete it
   or make it real. No placeholder screens, no dead buttons, no "coming
   soon" inside the app.
3. **Honest chemistry.** Rule-based valence/bonds + curated data only. Never
   claim quantum/ab-initio accuracy; state limits in-app in plain fa/en.
   Safety: no explosives/drug/poison synthesis instructions, ever; hazards
   are safety information only. Dangerous real-world procedures are shown
   as safe simulations with a plain-language safety note, never as recipes.
4. **Beginner-first, always.** Home = max 3 big choices. One clear thing
   per screen. Advanced power hidden until needed, then one tap away.
   Plain fa/en, zero unexplained jargon. Acceptance test for every UI
   change: a zero-knowledge beginner succeeds unaided in under 5 minutes
   (build water, recognize it, run one reaction, finish one mission).
5. **Alive but light.** Livelier effects are mandatory AND it must stay
   smooth on weak systems (integrated GPU, 2 cores, ~2 GB RAM class).
   Adaptive quality auto-detects and degrades gracefully; user can
   override. Every effect has a budget; reduced-motion honored everywhere.
6. **Freedom with guardrails.** The lab must feel free: build anything,
   try anything, break nothing permanently. Unlimited undo, autosave,
   reset, duplicate, export/import. Freedom never means data loss.
7. **Machine limits (moz1).** Heavy builds, renders, screenshots,
   installers on GitHub Actions ONLY. Locally: typecheck + unit tests, one
   at a time. NEVER touch `~/kumo-moz`. Never change server auto-pause
   (30 min). Never change keep-awake settings.
8. **Anti-overthinking.** Short reasoning, small steps: read stage →
   implement → test → commit → push → verify CI → next. Stuck on a bug
   more than a few minutes: record in PROGRESS.md, move on, return in the
   bug-sweep stage. Never think for an hour.
9. **Creator corner** stays: Amin — Telegram @mozrd — Rubika @angosht0
   (small, About/footer).
10. **Every user-visible string** exists in fa AND en, RTL perfect,
    numbers/formulas correct in both directions. Thinking level: High.

## 1. What "done" means for v4

Atomia 4.0 is finished when ALL are true and evidenced:

- A beginner opens it and in <5 min unaided, fa or en: builds water, sees
  it recognized, runs a lively reaction, finishes one mission, saves it.
- The lab feels alive: atoms breathe/wobble subtly, bonds stretch and
  snap with spring physics, reactions bubble/glow/steam/precipitate,
  temperature visibly changes motion and color, UI transitions are springy
  and purposeful — all within measured frame budgets per quality tier.
- The lab is free: sandbox with no artificial caps that matter, full tool
  belt (heat, cool, stir, shake, pressure, light, electricity, catalyst,
  pH probe, thermometer, scale), timeline undo/redo, save slots,
  export/import/share files, duplicate experiments.
- All 8 modes are deeper than v3 and bug-free in normal use; chemistry
  content grew by hand-authored, correct additions only.
- Texts read like a friendly human wrote them, fa and en, short, warm,
  zero jargon without a plain explanation next to it.
- Performance budgets enforced in CI (bundle, startup, frame time,
  memory); weak-system profile passes.
- Accessibility: full keyboard path, screen-reader narration, WCAG AA,
  reduced-motion, scalable text, never color-alone meaning.
- Release 4.0.0 published: tag `v4.0.0`, GitHub Release, Windows
  (exe+msi), Linux (deb/AppImage/rpm), macOS (dmg) from CI, notes fa/en,
  CHANGELOG, README fa/en with real screenshots and real counts.

## 2. Stages

### Stage 40 — Truth audit of v3 + friction & perf baseline
- Hostile-review v3: every mode/screen/button/string (fa/en)/data table.
- `docs/audit-v4.md`: real counts via committed counting script, stubs,
  dead ends, chemistry errors, UX confusion points ranked by severity,
  text-quality problems (robotic/unclear/too long), effect inventory,
  perf measurements per tier (startup, fps in heaviest scene, memory,
  bundle), a11y gaps, screenshot inventory.
- Fix only crashers/data-loss bugs here; audit feeds stages 41–48.
- Gate: audit pushed, CI green, counts reproducible by script.

### Stage 41 — UI/UX 4.0: friendlier, tidier, canvas-first
- Design system refresh: tokens (color/type/spacing/radius/elevation/
  motion), components, light+dark, density comfortable for beginners.
- Canvas-first layout: lab canvas gets the space; floating panels/cards
  open over it; home stays max 3 big choices; one clear thing per screen.
- First-run guided path (skip-able, resumable), returning-user home,
  every state designed: empty, loading, error+fix-it, offline, invalid
  molecule, no results, update available.
- Search/command palette for power users (hidden until invoked), recent
  experiments, favorites, continue-where-you-left-off.
- Micro-interactions with spring motion; reduced-motion everywhere.
- Gate: CI screenshots fa/en × light/dark every screen; beginner scenario
  script passes; no placeholder/dead UI.

### Stage 42 — Living lab: effects & ambience
- Atom life: subtle idle wobble/breathing scaled by temperature, glossy
  PBR-ish shading, soft shadows/reflections per tier, element-true colors.
- Bond life: stretch/compress spring, snap-in pop, break-apart particles,
  formation glow pulse; invalid bond shakes gently with human hint.
- Reaction life: bubbles, steam, smoke, precipitate settling, color
  change waves, glow/heat shimmer, fizz rate tied to rate; each effect
  data-driven from reaction metadata, not hard-coded per screen.
- Environment: lab ambience (bench, glassware sheen, soft background
  depth), day/night lab themes, optional gentle sound design (off by
  default? remembered choice; mute always one tap; no autoplay surprises).
- Camera: smooth orbit/zoom with inertia, focus-on-molecule, reset view,
  cinematic slow-rotate idle (stops on any input, reduced-motion off).
- Every effect: quality-tier scaling + frame budget + kill switch in
  settings; weak tier still looks intentional, never broken.
- Gate: perf budgets green in CI on weak profile; visual QA screenshots;
  effects inventory doc with per-effect cost.

### Stage 43 — Freedom: open sandbox & full tool belt
- Sandbox without artificial limits that matter: many atoms/molecules,
  mixtures, containers (beaker/flask/test tube/petri), pour/mix/split.
- Tool belt: heat, cool/freeze, stir, shake, pressure up/down, light/UV,
  electricity (electrolysis), catalyst, filter, evaporate, crystallize;
  instruments: thermometer, pH probe, scale/balance, timer, magnifier.
- Timeline: unlimited undo/redo, named snapshots, branch an experiment,
  autosave + crash recovery, save slots, duplicate, rename, delete+undo.
- Export/import/share: experiment file (JSON), image snapshot, copy
  formula/name card; import validates and never crashes on bad files.
- Free-build recognition: anything built is analyzed (formula, mass,
  valence validity, known-compound match or honest "unknown, here's why").
- Gate: scripted free-play scenarios (build/mix/heat/save/export/import/
  undo) pass; bad-import fuzz tests; no data-loss path found in review.

### Stage 44 — Chemistry depth (hand-authored, correct)
- Grow curated content by hand only: more compounds, reactions, missions
  where they teach something real; deduplicate; every entry sourced from
  standard references in data comments; counting script proves totals.
- New depth where honest: acids/bases + pH scale + indicators, titration
  basics, electrochemistry basics, solubility/precipitation, gas laws in
  states lab, organic basics (hydrocarbons, functional groups intro),
  periodic trends explorer (radius, electronegativity, ionization) with
  plain-language explanations.
- Reaction engine: limiting reagent, yield, rate factors (temp,
  concentration, catalyst, surface area) as honest qualitative+simple
  quantitative models, labeled as models in-app.
- Safety layer: hazard icons + plain fa/en safety notes; forbidden
  content list enforced by tests (no synthesis recipes for explosives,
  drugs, poisons).
- Gate: data-validity tests (valence, balance, charge, duplicates),
  chemist-sanity checklist in docs, counts real.

### Stage 45 — Modes depth, progression & delight
- Deepen all 8 modes (Builder, Reactions, Periodic Table, Quests, Quiz,
  Gallery, Sandbox Physics, States): each gets the v4 UI/effects/texts,
  plus at least one genuinely new capability per mode, documented.
- Progression: XP/levels/stars/streaks that reward curiosity, unlockable
  lab themes/glassware (cosmetic only, never paywall knowledge), daily
  experiment suggestion, achievement shelf with human fa/en names.
- Quiz/learn: spaced repetition, mistake review, explain-why after every
  answer, difficulty adapts; quests chain into story arcs per topic.
- Gallery: collections, search/filter, compare two molecules side by
  side, property cards, share/export.
- Gate: per-mode scenario tests; progression persistence tests; no
  dead-end screens.

### Stage 46 — Texts: human, warm, plain (fa + en)
- Rewrite every user-visible string: short, friendly, human; fa natural
  (not translated-sounding), en natural; jargon only with plain gloss.
- Tutorials: step-by-step guided first successes (text + visual highlight
  on the real UI), contextual hints that dismiss and stay dismissed,
  "why did that happen?" explanations after reactions.
- Errors: human message + cause + fix-it action, never raw codes alone.
- i18n parity enforced by test (no missing keys, no untranslated
  fallback), RTL audit, number/formula rendering audit both directions.
- Gate: string inventory with fa/en parity green; readability pass doc;
  beginner scenario in fa and en.

### Stage 47 — Optimization for weak systems
- Budgets enforced in CI: bundle size, startup time, frame time per tier
  in heaviest scenes, memory ceiling, installer size; regressions block.
- Rendering: instancing everywhere it fits, LOD, frustum/occlusion
  culling, texture/atlas discipline, shader cost tiers, dynamic
  resolution scaling, idle render throttling (no burning CPU at rest).
- App: code-splitting per mode, lazy data loading, worker offloading for
  heavy chemistry, cache discipline, fast cold start on 2-core profile.
- Settings: quality Auto/High/Balanced/Lite with plain explanations;
  Auto actually measures and adapts, evidenced by tests.
- Gate: perf report doc with before/after numbers from CI; weak profile
  passes all budgets.

### Stage 48 — Bug sweep, beginner proof, a11y, visual QA
- Fix audit-v4 leftovers + everything found in 41–47; hostile pass:
  rapid clicking, resize storms, language/theme switching mid-reaction,
  huge molecules, empty states, corrupted saves/imports, offline.
- Scripted beginner scenarios fa+en (first 5 minutes) green; keyboard-only
  full path; screen-reader narration check; WCAG AA contrast; color-blind
  safe distinctions; reduced-motion full pass; scalable text pass.
- Visual QA: CI screenshots every mode fa/en light/dark, diff-reviewed
  against checklist; regressions block.
- Gate: zero known crashers/data-loss; scenario+a11y suites green.

### Stage 49 — Release 4.0.0
- Version 4.0.0 everywhere; CHANGELOG; release notes fa/en (human, warm);
  README fa/en refreshed with real screenshots + real counts.
- Tag `v4.0.0`; CI builds Windows exe+msi, Linux deb/AppImage/rpm,
  macOS dmg; publish GitHub Release with all assets; verify assets exist
  and installers are the CI-built ones.
- Final PROGRESS.md milestone with evidence links (commits, CI runs,
  release URL); known-limitations list honest and short.
- Gate: release published and verified from GitHub, CI green on tag.

## 3. Working protocol

- Stages 40→49 in order, never merged/skipped/rushed. After each stage:
  quality gates → PROGRESS.md (hash + CI evidence) → commit → push →
  verify CI green → next. Milestone summary every 5 stages.
- Stop ONLY for: real blocker, irreversible choice, needed secret/account,
  direction change, or completion. Otherwise never wait for approval.
- If CI goes red: fix CI first, before new features. A red stage is not
  done, whatever the code looks like locally.
