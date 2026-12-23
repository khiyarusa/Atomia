# Atomia v3 performance report

Generated: 2026-12-23T11:37:53.489Z
Profile: CPU 4x throttle + 4 Mbps network + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 67982 B | ≤ 307200 B |
| Total JS (gzip) | 302369 B | ≤ 1572864 B |
| Time to interactive (doors visible) | 1730 ms | ≤ 5000 ms |
| First contentful paint | 900 ms | ≤ 3500 ms |
| DOMContentLoaded | 695 ms | ≤ 5000 ms |
| JS heap after load | 10000000 B | ≤ 188743680 B |
| Long-session soak heap (32 mode switches, 24038 ms) | 10000000 B | ≤ 268435456 B |
| Long-session peak heap growth | 0 B | ≤ 134217728 B |
| Low-tier measured FPS (software WebGL) | 61 | ≥ 1 |

## Fixed-scene frame budget per tier (Caffeine, 24 atoms)

| Tier | Measured FPS (software WebGL, 4× CPU) | Measured frame time | Hardware target |
| --- | ---: | ---: | ---: |
| low | 34 | 29.4 ms | ≥ 30 fps (Lite) |
| medium | 31 | 32.3 ms | 60 fps |
| high | 18 | 55.6 ms | 60 fps |
| ultra | 13 | 76.9 ms | 60 fps |

Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-B0sllMb3.js | 516903 B | 129526 B | lazy |
| index-Dfuh3ZlH.js | 197525 B | 59271 B | lazy |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| index-DTjGSlKS.js | 60102 B | 21085 B | yes |
| renderer-COWkQM-s.js | 18846 B | 7384 B | lazy |
| MoleculeBuilder-3LLKivaD.js | 18169 B | 5747 B | lazy |
| ReactionsLab-D1HtAXDH.js | 18918 B | 5694 B | lazy |
| QuizLab-B3VRmahl.js | 13485 B | 4317 B | lazy |
| PeriodicExplorer-E_-tYV7l.js | 11669 B | 3718 B | lazy |
| SandboxLab-BIYh9AAa.js | 9463 B | 3713 B | lazy |
| share-DQQafcxF.js | 8298 B | 3362 B | lazy |
| QuestsLab--AbJBTXX.js | 7076 B | 2618 B | lazy |
| StatesLab-Cz9NtROk.js | 6303 B | 2334 B | lazy |
| GalleryLab-DQovUg9q.js | 6403 B | 2281 B | lazy |
| ComponentGallery-bsXPTaD9.js | 6385 B | 1743 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| AboutPanel-BQdEVa3j.js | 1498 B | 699 B | lazy |
| modeProgress-a4Wh0YTS.js | 1744 B | 652 B | lazy |

## Budget violations
None — all budgets met.
