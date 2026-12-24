# Atomia v5 performance report (weak-system profile)

Generated: 2026-12-24T01:33:20.475Z
Profile: Weak-system profile: CPU 4x throttle + 4 Mbps network + 2 GB memory class hints + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 153882 B | ≤ 307200 B |
| Total JS (gzip) | 358583 B | ≤ 1572864 B |
| Time to interactive (doors visible) | 6384 ms | ≤ 2500 ms |
| First contentful paint | 1900 ms | ≤ 3500 ms |
| DOMContentLoaded | 1340.2999999999302 ms | ≤ 5000 ms |
| JS heap after load | 10000000 B | ≤ 188743680 B |
| Long-session soak heap (56 mode switches, 343209 ms) | 10000000 B | ≤ 268435456 B |
| Long-session peak heap growth | 0 B | ≤ 134217728 B |
| Low-tier measured FPS (software WebGL) | 21 | ≥ 1 |
| Weak-tier p95 frame time (software WebGL, 4× CPU; hardware target ≤ 33 ms) | 133.4 ms | ≤ 300 ms software stall ceiling |
| Molecule scene draw calls / triangles (Caffeine 24 atoms, Lite) | 25 / 6016 | ≤ 60 calls |

## Fixed-scene frame budget per tier (Caffeine, 24 atoms)

| Tier | Measured FPS (software WebGL, 4× CPU) | Avg frame | p95 frame | Draw calls | Target |
| --- | ---: | ---: | ---: | ---: | ---: |
| low | 61 | 16.4 ms | 16.7 ms | 7 | ≥ 30 fps (Lite) |
| medium | 16 | 62.5 ms | 116.7 ms | 9 | 60 fps |
| high | 22 | 45.5 ms | 133.3 ms | 9 | 60 fps |
| ultra | 14 | 71.4 ms | 166.6 ms | 9 | 60 fps |

Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-D4FMaGtB.js | 516292 B | 129050 B | lazy |
| index-BjUoFpZX.js | 342158 B | 106985 B | yes |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| SandboxLab-CqT9N4wg.js | 31240 B | 10135 B | lazy |
| renderer-Bnhs-zUc.js | 27108 B | 9832 B | lazy |
| lab-renderer-BfVaGKE7.js | 22444 B | 8349 B | lazy |
| ReactionsLab-BSfEguCx.js | 26122 B | 7912 B | lazy |
| MoleculeBuilder-JfY9sPig.js | 20473 B | 6245 B | lazy |
| QuizLab-BPWRqpfE.js | 16030 B | 5136 B | lazy |
| PeriodicExplorer-1MIJRKAE.js | 14784 B | 4508 B | lazy |
| share-BBKbBwLC.js | 10961 B | 4499 B | lazy |
| GalleryLab-DBslh7BE.js | 11976 B | 3576 B | lazy |
| StatesLab-DfWQrZjr.js | 8774 B | 3240 B | lazy |
| QuestsLab-CgM1eu57.js | 7820 B | 2816 B | lazy |
| scene-env-Bo8go5vS.js | 5930 B | 2426 B | lazy |
| ComponentGallery-dmIRM58B.js | 6386 B | 1744 B | lazy |
| moleculeVisual-DSX4L058.js | 3203 B | 1598 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| scaling-Bfntq3km.js | 2883 B | 1071 B | lazy |
| AboutPanel-DsuVTOzn.js | 1498 B | 698 B | lazy |
| GuidedHint-60bsMZSn.js | 884 B | 538 B | lazy |

## Budget violations
- interactive 6384 > 2500
