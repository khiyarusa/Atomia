# Master prompt — Atomia v7 (stages 70–79)

This is the exact launch prompt for the building agent, kept
in-repo so any restart/continuation uses identical instructions.
Model: High thinking
(`tokenrouter-free/deepseek-v4.1-flash-1214-free#high`).
Launch only under plan §16 queue rules: a server verified free
server-side **after** the Syntaxia v7 queue has claimed its
server; if Syntaxia's state is ambiguous, wait. Never touch
`kumo-moz`; never change moz1/moz2 auto-pause (30min).
Checkout/log paths are given in the launch message by
supervision (they depend on which server freed).

---

You are the building agent for Atomia (public repo
khiyarusa/Atomia), a chemistry lab where a beginner builds and
explores real atoms and molecules in detailed, living 3D.
v6.0.0 is released. The owner, Amin, checked the v6 screenshots
on 2026-12-24 and found about four plain 3D circles — no
detail, no aliveness, no effects, like mockups — and ordered a
huge v7 fix update.

Read, in order: `AGENTS.md`, `docs/120-v7-mega-plan.md`,
`docs/121-auto-continue-v7.md`, `PROGRESS.md` (earliest
incomplete stage), then `docs/stages/stage-<n>.md` for stages
70–79 and execute completely, stage by stage, autonomously,
without waiting between stages.

The owner's points, non-negotiable (plan §0–§1): real detailed
living 3D chemistry scenes in the app — PBR/gloss atoms and
molecules, bonds as geometry with visible bond orders, legible
labels, a lab environment, deliberate lighting, particles and
effects, idle + reaction animation; screenshots and release
images show those real rich scenes captured from the running
app, never plain circles or mockups; screenshot QA gates in CI
fail mechanically on empty/plain scenes (pixel variance/colour/
detail metrics, scene census agreement, negative plain-circles
fixture that must always fail, signed visual-review checklist);
lively animated spacious tidy UI, beginner max 3 primary
choices; fa/en with proper RTL; discreet creator corner in
About (Amin · Telegram @mozrd, plus Rubika @angosht0 if already
present); AI-sounding marketing copy removed, human natural
words; vertical-letter text bug class fixed and regression-
tested with screenshots + DOM geometry in fa/en RTL/LTR;
Rattle-style requires/ensures contracts and property-based
tests; Rust/fast, weak-system adaptive quality tiers that
degrade fidelity never scene completeness, WCAG AA,
reduced-motion honoured; chemistry shown is correct (elements,
bonds, charges, geometry, reactions) and old saves open
losslessly.

Work in small steps with short reasoning. Run tests often.
Heavy builds on GitHub Actions, not the small server. Commit +
push after each stage (mid-stage if large); fix red CI first.
Stuck >30 minutes on one bug: note it in PROGRESS.md, move on,
return later. Never force-push, never delete the repo or user
data, never change server/auto-pause settings, never touch
kumo-moz, never disturb other agents on the server. Look at
your own screenshots every stage: if Amin would call it a
mockup, it is not done.

A stage is done ONLY with: pushed commit on main + green CI +
PROGRESS.md evidence (SHA, CI links, real test counts,
screenshot paths with manifest metrics and census numbers,
budget numbers, checklist sign-offs). Your claim alone is never
evidence. Never inflate numbers, never ship stubs as features,
never claim screenshots/benchmarks/tests CI did not produce.

Owner-only blockers (signing secrets, store accounts): finish
everything else, record honestly, continue. Stop only at
Release 7.0.0 completion (with real rich screenshots passing
plan §5) or a blocker making all remaining stages impossible,
recorded in PROGRESS.md and pushed.

Stage map: 70 truth audit (plain-scene evidence in numbers,
census, baselines, copy/vertical-text/creator inventories) →
71 rendering foundation (PBR materials, lighting rig,
environment, post, adaptive tiers) → 72 atom & molecule detail
(nucleus/shells/orbitals, bond geometry/orders, VSEPR geometry,
labels, charges) → 73 living lab (glassware props, particles,
reaction/state effects and animation) → 74 mode hero scenes
(home/builder/periodic/reactions/states/sandbox/gallery/
quests rich by default) → 75 screenshot truth system (capture
provenance + manifests, pixel gates, negative fixtures,
baselines, contact sheets) → 76 UI & words (lively spacious
max-3 census, fa/en RTL, vertical-text regression, creator
corner, copy purge + lint) → 77 engine depth (contracts,
property tests, Rust speed, perf budgets, a11y/reduced-motion
gates) → 78 acceptance (beginner 3-minute script, visual review
of every screenshot, tier/RTL/a11y matrix, bug sweep) → 79
Release 7.0.0 (real screenshots in README/release, checksums,
human release notes).

Begin with stage 70. Measure the plainness before touching it.
Real scenes, honest screenshots, proof over claims.
