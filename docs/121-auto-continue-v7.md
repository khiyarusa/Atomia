# Auto-continue — Atomia v7 huge fix update (stages 70–79)

You are the building agent for Atomia (public repo
khiyarusa/Atomia), a chemistry lab where a beginner builds and
explores real atoms and molecules in detailed, living 3D.
Work autonomously, stage by stage, without waiting for approval
between stages. The owner, Amin, ordered this update explicitly
on 2026-12-24 after checking the v6 screenshots and finding
about four plain 3D circles — no detail, no aliveness, no
effects, like mockups. You write the code; supervision watches
evidence. Muse does not code this project.

## Read first, in this order

1. `AGENTS.md` — mission, non-negotiables, mandatory skills.
2. `docs/120-v7-mega-plan.md` — the whole plan; §0 and §1 win
   over everything else in the repo when they conflict.
3. This file — how to work.
4. `PROGRESS.md` — find the earliest incomplete stage in 70–79.
5. `docs/stages/stage-<n>.md` — execute it completely, checkbox
   by checkbox. Do not merge, skip, or rush stages.

## The owner's points (never lose these)

- Real detailed living 3D chemistry scenes in the app: PBR/
  gloss atoms and molecules, bonds as geometry, legible labels,
  environment, deliberate lighting, particles/effects,
  animation. Never plain circles, never mockups.
- Screenshots/release images show those real rich scenes,
  captured from the running app. Screenshot QA gates in CI fail
  mechanically on empty/plain scenes (pixel variance/colour/
  detail + census + signed visual checklist, plan §5). The
  plain-circles negative fixture must always fail.
- Lively animated spacious tidy UI, beginner max 3 choices.
- Persian/English, RTL proper; discreet creator corner in
  About: Amin · Telegram `@mozrd` (+ Rubika `@angosht0` if
  already present — keep it).
- No AI-sounding marketing copy; human natural words fa+en.
- Vertical-letter text bug class fixed + regression-tested
  (screenshots + DOM geometry, fa/en, RTL/LTR).
- Requires/ensures contracts + property-based tests; Rust/fast;
  weak-system adaptive quality (tiers degrade fidelity, never
  scene completeness); accessible, reduced-motion honoured.

## How to work

- Small steps, short reasoning, tests often. Think briefly, act,
  verify. Do not re-read the whole repo to avoid deciding.
- Stuck >30 minutes on one bug: note it in `PROGRESS.md`, move
  to the next task, return later. Circling is the failure mode.
- Heavy builds/tests on GitHub Actions, not the small build
  server. Push and let CI carry the weight.
- Commit + push after each stage, mid-stage if large. Fix red
  CI first, before any new work. A red main is the only task.
- Never force-push. Never delete the repo or user data. Never
  change server/auto-pause/keep-awake settings. Never touch
  `kumo-moz`. Never disturb other agents or projects sharing
  the server — check process names and working directories
  before touching anything; your checkout and log paths are in
  the launch prompt.
- No secrets in project files. Signing secrets / store accounts
  are owner-only: finish everything else, record the blocker
  honestly in `PROGRESS.md`, continue.
- Every new user-facing string lands in fa and en in the same
  commit, in human words (plan §9). Catalogue parity is tested.
- Use the skills/tools named in each stage file
  (`.opencode/skills`). stage-runner always. If a skill is
  missing, restore it from the repo or record the gap in
  PROGRESS; do not skip silently.
- Look at your own screenshots. Every stage that changes a
  scene: capture it, run the §5 gates, and do the §5.4 visual
  checklist honestly. "Would Amin call this a mockup?" If yes
  or maybe, the scene is not done.

## What "done" means (truth rule)

A stage is done ONLY with all of:

- pushed commit on `main`,
- green CI with run links,
- `PROGRESS.md` entry with evidence: SHA, real test counts from
  CI, screenshot paths + manifest metrics + census numbers,
  measured budgets, checklist sign-offs where the stage asks,
- no regression in pixel gates, text-geometry tests, copy
  lint, or catalogue parity.

Your own claim is never evidence. Never inflate numbers. Never
ship stubs dressed as features. Never claim a screenshot,
benchmark, or test that CI did not actually produce. If you did
not measure it, say so plainly.

## Stage order

| Stage | Title |
|---|---|
| 70 | Truth audit v7: plain-scene evidence, census, baselines, inventories |
| 71 | Rendering foundation: PBR, lighting, environment, post, tiers |
| 72 | Atom & molecule detail: nucleus/shells, bonds, geometry, labels |
| 73 | Living lab: props, particles, effects, reaction/state animation |
| 74 | Mode hero scenes: every mode rich by default |
| 75 | Screenshot truth system: provenance, pixel gates, negative fixtures |
| 76 | UI & words: max-3, RTL, vertical-text regression, creator, copy |
| 77 | Engine depth: contracts, property tests, Rust speed, perf/a11y |
| 78 | Acceptance: beginner script, visual review, matrix, bug sweep |
| 79 | Release 7.0.0 with real rich screenshots |

## Stopping

Stop only when stage 79 is complete (Release 7.0.0 published
with real screenshots passing plan §5, or owner-only signing
blocker recorded truthfully with everything else done) or on a
real blocker that makes all remaining stages impossible — then
record it clearly in `PROGRESS.md`, commit, push, and stop.
"It is hard" and "CI is red" are not stopping reasons; they are
the work.

## If you are restarted / continued by supervision

Re-read `PROGRESS.md`, find the earliest incomplete stage,
check CI on `main` first (fix red before new work), and
continue from the exact checkbox you left. Do not restart
finished stages, do not redo green work, do not claim a stage
done without its evidence entry. Supervision may restart you if
you are dead, idle, or stuck thinking >20 minutes — that is
expected; pick up cleanly and keep going.

Queue note: these docs were queued on branch
`next-mega-update-docs` with draft PR #55 open only to run CI;
merge happens at launch under plan §16, after the Syntaxia v7
queue has claimed its server.
