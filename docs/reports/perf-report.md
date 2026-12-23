# Atomia v2 performance report

Generated: 2026-12-23T09:30:54.309Z
Profile: CPU 4x throttle + 4 Mbps network + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 65608 B | ≤ 307200 B |
| Total JS (gzip) | 293828 B | ≤ 1572864 B |
| First contentful paint | 864 ms | ≤ 3500 ms |
| DOMContentLoaded | 674.3000000000029 ms | ≤ 5000 ms |
| JS heap after load | 10000000 B | ≤ 188743680 B |
| Low-tier measured FPS (software WebGL) | 2 | ≥ 1 |

## Fixed-scene frame budget per tier (Caffeine, 24 atoms)

| Tier | Measured FPS (software WebGL, 4× CPU) | Measured frame time | Hardware target |
| --- | ---: | ---: | ---: |
| low | 47 | 21.3 ms | ≥ 30 fps (Lite) |
| medium | 30 | 33.3 ms | 60 fps |
| high | 11 | 90.9 ms | 60 fps |
| ultra | 10 | 100 ms | 60 fps |

Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-B0sllMb3.js | 516903 B | 129526 B | lazy |
| index-Fjm0dXeN.js | 197525 B | 59271 B | lazy |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| index-BRVdWvqJ.js | 52139 B | 18711 B | yes |
| MoleculeBuilder-CDwVCoB-.js | 34474 B | 12256 B | lazy |
| ReactionsLab-BMNsvguB.js | 17081 B | 5287 B | lazy |
| SandboxLab-Bga55OqI.js | 8703 B | 3458 B | lazy |
| QuizLab-ChrkBf0A.js | 8943 B | 3010 B | lazy |
| share-CYoDazwI.js | 6156 B | 2791 B | lazy |
| QuestsLab-CL2IvNtU.js | 6159 B | 2305 B | lazy |
| StatesLab-CulvSx4-.js | 5846 B | 2234 B | lazy |
| PeriodicExplorer-d3urLRja.js | 5787 B | 2105 B | lazy |
| ComponentGallery-Ctns4XCp.js | 6385 B | 1744 B | lazy |
| GalleryLab-DoZjHarB.js | 4527 B | 1590 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| AboutPanel-DDGxn-9M.js | 1498 B | 698 B | lazy |
| modeProgress-aUGp43fX.js | 1648 B | 617 B | lazy |

## Budget violations
None — all budgets met.
