# Stage 53 — Particles & living reactions — bubbles, steam, precipitate, glow

Part of Atomia v5 fix update. Read `docs/100-v5-fix-plan.md` and
`docs/101-auto-continue-v5.md` first. Ground rules there are binding.

## Work

- Pooled GPU particle system (Points/instanced, zero per-frame allocation): bubbles rising, fizz, steam/smoke, precipitate settling, sparks/glow, splash droplets. One system, data-driven emitters.
- Reactions lab: each reaction's effects driven by its metadata (gas/heat/color/precipitate flags), rate tied to reaction rate; color-change wave through liquid; flask/beaker glass with refraction-ish sheen (cheap shader, tier-gated).
- States lab: temperature/pressure visibly change particle speed, spacing, color; phase change animation (melt/boil/freeze) with plain fa/en narration of what is happening.
- Sandbox physics: atoms collide/bond/break with the same glossy rendering; heat/gravity controls visibly act; deterministic seed option for tests.
- Every effect: tier scaling + frame budget + settings kill-switch; weak tier fewer particles, still alive and 3D.
- Gate: reaction + states screenshots pass anti-paper + frame-diff; perf harness within budget; CI green.

## Done means

Pushed commit on `main` + CI green on that commit + PROGRESS.md entry
with commit hash, CI run evidence, and screenshot evidence if visual.
Your own claim never counts.
