# Stage 52 — Animated atoms & bonds — spring life, snap, break, glow

Part of Atomia v5 fix update. Read `docs/100-v5-fix-plan.md` and
`docs/101-auto-continue-v5.md` first. Ground rules there are binding.

## Work

- Idle life: subtle breathing/wobble per atom, amplitude/frequency scaled by temperature; phase-offset so molecules feel organic, not synchronized robots.
- Bonds as springs: stretch/compress while dragging, settle with damped oscillation; snap-in pop (scale+glow pulse), break-apart particle burst, formation ring/flash (tier-gated).
- Drag & drop building in 3D: raycast picking, hover highlight + element label, ghost preview of bond, invalid valence = gentle shake + plain fa/en hint (never red-flash punishment).
- Electron shells/orbits: optional tier-gated visual (animated points on rings) with fa/en toggle; off on weak tier by default, never required to understand.
- Valence/charge feedback in 3D: soft halo color + icon, not color-alone; legend in plain language.
- Gate: two-frame animation-diff screenshots pass; interaction tests (pick, drag, snap, break, invalid) green; CI green.

## Done means

Pushed commit on `main` + CI green on that commit + PROGRESS.md entry
with commit hash, CI run evidence, and screenshot evidence if visual.
Your own claim never counts.
