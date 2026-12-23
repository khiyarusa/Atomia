# Atomia v2 performance report

Generated: 2026-12-23T10:17:35.637Z
Profile: CPU 4x throttle + 4 Mbps network + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 67857 B | ≤ 307200 B |
| Total JS (gzip) | 301243 B | ≤ 1572864 B |
| First contentful paint | 888 ms | ≤ 3500 ms |
| DOMContentLoaded | 690.5 ms | ≤ 5000 ms |
| JS heap after load | 10000000 B | ≤ 188743680 B |
| Low-tier measured FPS (software WebGL) | 2 | ≥ 1 |

## Fixed-scene frame budget per tier (Caffeine, 24 atoms)

| Tier | Measured FPS (software WebGL, 4× CPU) | Measured frame time | Hardware target |
| --- | ---: | ---: | ---: |
| low | 39 | 25.6 ms | ≥ 30 fps (Lite) |
| medium | 25 | 40 ms | 60 fps |
| high | 15 | 66.7 ms | 60 fps |
| ultra | 10 | 100 ms | 60 fps |

Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-B0sllMb3.js | 516903 B | 129526 B | lazy |
| index-Cbf2rEx-.js | 197525 B | 59270 B | lazy |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| index-Xehv-fNO.js | 59698 B | 20960 B | yes |
| renderer-CRcCSFlQ.js | 18808 B | 7393 B | lazy |
| MoleculeBuilder-Bee6hlm4.js | 18055 B | 5717 B | lazy |
| ReactionsLab-DjtUK4Yv.js | 18618 B | 5623 B | lazy |
| QuizLab-CELl6_TA.js | 13372 B | 4281 B | lazy |
| SandboxLab-z2UQKwPt.js | 9442 B | 3704 B | lazy |
| PeriodicExplorer-C5Kh5Rps.js | 11372 B | 3596 B | lazy |
| share-C7sw79rO.js | 6238 B | 2823 B | lazy |
| QuestsLab-CgA1chr4.js | 6671 B | 2465 B | lazy |
| StatesLab-BkuX6eh3.js | 6282 B | 2325 B | lazy |
| GalleryLab-B-v11rPJ.js | 6403 B | 2280 B | lazy |
| ComponentGallery-qiZ0UN4o.js | 6385 B | 1742 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| AboutPanel-Dck2oD4Z.js | 1498 B | 696 B | lazy |
| modeProgress-aUGp43fX.js | 1648 B | 617 B | lazy |

## Budget violations
None — all budgets met.
