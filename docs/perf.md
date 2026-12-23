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
