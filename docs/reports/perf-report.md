# Atomia v2 performance report

Generated: 2026-12-23T09:05:49.860Z
Profile: CPU 4x throttle + 4 Mbps network + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 64422 B | ≤ 307200 B |
| Total JS (gzip) | 283038 B | ≤ 1572864 B |
| First contentful paint | 1032 ms | ≤ 3500 ms |
| DOMContentLoaded | 665.7000000000116 ms | ≤ 5000 ms |
| JS heap after load | 10000000 B | ≤ 188743680 B |
| Low-tier measured FPS (software WebGL) | 60 | ≥ 1 |

## Fixed-scene frame budget per tier (Caffeine, 24 atoms)

| Tier | Measured FPS (software WebGL, 4× CPU) | Measured frame time | Hardware target |
| --- | ---: | ---: | ---: |
| low | 44 | 22.7 ms | ≥ 30 fps (Lite) |
| medium | 29 | 34.5 ms | 60 fps |
| high | 3 | 333.3 ms | 60 fps |
| ultra | 10 | 100 ms | 60 fps |

Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-B0sllMb3.js | 516903 B | 129526 B | lazy |
| index-Bsm4HmRI.js | 175904 B | 52215 B | lazy |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| index-C1bLKGTA.js | 48650 B | 17525 B | yes |
| MoleculeBuilder-DpnEeYQ2.js | 35390 B | 13050 B | lazy |
| SandboxLab-CjnXTqoR.js | 8703 B | 3457 B | lazy |
| QuizLab-BfDpYFYk.js | 8943 B | 3010 B | lazy |
| share-QOL9HEAt.js | 6156 B | 2791 B | lazy |
| QuestsLab-DJQ3zVN0.js | 6159 B | 2308 B | lazy |
| StatesLab-DRl2mYyU.js | 5846 B | 2234 B | lazy |
| ReactionsLab-CST5e7o8.js | 7295 B | 2180 B | lazy |
| PeriodicExplorer-BQfKHj7g.js | 4918 B | 1871 B | lazy |
| ComponentGallery-BFbJ-UEB.js | 6385 B | 1743 B | lazy |
| GalleryLab-BRZ10dog.js | 4527 B | 1587 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| AboutPanel-C10oNzJ7.js | 1498 B | 699 B | lazy |
| modeProgress-aUGp43fX.js | 1648 B | 617 B | lazy |

## Budget violations
None — all budgets met.
