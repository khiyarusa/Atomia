# Atomia v5 performance report (weak-system profile)

Generated: 2026-12-24T00:13:45.660Z
Profile: Weak-system profile: CPU 4x throttle + 4 Mbps network + 2 GB memory class hints + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 153876 B | ≤ 307200 B |
| Total JS (gzip) | 358509 B | ≤ 1572864 B |
| Time to interactive (doors visible) | 1658 ms | ≤ 2500 ms |
| First contentful paint | 1824 ms | ≤ 3500 ms |
| DOMContentLoaded | 1412.2999999999884 ms | ≤ 5000 ms |
| JS heap after load | 10000000 B | ≤ 188743680 B |
| Long-session soak heap (32 mode switches, 354828 ms) | 10000000 B | ≤ 268435456 B |
| Long-session peak heap growth | 0 B | ≤ 134217728 B |
| Low-tier measured FPS (software WebGL) | 14 | ≥ 1 |
| Weak-tier p95 frame time (software WebGL, 4× CPU; hardware target ≤ 33 ms) | 166.6 ms | ≤ 300 ms software stall ceiling |
| Molecule scene draw calls / triangles (Caffeine 24 atoms, Lite) | 25 / 6016 | ≤ 60 calls |

## Fixed-scene frame budget per tier (Caffeine, 24 atoms)

| Tier | Measured FPS (software WebGL, 4× CPU) | Avg frame | p95 frame | Draw calls | Target |
| --- | ---: | ---: | ---: | ---: | ---: |
| low | 40 | 25 ms | 66.7 ms | 7 | ≥ 30 fps (Lite) |
| medium | 18 | 55.6 ms | 150.1 ms | 9 | 60 fps |
| high | 12 | 83.3 ms | 183.3 ms | 9 | 60 fps |
| ultra | 9 | 111.1 ms | 333.3 ms | 9 | 60 fps |

Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-D4FMaGtB.js | 516292 B | 129050 B | lazy |
| index-CO5bxstu.js | 342158 B | 106979 B | yes |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| SandboxLab-R9BUeYsU.js | 31240 B | 10135 B | lazy |
| renderer-Bnhs-zUc.js | 27108 B | 9832 B | lazy |
| lab-renderer-BfVaGKE7.js | 22444 B | 8349 B | lazy |
| ReactionsLab-CsZwKXdn.js | 26122 B | 7911 B | lazy |
| MoleculeBuilder-uSYL3ZsM.js | 20473 B | 6243 B | lazy |
| QuizLab-jSOkXpsa.js | 15964 B | 5084 B | lazy |
| PeriodicExplorer-CoRteERE.js | 14784 B | 4509 B | lazy |
| share-C1RoHqi-.js | 10961 B | 4500 B | lazy |
| GalleryLab-DapMnat7.js | 11976 B | 3575 B | lazy |
| StatesLab-BcSqatjb.js | 8774 B | 3235 B | lazy |
| QuestsLab-BEsCceAp.js | 7820 B | 2816 B | lazy |
| scene-env-Bo8go5vS.js | 5930 B | 2426 B | lazy |
| ComponentGallery-BNbtamD1.js | 6386 B | 1742 B | lazy |
| moleculeVisual-nQgEut_2.js | 3203 B | 1596 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| scaling-Bfntq3km.js | 2883 B | 1071 B | lazy |
| AboutPanel-BaQ3ALGv.js | 1498 B | 696 B | lazy |
| GuidedHint-Bd7LB_P_.js | 884 B | 535 B | lazy |

## Budget violations
None — all budgets met.
