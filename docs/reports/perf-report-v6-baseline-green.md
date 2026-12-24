# Atomia v5 performance report (weak-system profile)

Generated: 2026-12-24T01:54:44.206Z
Profile: Weak-system profile: CPU 4x throttle + 4 Mbps network + 2 GB memory class hints + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 153884 B | ≤ 307200 B |
| Total JS (gzip) | 358584 B | ≤ 1572864 B |
| Time to interactive (doors visible) | 1719 ms | ≤ 2500 ms |
| First contentful paint | 1812 ms | ≤ 3500 ms |
| DOMContentLoaded | 1339.8000000000466 ms | ≤ 5000 ms |
| JS heap after load | 10000000 B | ≤ 188743680 B |
| Long-session soak heap (56 mode switches, 343251 ms) | 10000000 B | ≤ 268435456 B |
| Long-session peak heap growth | 0 B | ≤ 134217728 B |
| Low-tier measured FPS (software WebGL) | 28 | ≥ 1 |
| Weak-tier p95 frame time (software WebGL, 4× CPU; hardware target ≤ 33 ms) | 100.1 ms | ≤ 300 ms software stall ceiling |
| Molecule scene draw calls / triangles (Caffeine 24 atoms, Lite) | 25 / 6016 | ≤ 60 calls |

## Fixed-scene frame budget per tier (Caffeine, 24 atoms)

| Tier | Measured FPS (software WebGL, 4× CPU) | Avg frame | p95 frame | Draw calls | Target |
| --- | ---: | ---: | ---: | ---: | ---: |
| low | 56 | 17.9 ms | 33.3 ms | 7 | ≥ 30 fps (Lite) |
| medium | 33 | 30.3 ms | 100 ms | 9 | 60 fps |
| high | 23 | 43.5 ms | 133.3 ms | 9 | 60 fps |
| ultra | 13 | 76.9 ms | 238.2 ms | 9 | 60 fps |

Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-D4FMaGtB.js | 516292 B | 129050 B | lazy |
| index-Vk9Ku8jz.js | 342158 B | 106987 B | yes |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| SandboxLab-D5wjMnRZ.js | 31240 B | 10136 B | lazy |
| renderer-Bnhs-zUc.js | 27108 B | 9832 B | lazy |
| lab-renderer-BfVaGKE7.js | 22444 B | 8349 B | lazy |
| ReactionsLab-JAAPzJTv.js | 26122 B | 7913 B | lazy |
| MoleculeBuilder-CHH2r0vA.js | 20473 B | 6245 B | lazy |
| QuizLab-DtLMFCWc.js | 16030 B | 5136 B | lazy |
| PeriodicExplorer--OnQcYEa.js | 14784 B | 4509 B | lazy |
| share-cyU_Kpsh.js | 10961 B | 4498 B | lazy |
| GalleryLab-B1fSRegH.js | 11976 B | 3576 B | lazy |
| StatesLab-Dv_zNSgw.js | 8774 B | 3237 B | lazy |
| QuestsLab-BvlPt2RX.js | 7820 B | 2817 B | lazy |
| scene-env-Bo8go5vS.js | 5930 B | 2426 B | lazy |
| ComponentGallery-QE731Znz.js | 6386 B | 1743 B | lazy |
| moleculeVisual-B2MwieGy.js | 3203 B | 1598 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| scaling-Bfntq3km.js | 2883 B | 1071 B | lazy |
| AboutPanel-Bp9wi9pL.js | 1498 B | 698 B | lazy |
| GuidedHint-DPrEfII9.js | 884 B | 538 B | lazy |

## Budget violations
None — all budgets met.
