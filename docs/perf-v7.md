# Atomia v7 performance (plan §11)

Weak-system profile: CPU 4× throttle, 4 Mbps network, 2 GB memory class hints, SwiftShader
software WebGL (no GPU) on GitHub Actions `ubuntu-latest` 2-core runners. Hardware p95 cannot
be measured on SwiftShader; software stall ceilings are enforced and reported honestly.

## Measured numbers (CI perf job, run 51651821047, commit d72419c build)

| Metric | Stage 70 v6 baseline | v7 measured | Budget / verdict |
| --- | ---: | ---: | --- |
| Initial JS (gzip) | 168,473 B | 169,669 B | ≤307,200 B ✅ (+0.7%) |
| Total JS (gzip) | 379,457 B | 390,739 B | ≤1,572,864 B ✅ (+3.0%) |
| Time to interactive | 1,849 ms | 1,876 ms | ≤2,500 ms ✅; −10% target not met (+1.5%, recorded honestly) |
| First contentful paint | 2,044 ms | 2,116 ms | ≤3,500 ms ✅ |
| DOMContentLoaded | 1,537 ms | 1,544 ms | ≤5,000 ms ✅ |
| Heap after load | 10.6 MB | 11.2 MB | ≤180 MB ✅ |
| 5-min soak peak growth | 0 B | 0 B | ≤30 MB ✅ (48 switches, 327 s) |
| Weak-tier p95 (software GL, 4× CPU) | 100 ms | 99.9 ms | ≤300 ms ceiling ✅ (hardware target ≤33 ms reported) |
| Molecule scene draw calls / triangles | 25 / 6,016 | 9 / 3,272 (Caffeine Lite, cushion browser) | ≤60 calls ✅ |
| Mode switch | 20 ms | 20 ms median (max 38 ms) | ≤300 ms ✅ |
| Tier particle caps | 500 / 2000 / 6000 | unchanged; fraction 0.15/0.4/0.7/1.0 | plan §4.6 ✅ |
| Render-loop allocations | zero per-frame | zero per-frame (pooled `ParticlePool` buffers; `v7-living.test.ts` source assertion) | ✅ |
| Idle CPU (60 s, no input, open scene) | unmeasured | unmeasured locally; visibility pause + idle frame throttle retained | honest gap |

## Fixed-scene frame budget per tier (Caffeine 24 atoms, software WebGL)

| Tier | FPS (SW) | Avg | p95 | Draw calls |
| --- | ---: | ---: | ---: | ---: |
| low | 13 | 76.9 ms | 166.6 ms | 12 |
| medium | 11 | 90.9 ms | 266.7 ms | 1 |
| high | 4 | 250.0 ms | 454.4 ms | 1 |
| ultra | 4 | 250.0 ms | 849.9 ms | 1 |

The medium+ draw call counts drop to 1 in the probe because the post-processing composer
renders through an offscreen target; the scene budget itself is unchanged. SwiftShader
bloom/DOF at high/ultra is slow without a GPU; Low remains the honest weak-system tier.

## Rust / WASM decision (plan §4.7)

The existing Rust crate is the Tauri shell only; chemistry engine, layout and sandbox
stepping are TypeScript. Stage 56 measured TS hot loops at 4.0 ms per 300-particle sandbox
step and 1.4 ms per 200-atom layout (budgets 8 ms each; latest CI bench `hotloop.bench.test.ts`
passes). There is no measured win that justifies a Rust/WASM rewrite of the engine or metrics
tooling now. Screenshot metric computation and census validation run in Node (`scripts/v7-audit-metrics.mjs`,
`scripts/v7-gates.mjs`) within CI capture budgets (~40–60 s for 62 captures). Decision
recorded; revisit if hot-loop budgets regress.

## Known weak-system guardrails

- Tier table (plan §4.6) enforced in `quality.ts` and tested; Auto sampler uses rolling
  window/p95, one-step changes, 10 s dwell, manual override wins.
- Low tier keeps PBR atoms, rim, contact shadow, labels, bench+backdrop, ambient dust and
  pooled effects — fidelity lowers, scene completeness never does.
- Draw-call budget: `scripts/v7-drawcall-budget.mjs` passes on committed stage 70 spike
  (max 59 Balanced reactions ≤120 High / 60 Low).
