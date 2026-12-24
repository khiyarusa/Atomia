# Stage 73 — Living lab — particles, effects, reaction & state animation

Skills/tools: stage-runner, cute-ux-guardian, performance-optimizer, bug-hunter (stage-runner always; plan §13).
Read first: `AGENTS.md`, `docs/120-v7-mega-plan.md`,
`docs/121-auto-continue-v7.md`, `PROGRESS.md`, this file.

Context: Plan §3.4, §6. Aliveness with a cause: every effect driven by engine state, pooled and cheap, quiet when idle, still under reduced-motion.

## Tasks

- [ ] Particle systems (instanced/GPU, pooled, zero per-frame allocation): ambient dust, bubbles in liquid, vapour/steam, reaction sparkle/heat, electron flow, precipitate settling, gas escape; seeded determinism for captures.
- [ ] Reaction effects from engine outcomes: colour change, glow/heat, gas, precipitate, flame where appropriate; no reaction = no fireworks; timeline scrub/step for teaching, skippable, never blocks input >300ms.
- [ ] States scenes: solid lattice vibration, liquid sloshing surface, gas expansion; temperature control visibly changes speed/spacing; monotonicity property test (hotter => faster/wider).
- [ ] Bonding animations: atoms fly/snap, electron transfer/sharing shown, molecule assemble/disassemble in followable steps.
- [ ] Idle aliveness: slow rotation/bob/electron motion/dust; pauses when hidden; reduced-motion: still scene, manual stepping (plan §12).
- [ ] Effects budget per tier (plan §4.6 particle fractions); allocation counter test proves zero render-loop allocation; frame p95 recorded per effect-heavy scene.
- [ ] Captures: reaction mid-effect, states at 3 temperatures, bonding animation 2 frames 1s apart (animation-delta metric), fa/en light/dark; §5.4 checklist.

## Acceptance

- [ ] Effects read as chemistry, not confetti (checklist); animation-delta metric within plan §5.2 band.
- [ ] Reduced-motion captures complete and calm; idle CPU ~0 when hidden/paused.
- [ ] CI green; PROGRESS evidence.

## Evidence for PROGRESS

- Pushed commit SHA on `main` + green CI run links (real test counts).
- Screenshot paths + manifest metrics + census numbers for scenes touched.
- Measured numbers this stage promises (budgets/census/counts), honestly labelled if unmeasured.
- §5.4 visual checklist sign-off for captures this stage produces.

Truth rule (plan §14): done only with pushed commit + green CI +
PROGRESS evidence. Fix red CI first. Stuck >30min: note it, move on,
return later. Never force-push, never touch kumo-moz or server
auto-pause settings, never disturb other agents.
