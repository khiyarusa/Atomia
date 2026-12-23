# Stage 55 — All 8 modes in true 3D — nothing left flat

Part of Atomia v5 fix update. Read `docs/100-v5-fix-plan.md` and
`docs/101-auto-continue-v5.md` first. Ground rules there are binding.

## Work

- Builder, reactions, periodic table (select element -> glossy 3D atom preview + facts), missions (3D target molecule ghost to match), quiz (3D molecule questions), gallery (3D turntable cards, PNG share from real render), sandbox physics, states T/P: each uses the shared 3D scene, each animated appropriately.
- No mode may keep a flat diagram as its main visual. Any genuinely-2D aid (e.g. Lewis dots) is secondary, labeled, beside the 3D view.
- Cross-mode consistency: same atom colors/radii/bonds/lighting everywhere; save/load/share round-trip keeps 3D state (camera optional).
- Content honesty: counts real via script; any new chemistry hand-authored and correct; no filler.
- Gate: one CI screenshot per mode (8 shots) all pass anti-paper test, committed as evidence; mode tests green; CI green.

## Done means

Pushed commit on `main` + CI green on that commit + PROGRESS.md entry
with commit hash, CI run evidence, and screenshot evidence if visual.
Your own claim never counts.
