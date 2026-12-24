# Stage 71 — Rendering foundation — PBR, light, place, tiers

Skills/tools: stage-runner, architecture-guardian, performance-optimizer, cute-ux-guardian (stage-runner always; plan §13).
Read first: `AGENTS.md`, `docs/120-v7-mega-plan.md`,
`docs/121-auto-continue-v7.md`, `PROGRESS.md`, this file.

Context: Plan §3.5, §4.1-4.6. Build the stage the chemistry stands on: materials that look physical, a lighting rig, a lab environment, post-processing, and adaptive tiers that never degrade to plain.

## Tasks

- [ ] Material library from data: element materials (CPK-inspired colour, roughness/metalness/clearcoat per element class), bond, glass, bench, backdrop, particle sprite; documented in docs/rendering-v7.md with colour table + deviations.
- [ ] Procedural surface detail (noise roughness/bump) + fresnel rim so close atoms are not billiard balls; fallback material per custom shader for weak tiers.
- [ ] Lighting rig per theme: key+soft shadow, rim, ambient/hemisphere, environment map for reflections, ACES-style tone mapping, sRGB output; exposure tuned so §5.2 histogram floors pass in light and dark.
- [ ] Environment set: bench with subtle reflection, backdrop with depth, glassware props (flask/beaker/tubes, transparent material), soft shadow catcher; instanced/shared geometry; props framed as set dressing, out of beginner choices.
- [ ] Post-processing tier-gated: bloom (high threshold), vignette, DOF for hero framing, AA; weak tiers post-off but still rich (plan §4.3).
- [ ] Adaptive tiers Ultra/High/Medium/Low/Auto per plan §4.6 table: pixel-ratio caps, sphere LOD, shadow sizes, particle fractions, prop density; Auto sampler with p95, hysteresis, 10s dwell, manual override persisted, tier named in settings plain words.
- [ ] Instancing for atoms/bonds/particles/props; draw-call budget check script; geometry cache + disposal leak test (mount/unmount x50, memory stable).
- [ ] Camera: orbit/zoom/pan inertia, distance limits, no atom clipping, deterministic screenshot presets per scene (position/target/fov/seed) stored as data.
- [ ] Capture home/builder scenes at all 4 tiers fa/en light/dark; run §5.2 metrics (report), §5.4 checklist for these captures in PROGRESS.
- [ ] Unit/property tests: tier step never jumps >1, dwell honoured, manual override wins, LOD monotonic in distance, transforms finite.

## Acceptance

- [ ] All-tier captures pass census minimums (plan §4.6 completeness) and §5.4 checklist; Low tier is visibly the same lab, softer — not plain.
- [ ] Draw calls within plan §11 budget on hero scenes; frame p95 measured and recorded.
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
