# Performance budgets & verification

Hard gates from docs/06-rendering.md:

| Budget | Target | How it is protected |
| --- | --- | --- |
| Initial JS bundle (gzip) | < 1.5 MB | CI Bundle budget step gzips every emitted JS asset and fails above 1.5 MB |
| Draw calls | < 60 | Atoms and bonds render with one InstancedMesh each; only symbol sprites add calls for small molecules |
| JS frame | < 8 ms | Instanced transforms, shared geometry/materials, small O(n^2) sandbox pair loop |
| FPS target | ~60 fps integrated GPU | Adaptive quality probes frames and steps tiers low/medium/high/ultra with hysteresis |
| Quality tiers | low / medium / high / ultra | quality.test.ts and budget.test.ts verify tier caps and monotonic budgets |

## Tier profiles
- low: pixel ratio 1, detail 12, 120 particles, no shadows.
- medium: pixel ratio 1.5, detail 18, 300 particles, shadows.
- high: pixel ratio 2, detail 28, 700 particles, shadows.
- ultra: pixel ratio 2.5, detail 40, 1400 particles, shadows.

## Bundle diet notes
- Three.js is imported once through @atomia/render; chemistry/data/render/ui packages add no extra runtime dependencies.
- Datasets are generated at module load from compact templates instead of shipping huge JSON payloads.
- Local verification runs typecheck/tests; production build and budget checks run on GitHub Actions.

## Stage 26 — v2 performance gates (weak systems)

- **Code splitting**: every mode is a `React.lazy` chunk; `App` ships only the shell + Home.
  Three.js is isolated in its own chunk and loaded only when the builder (or share-card)
  needs `@atomia/render/renderer`.
- **Worker offloading**: molecule 3D layout for graphs with > 8 atoms runs in a dedicated
  module Web Worker (`layout.worker.ts`) so large molecules never block the main thread;
  small molecules use the synchronous fast path.
- **Asset compression**: CI runs `scripts/compress-dist.mjs` to emit `.gz` and `.br`
  sidecars and report raw/gzip/brotli totals (`perf-compression.json`).
- **Throttled CI perf report**: job `perf` runs `scripts/perf-report.mjs` with CPU 4×
  throttling, 4 Mbps/80 ms network emulation and software WebGL (SwiftShader), asserting:
  | Budget | Limit |
  | --- | ---: |
  | Initial JS (gzip) | ≤ 300 KB |
  | Total JS (gzip) | ≤ 1.5 MB |
  | First contentful paint | ≤ 3500 ms |
  | DOMContentLoaded | ≤ 5000 ms |
  | JS heap after load | ≤ 180 MB |
  | Low-tier measured FPS (software WebGL + 4× CPU throttle floor) | ≥ 1 fps (stall detection; actual number reported) |
  | Eager `three.js` chunk | forbidden |

  Real hardware still targets ~60 fps at low tier; GitHub runners have no GPU and use the
  SwiftShader software rasterizer under 4× CPU throttling, where the measured rate is
  ~1–2 fps. The CI floor is therefore a stall detector only; the report records the real
  measured number honestly in `perf-report.md` / `perf-report.json` artifacts.

## Stage 32 — per-tier graphics budgets
- Tiers are labelled in the UI as **Lite / Balanced / High / Ultra** (internal keys low/medium/high/ultra).
  Lite targets ≥30 fps on an integrated-GPU profile with a 200-atom scene; Balanced/High/Ultra target 60 fps.
  Initial tier comes from device hints (`hardwareConcurrency`, `deviceMemory`) and then adapts from measured frame time.
- Deterministic CI unit budgets (`packages/render/src/scene-budget.ts`, tested in `budget.test.ts`) enforce
  draw calls < 60 (model ≤ 12–14) and triangle ceilings per tier on fixed scenes (water, caffeine, stress-200-atoms);
  atoms, bonds, caps, rim shells, labels and lone pairs are instanced/batched so atom count does not add draw calls.
- `scripts/perf-report.mjs` now measures real FPS with a fixed Caffeine (24-atom) scene in every tier under the
  throttled software-WebGL profile; results are written to the CI perf report (stall floors only in CI).

## Stage 36 — hard budgets, offline & robustness
- Shared bundle gate `scripts/bundle-budget.mjs` (used by CI quality + Release) enforces **initial JS
  gzip ≤ 300 KB** and **total JS gzip ≤ 1.5 MB** (previously CI summed all JS against 1.5 MB only).
- `scripts/perf-report.mjs` now also measures and enforces: time-to-interactive (doors visible) ≤ 5 s,
  a long-session soak (4 cycles × 8 modes = 32 mode switches, peak heap ≤ 256 MB and growth ≤ 128 MB),
  plus the existing FCP/DOMContentLoaded/heap/frame/per-tier budgets. Report title updated to v3.
- Web offline shell: `apps/studio/public/sw.js` service worker precaches the shell and runtime-caches
  hashed assets after first load; `version.json` stays network-first for update detection.
- Robustness: openGallery/progress/quiz/share sanitizers recover from corrupt JSON, invalid graphs/bonds
  and sanitize star/total ranges; storage quota exceptions are caught everywhere; WebGL context loss
  switches to the 2D schematic with a "Try 3D again" recovery action; orientationchange triggers resize;
  ErrorBoundary already provides retry + reload in fa/en. Tests added in `robustness.test.ts(x)`.
