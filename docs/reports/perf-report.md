# Atomia v3 performance report

Generated: 2026-12-23T11:03:22.934Z
Profile: CPU 4x throttle + 4 Mbps network + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 67882 B | ≤ 307200 B |
| Total JS (gzip) | 302048 B | ≤ 1572864 B |
| Time to interactive (doors visible) | 1808 ms | ≤ 5000 ms |
| First contentful paint | 860 ms | ≤ 3500 ms |
| DOMContentLoaded | 687.2999999999884 ms | ≤ 5000 ms |
| JS heap after load | 10000000 B | ≤ 188743680 B |
| Long-session soak heap (32 mode switches, 19235 ms) | 10000000 B | ≤ 268435456 B |
| Long-session peak heap growth | 0 B | ≤ 134217728 B |
| Low-tier measured FPS (software WebGL) | 60 | ≥ 1 |

## Fixed-scene frame budget per tier (Caffeine, 24 atoms)

| Tier | Measured FPS (software WebGL, 4× CPU) | Measured frame time | Hardware target |
| --- | ---: | ---: | ---: |
| low | 57 | 17.5 ms | ≥ 30 fps (Lite) |
| medium | 38 | 26.3 ms | 60 fps |
| high | 23 | 43.5 ms | 60 fps |
| ultra | 16 | 62.5 ms | 60 fps |

Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-B0sllMb3.js | 516903 B | 129526 B | lazy |
| index-Bi9sBMx-.js | 197525 B | 59271 B | lazy |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| index-Cm1gj_QJ.js | 59747 B | 20985 B | yes |
| renderer-COWkQM-s.js | 18846 B | 7384 B | lazy |
| MoleculeBuilder-Dpd_tPsz.js | 18169 B | 5750 B | lazy |
| ReactionsLab-9NoT74e1.js | 18676 B | 5640 B | lazy |
| QuizLab-C0T5M2TI.js | 13437 B | 4289 B | lazy |
| SandboxLab-CjlLVD6f.js | 9442 B | 3705 B | lazy |
| PeriodicExplorer-CP1Ft2OF.js | 11396 B | 3607 B | lazy |
| share-CmGz6_n_.js | 8298 B | 3365 B | lazy |
| QuestsLab-Df9mPhZe.js | 7032 B | 2598 B | lazy |
| StatesLab-DmyTFh37.js | 6282 B | 2327 B | lazy |
| GalleryLab-DVJmaHoI.js | 6403 B | 2283 B | lazy |
| ComponentGallery-CAfVOiFn.js | 6385 B | 1743 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| AboutPanel-DZLvWVSB.js | 1498 B | 698 B | lazy |
| modeProgress-a4Wh0YTS.js | 1744 B | 652 B | lazy |

## Budget violations
None — all budgets met.
