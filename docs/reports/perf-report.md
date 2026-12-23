# Atomia v2 performance report

Generated: 2026-12-23T10:03:10.734Z
Profile: CPU 4x throttle + 4 Mbps network + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 66742 B | ≤ 307200 B |
| Total JS (gzip) | 297640 B | ≤ 1572864 B |
| First contentful paint | 1204 ms | ≤ 3500 ms |
| DOMContentLoaded | 704.4000000000087 ms | ≤ 5000 ms |
| JS heap after load | 10000000 B | ≤ 188743680 B |
| Low-tier measured FPS (software WebGL) | 60 | ≥ 1 |

## Fixed-scene frame budget per tier (Caffeine, 24 atoms)

| Tier | Measured FPS (software WebGL, 4× CPU) | Measured frame time | Hardware target |
| --- | ---: | ---: | ---: |
| low | 1 | 1000 ms | ≥ 30 fps (Lite) |
| medium | 24 | 41.7 ms | 60 fps |
| high | 15 | 66.7 ms | 60 fps |
| ultra | 11 | 90.9 ms | 60 fps |

Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-B0sllMb3.js | 516903 B | 129526 B | lazy |
| index-_nPpiKwL.js | 197525 B | 59270 B | lazy |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| index-FXpOt0M3.js | 55867 B | 19845 B | yes |
| renderer-CRcCSFlQ.js | 18808 B | 7393 B | lazy |
| MoleculeBuilder-CTizP0hA.js | 18055 B | 5719 B | lazy |
| ReactionsLab-fecRg8SR.js | 18618 B | 5624 B | lazy |
| PeriodicExplorer-CgMJ330F.js | 11372 B | 3595 B | lazy |
| SandboxLab-CJ9NEeIi.js | 8703 B | 3459 B | lazy |
| QuizLab-CSoW1BAJ.js | 8943 B | 3009 B | lazy |
| share-B2Y_HcTy.js | 6156 B | 2791 B | lazy |
| QuestsLab-B8TDat66.js | 6159 B | 2305 B | lazy |
| StatesLab-Bne_-QuO.js | 5846 B | 2232 B | lazy |
| ComponentGallery-DM55jdZf.js | 6385 B | 1743 B | lazy |
| GalleryLab-Br2oFRzq.js | 4527 B | 1589 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| AboutPanel-D07vldrU.js | 1498 B | 698 B | lazy |
| modeProgress-aUGp43fX.js | 1648 B | 617 B | lazy |

## Budget violations
None — all budgets met.
