# Stage 60 — Truth audit of v5 + declutter inventory + frozen baselines

Goal: Know exactly what v5 really is before touching it; freeze measurable baselines so v6 improvement is provable, not vibes.

Read first: docs/110-v6-mega-plan.md (whole), docs/111-auto-continue-v6.md, PROGRESS.md, previous stage file.

## Non-negotiable rules
- Building agent does ALL programming. Muse only writes docs/supervises. Never ask Muse to code.
- Thinking level: High. Model: tokenrouter-free/deepseek-v4.1-flash-1214-free#high.
- Heavy builds/tests/screenshots/installers run on GitHub Actions, never heavy local builds on moz1 (weak box, shared with Pythonia agent).
- NEVER touch ~/kumo-moz. NEVER change autoPauseMin (stays 30). Do not disturb the Pythonia agent/processes on moz1.
- A stage is DONE only with: pushed commit on main + green CI for that commit + PROGRESS.md evidence line (stage, commit SHA, CI run link/id, test count, screenshot/perf artifact names). Agent claims alone count for nothing.
- One stage = at least one focused commit. Do not batch stages. Do not skip ahead. Do not start stage N+1 while stage N CI is red.
- If CI is red: fix forward on main with small commits, read the actual failing log, never disable/skip/weaken a test to go green, never lower a perf/screenshot threshold without documenting measured evidence in PROGRESS.md.
- Honest chemistry only: valence/bond rules + hand-authored known compounds/reactions database. NO quantum claims, NO invented compounds presented as real, NO auto-generated filler counts. Unknown = say unknown in plain language.
- No inflated numbers: every count in UI/README/PROGRESS (compounds, reactions, missions, quizzes, elements) must be computed from real data or hand-verified, with a test asserting it.
- Spacious and uncluttered beats feature-dense: if a screen needs explaining, simplify the screen. Max 3 primary choices on home; advanced controls hidden until needed (progressive disclosure), never deleted power.
- Lively animated UI everywhere it helps understanding or delight: purposeful motion, 150-400ms UI transitions, spring physics for atoms/bonds, animated state changes. Motion must respect prefers-reduced-motion and a weak-system tier that reduces particles/effects, never core clarity.
- Colorful true 3D lab: glossy instanced WebGL atoms/bonds/glassware, soft shadows, depth, lighting. No crude flat canvas circles as the main lab. Adaptive quality tiers for weak systems are mandatory, not optional.
- Persian (fa, full RTL) + English (en, LTR) complete parity: every string through i18n, no hard-coded UI text, numbers/dates localized, chemistry symbols/formulas stay LTR-isolated inside RTL text.
- Accessibility is a gate, not polish: full keyboard path, visible focus, screen-reader narration of lab state, contrast AA, color never the only signal (shape/label/pattern too).
- Creator corner must remain: Amin, Telegram @mozrd, Rubika @angosht0.
- Do not break saved data: migrate/version any persisted state, test loading v5 saves, never silently wipe user creations/gallery.
- Security/privacy: no new network calls, no telemetry, no secrets in repo, no eval of user content, sanitize imported/shared files.

## Tasks (do all, in order, small commits)
1. Re-read docs/110-v6-mega-plan.md, PROGRESS.md, CHANGELOG.md, audit-v5/bug-sweep-v5/perf-v5 docs; list every v5 claim and verify each against code/tests/CI artifacts, marking verified / exaggerated / broken / missing in docs/audit-v6.md.
2. Run the full test suite + typecheck on CI; record exact test count, coverage of chemistry/render/UI packages, and any flaky/skipped tests with reasons.
3. Capture baseline screenshots (CI, deterministic seed) of home + all 8 modes at 1280x800 and 800x600, fa+en, light+dark if present; store as v6-before baselines with a manifest.
4. Measure baseline perf on CI weak-tier profile: FPS, frame p50/p95, draw calls, JS heap, bundle size, time-to-first-interactive; record in docs/perf-v6.md table.
5. Declutter inventory: screenshot-annotate every screen listing every visible control; classify keep / hide-until-needed / merge / remove with beginner rationale; count controls per screen (target numbers in plan).
6. Chemistry honesty audit: sample compounds/reactions/missions; verify hand-authored vs generated; list any invented/quantum-claim text to fix in stage 65.
7. Animation audit: list every animated element today, its duration/easing/reduced-motion behavior; list dead/static areas that must come alive in stages 61-64.
8. Accessibility audit: keyboard-only walk of home+builder, focus visibility, contrast sampling, screen-reader labels inventory; record gaps.
9. i18n audit: find hard-coded strings, missing fa/en keys, RTL breakage points; generate key-parity report.
10. Write docs/audit-v6.md + docs/declutter-v6.md; NO feature code changes this stage except test/baseline harness needed for measurement.
11. Define v6 success metrics table (controls/screen, time-to-first-molecule, FPS weak tier, bundle, test count) with v5 baseline values filled in.

## Animation & liveliness checklist for this stage
- Entrance: staggered fade/slide/spring for new/changed screens; no pop-in.
- Interaction: hover/press/focus animated on every touched control; drag/snap springs where applicable.
- State change: values/formulas/gauges tween, never teleport (except reduced-motion).
- Success: celebration micro-animation; Error/invalid: gentle shake + plain reason; Loading: skeleton shimmer.
- Idle life: subtle float/breathe/ambient only where cheap; pause when hidden/reduced-motion/weak tier.
- All motion via design tokens (stage 61); no ad-hoc durations/easings.

## Spacious / uncluttered checklist
- One primary action per screen; secondary actions visually quieter; advanced behind disclosure.
- Control count per touched screen recorded vs stage-60 budget; justify any increase in declutter-v6.md.
- Generous gaps/padding per tokens; min 44px targets; max content width respected; mobile 390px checked.
- Plain fa/en labels; jargon explained; icons always paired with text for primary actions.

## Chemistry honesty checklist
- No invented compounds/reactions/properties; unknown = plain unknown message fa/en.
- New data hand-authored with source note + schema validation + balancing/valence tests.
- Counts computed/asserted; no inflated numbers in UI/README/PROGRESS.
- Safety notes where hazardous; no harmful instructions.

## Performance checklist
- Weak-tier path tested; particle/draw-call caps respected; instancing/pooling used; zero per-frame alloc in hot loops.
- Lazy-load new heavy code/data; bundle delta recorded; dispose GPU resources on unmount/mode switch.
- Heavy builds/screenshots/perf on GitHub Actions only; moz1 stays light; Pythonia agent undisturbed.

## fa/en + accessibility checklist
- All new strings in i18n fa+en; RTL mirror checked; formulas bidi-isolated; digits localized.
- Keyboard-only path works; focus visible; screen-reader labels/narration updated; contrast AA; color not sole signal.
- Reduced-motion variant for every new animation; 200% zoom + touch targets checked.

## Tests & proof required
1. Unit/integration tests for new logic (list them in PROGRESS with count).
2. Data validation green; typecheck/lint green.
3. CI screenshots of touched screens fa/en light/dark (weak+high where 3D) uploaded as artifacts; diffs reviewed.
4. Perf check for touched modes vs budgets; numbers in PROGRESS.
5. Manual smoke note: exact steps clicked/keys pressed and observed result (honest, no invented tester).

## Acceptance
- Stage goal met: Know exactly what v5 really is before touching it; freeze measurable baselines so v6 improvement is provable, not vibes.
- All tasks above done or explicitly deferred with reason + follow-up stage (no silent skips, no stubs as features).
- Pushed commit(s) on main + CI green for final SHA + PROGRESS.md evidence (stage, SHA, CI link/id, test count, artifacts).
- No regression: previous modes still work; v5 saves/gallery still load.

## Commit message
`feat(stage60): <short honest summary>` (fix/perf/test/docs prefixes as appropriate). PROGRESS update in same or immediately following commit.

## If stuck
Think briefly, take the smallest next step, read the actual error/CI log, fix forward. Do not circle one bug for hours: note it, work another task in this stage, return. Stop only for: real blocker, irreversible choice, needed secret/account, direction change, or completion — and write the blocker plainly in PROGRESS.
## Detailed execution notes — stage 60

For EVERY task in this stage, record in PROGRESS: what changed (files), test names/count, screenshot artifact names, perf numbers if touched, fa/en + a11y check result. No evidence = not done.

### Edge cases to explicitly handle/test in this stage

- [ ] empty molecule / empty gallery / no search results — handle gracefully or document why N/A for this stage with reasoning.
- [ ] single atom, noble gas bond attempt — handle gracefully or document why N/A for this stage with reasoning.
- [ ] over-valence, under-valence, charged species — handle gracefully or document why N/A for this stage with reasoning.
- [ ] duplicate atoms, duplicate bonds, self-bond attempt — handle gracefully or document why N/A for this stage with reasoning.
- [ ] delete atom with many bonds, undo after delete — handle gracefully or document why N/A for this stage with reasoning.
- [ ] rapid undo/redo, redo after new edit — handle gracefully or document why N/A for this stage with reasoning.
- [ ] drag cancel (Esc, drop outside, pointer capture loss) — handle gracefully or document why N/A for this stage with reasoning.
- [ ] touch: pinch vs drag vs scroll conflicts — handle gracefully or document why N/A for this stage with reasoning.
- [ ] window resize during drag/animation — handle gracefully or document why N/A for this stage with reasoning.
- [ ] tab hidden during reaction/particles — handle gracefully or document why N/A for this stage with reasoning.
- [ ] WebGL unavailable / context lost mid-session — handle gracefully or document why N/A for this stage with reasoning.
- [ ] weak GPU tier auto-drop and recovery hysteresis — handle gracefully or document why N/A for this stage with reasoning.
- [ ] fa RTL with formula, numbers, mixed en names — handle gracefully or document why N/A for this stage with reasoning.
- [ ] very long fa/en strings, 200% zoom, small height — handle gracefully or document why N/A for this stage with reasoning.
- [ ] keyboard-only full journey, focus trap in dialogs — handle gracefully or document why N/A for this stage with reasoning.
- [ ] screen reader rapid state changes (live region throttling) — handle gracefully or document why N/A for this stage with reasoning.
- [ ] corrupt/old save, storage quota full, import invalid JSON — handle gracefully or document why N/A for this stage with reasoning.
- [ ] huge molecule cap, particle cap, mission impossible-state prevention — handle gracefully or document why N/A for this stage with reasoning.
- [ ] offline, slow load, chunk load failure with retry — handle gracefully or document why N/A for this stage with reasoning.
- [ ] theme/language switch mid-animation/mid-drag — handle gracefully or document why N/A for this stage with reasoning.

### Beginner-simplicity review (answer in PROGRESS)

- What is the ONE primary action on each touched screen?
- What did you hide/merge/remove to keep it spacious? Control count before/after?
- Which animations did you add/fix, with tokens + reduced-motion + weak-tier behavior?
- What plain fa/en words replaced jargon?
- Could a zero-knowledge beginner succeed unaided? Exact steps you tested.

### Honesty review (answer in PROGRESS)

- Every new number/name/count traced to data? List sources.
- Anything unknown/approximate labeled as such in UI fa/en?
- Any stub/TODO presented as feature? (Must be none.)
- Safety notes added where needed?
