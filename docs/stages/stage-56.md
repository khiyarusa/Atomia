# Stage 56 — Weak-system optimization + Rust/WASM where measured

Part of Atomia v5 fix update. Read `docs/100-v5-fix-plan.md` and
`docs/101-auto-continue-v5.md` first. Ground rules there are binding.

## Work

- Adaptive quality: auto-detect (GPU/frame-time based) weak/mid/high; DPR caps 1.0/1.5/2.0; shadow/particle/electron-shell scaling; user override in settings, remembered. Lowest tier still glossy shaded 3D.
- Instancing everywhere (atoms, bonds, particles), LOD sphere segments by tier/distance, frustum culling, pooled objects, zero per-frame allocation in render loop.
- Benchmark hot loops (sandbox physics step, layout/force, bond solve) in TS; where a loop misses budget, implement Rust (Tauri command) or Rust->WASM version behind the same interface, commit before/after numbers in docs/perf-v5.md. No measured win = keep TS and document why. Never block first paint on WASM.
- Bundle: Three.js lazy chunk, initial JS gzip <1.5MB enforced in CI; startup/frame/memory budgets (plan section 3) enforced in CI perf harness incl. 5-min soak leak check.
- Gate: perf budgets green on weak profile; perf-v5.md with real numbers; screenshots still pass anti-paper on weak tier; CI green.

## Done means

Pushed commit on `main` + CI green on that commit + PROGRESS.md entry
with commit hash, CI run evidence, and screenshot evidence if visual.
Your own claim never counts.
