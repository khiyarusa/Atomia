# Atomia v7 contracts (plan §10.1)

Requires/ensures contracts live next to the code and in automated tests. A contract is
listed here only if a test fails when its ensures clause breaks.

| Module | Requires | Ensures | Enforced / tested by |
| --- | --- | --- | --- |
| Scene builder (`packages/render/src/renderer.ts`, `apps/studio/src/sceneCensus.ts`) | Valid manifest (`docs/scene-manifests.v7.json`), known element ids | Live census reported; transforms finite; labels for atoms; manifest/census agreement or explicit waiver | `v7-scenes.test.ts`, `scripts/v7-gates.mjs` census gate, `v7-foundation.test.ts` |
| Bond solver / layout (`packages/render/src/layout.ts`, `packages/chem`) | Atoms with valence data | Bond orders legal (1–3); geometry angles within tolerance of VSEPR data (H₂O 104.5°, CH₄ 109.47°, CO₂ 180°, NH₃ ~107°, planar benzene); finite positions; spring relaxation bounded to ≤60 atoms | `geometry.test.ts`, `v7-molecule.test.ts`, `layout` property tests in `v7-contracts.test.ts` |
| Reaction engine (`packages/chem/src/reaction.ts`, `packages/data`) | Balanced or rejectable inputs | Atom/charge conservation or explicit rejection; reaction effects derive from engine metadata (no reaction ⇒ no particle/fireworks) | data tests, `reactionEffects.test.ts`, `v7-living.test.ts` |
| Tier manager (`packages/render/src/quality.ts`) | Frame samples | Step changes at most one tier, dwell ≥10 s, manual override wins, Low tier retains completeness knobs | `quality.test.ts`, `v7-foundation.test.ts`, `v7-contracts.test.ts` |
| Screenshot capture/metrics (`scripts/screenshots.mjs`, `scripts/v7-audit-metrics.mjs`, `scripts/v7-gates.mjs`) | Deterministic scene state (seed/camera/tier/theme/lang) | Sidecar manifest + metrics written; pixel floors, animation delta, pHash diversity, census and negative fixtures evaluated; no silent pass | `v7-gates.test.ts`, CI `Screenshot truth gates` step |
| Save/load (`apps/studio/src/share.ts`, `builderAutosave.ts`, `experimentFile.ts`) | Any v1–v6 save fixture | Lossless round-trip or explicit migration report; corrupted save rejected gracefully without crash | `v7-contracts.test.ts` (11 fixtures), `experimentAnalysis.test.ts`, `hostile-v4.test.tsx` |
| Label layout (`packages/render/src/label-layout.ts`) | Camera + projected label boxes | No overlap at default camera; min width respected; inside bounds | `v7-molecule.test.ts` (12 stacked labels 0 collisions) |
| Particle system (`packages/render/src/lab-renderer.ts`, `living-v7.ts`) | Capacity, seed | Pooled fixed buffers; bounded counts; deterministic under `__ATOMIA_DETERMINISTIC__`; zero per-frame typed-array allocation in `update()` | `v7-living.test.ts`, `v7-hostile` tests, `visual-proof.mjs` motion pairs |
| Text primitives (`apps/studio/src/styles*.css`, `packages/ui/src/i18n.ts`) | Any fa/en string incl. ZWNJ/digits/formulas | No `break-all` on prose; chemical formulas LTR-isolated; catalogue fa/en parity; no single-letter columns across 84 DOM geometry combos | `v7-ui.test.tsx`, `i18n.test.ts`, `i18n-v6.test.ts`, `scripts/v7-vertical-text.mjs` |
| Scene gate config (`scripts/v7-gates.config.json`) | Plan §5.2 floors | Config floors may be raised but never lowered below `V7_METRIC_FLOORS`; negative fixtures fail at every tier floor | `v7-gates.test.ts`, `v7-gates.mjs` |

## Property-test seeds

Seeded generators in `apps/studio/src/v7-contracts.test.ts` record fixed seeds (e.g. 20261224,
1337) so counterexamples are reproducible. Counterexamples found become ordinary regression
tests; seeds are not relied on to hide flakiness.
