# Atomia v2 — Depth, Beauty, and Performance Plan (Stages 20–29)

## Why v2 exists
An honest audit of v1 found it shallow: all 20 stages landed in ~70 minutes,
each mode is only 77–112 lines, and headline counts (500+ compounds,
280+ reactions, 130+ missions) were inflated by auto-generation loops rather
than hand-curated content. v2 fixes depth, not marketing. **No inflated
counts, no stubs, no claiming a stage done without a pushed commit and green
CI as evidence.**

## Non-negotiable principles
1. Simple, user-friendly, modern, beautiful UI — a beginner's first success
   in under 5 minutes, advanced power hidden until needed.
2. Huge graphical detail (glossy WebGL atoms, bonds, particles, lighting)
   AND fully optimized for weak systems: adaptive quality tiers, instancing,
   frame budgets, automatic downgrade. Beauty must never cost smoothness.
3. Bug-free discipline: every stage ends with tests green locally and in CI,
   pushed commit, PROGRESS.md updated with evidence links.
4. Honest chemistry: valence/bond rules + hand-curated known compounds and
   reactions. No quantum claims. Every datum has a source note.
5. Creator corner stays: Amin, Telegram @mozrd, Rubika @angosht0.
6. Heavy builds/renders on GitHub Actions; the build server is weak.
7. Think briefly, small steps; if stuck on a bug a few minutes, note it in
   PROGRESS.md and move on. Never wait for approval.

## Stages
### 20 — Deep audit
Re-audit every mode, renderer, and dataset. Publish docs/audit-v2.md listing
real vs auto-generated content, stub risks, perf hotspots, UI clutter.
Delete or clearly label inflated data. Acceptance: audit file pushed; counts
in README match reality exactly.

### 21 — Modern design system
One coherent design system: typography, spacing, color (dark lab theme),
components, motion, empty/loading/error states, fa/en RTL/LTR, accessibility
(keyboard, focus, contrast, reduced motion). Home screen max 3 choices.
Acceptance: design tokens + component gallery page; screenshots in CI.

### 22 — Graphics overhaul
WebGL detail pass: PBR-ish glossy spheres, bond cylinders with caps,
electron shells/orbitals toggle, particle ambience, bloom/vignette where
affordable, smooth camera, drag physics feel. Adaptive quality tiers
(low/medium/high) auto-selected by FPS, manual override. Acceptance:
60fps on weak GPU at low tier, visual QA screenshots per tier.

### 23 — Real chemistry content
Hand-curated compounds and reactions with names fa/en, properties, uses,
hazards, source notes. Replace loop-generated entries. Target quality over
quantity; exact counts published. Acceptance: data validation tests
(valence, charge balance, reaction atom balance) all green.

### 24 — Modes depth
Each of the 8 modes (build, reactions, periodic table, missions, quiz,
gallery, free physics, temperature/pressure) becomes a real, deep
experience: guided flows, explanations, undo/redo, save/share, progress.
No mode under a meaningful depth bar; no placeholder screens.
Acceptance: per-mode checklist in PROGRESS.md with evidence.

### 25 — Real missions & quests
Hand-designed mission chains with story, hints, difficulty curve, rewards,
and learning checks — not generated templates. Acceptance: a beginner can
finish chain 1 unaided; playtest notes recorded.

### 26 — Performance for weak systems
Budgets: bundle size, first paint, memory, FPS floors. Code-splitting,
lazy modes, worker offloading, asset compression. Acceptance: CI perf
report within budgets on throttled profile.

### 27 — Bug sweep & test expansion
Fuzz molecule builder, reaction balancer property tests, UI interaction
tests, regression suite for every v1 bug found. Acceptance: coverage and
test count reported honestly; zero known P0/P1 bugs open.

### 28 — Screenshots & visual QA in CI
Automated screenshots of every mode/tier/language in CI, visual diff
review, README gallery updated with real images. Acceptance: screenshot
artifacts linked from PROGRESS.md.

### 29 — Release 2.0
Version bump, changelog fa/en, tag v2.0.0, installers via GitHub Actions
(Windows/macOS/Linux), release notes with real counts and screenshots.
Acceptance: green CI on release commit, artifacts present, tag pushed.

## Evidence rule
A stage counts as done only with: pushed commit hash + green CI run +
PROGRESS.md entry. Agent claims without evidence do not count.
