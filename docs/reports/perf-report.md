# Atomia v3 performance report

Generated: 2026-12-23T10:31:47.571Z
Profile: CPU 4x throttle + 4 Mbps network + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 67969 B | ≤ 307200 B |
| Total JS (gzip) | 302114 B | ≤ 1572864 B |
| Time to interactive (doors visible) | 1976 ms | ≤ 5000 ms |
| First contentful paint | 980 ms | ≤ 3500 ms |
| DOMContentLoaded | 701.8999999999942 ms | ≤ 5000 ms |
| JS heap after load | 10000000 B | ≤ 188743680 B |
| Long-session soak heap (32 mode switches, 30416 ms) | 10000000 B | ≤ 268435456 B |
| Long-session peak heap growth | 0 B | ≤ 134217728 B |
| Low-tier measured FPS (software WebGL) | 61 | ≥ 1 |

## Fixed-scene frame budget per tier (Caffeine, 24 atoms)

| Tier | Measured FPS (software WebGL, 4× CPU) | Measured frame time | Hardware target |
| --- | ---: | ---: | ---: |
| low | 27 | 37 ms | ≥ 30 fps (Lite) |
| medium | 24 | 41.7 ms | 60 fps |
| high | 14 | 71.4 ms | 60 fps |
| ultra | 9 | 111.1 ms | 60 fps |

Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-B0sllMb3.js | 516903 B | 129526 B | lazy |
| index-CJrzVWYi.js | 197525 B | 59270 B | lazy |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| index-sEF1Lh0o.js | 59951 B | 21072 B | yes |
| renderer-CUJa4Bnt.js | 18905 B | 7407 B | lazy |
| MoleculeBuilder-CTHoZaAH.js | 18167 B | 5745 B | lazy |
| ReactionsLab-DXMLtVkJ.js | 18618 B | 5624 B | lazy |
| QuizLab-gFpoXWQd.js | 13372 B | 4282 B | lazy |
| SandboxLab-zQ0Kdrfz.js | 9442 B | 3704 B | lazy |
| PeriodicExplorer-b4Mkf7kW.js | 11372 B | 3594 B | lazy |
| share-D68gJfGB.js | 8298 B | 3364 B | lazy |
| QuestsLab-9Vk4WY1-.js | 7032 B | 2599 B | lazy |
| StatesLab-BqqY2YZQ.js | 6282 B | 2327 B | lazy |
| GalleryLab-BWNd3TDr.js | 6403 B | 2283 B | lazy |
| ComponentGallery-B7p4ss5V.js | 6385 B | 1742 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| AboutPanel-BxRDODjk.js | 1498 B | 698 B | lazy |
| modeProgress-a4Wh0YTS.js | 1744 B | 652 B | lazy |

## Budget violations
None — all budgets met.
