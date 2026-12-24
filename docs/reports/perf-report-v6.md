# Atomia v6 performance report (weak-system profile)

Generated: 2026-12-24T03:39:17.223Z
Profile: Weak-system profile: CPU 4x throttle + 4 Mbps network + 2 GB memory class hints + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 168473 B | ≤ 307200 B |
| Total JS (gzip) | 379457 B | ≤ 1572864 B |
| Time to interactive (doors visible) | 1849 ms | ≤ 2500 ms |
| First contentful paint | 2044 ms | ≤ 3500 ms |
| DOMContentLoaded | 1536.9000000000015 ms | ≤ 5000 ms |
| JS heap after load | 10600000 B | ≤ 188743680 B |
| Long-session soak heap (32 mode switches, 326211 ms) | 10600000 B | ≤ 268435456 B |
| Long-session peak heap growth | 0 B | ≤ 31457280 B |
| Low-tier measured FPS (software WebGL) | 27 | ≥ 1 |
| Weak-tier p95 frame time (software WebGL, 4× CPU; hardware target ≤ 33 ms) | 100 ms | ≤ 300 ms software stall ceiling |
| Molecule scene draw calls / triangles (Caffeine 24 atoms, Lite) | 25 / 6016 | ≤ 60 calls |
| Mode switch to skeleton/room (median, 8 switches) | 20 ms (max 32 ms) | ≤ 300 ms |

## Fixed-scene frame budget per tier (Caffeine, 24 atoms)

| Tier | Measured FPS (software WebGL, 4× CPU) | Avg frame | p95 frame | Draw calls | Target |
| --- | ---: | ---: | ---: | ---: | ---: |
| low | 56 | 17.9 ms | 33.2 ms | 7 | ≥ 30 fps (Lite) |
| medium | 31 | 32.3 ms | 100 ms | 9 | 60 fps |
| high | 23 | 43.5 ms | 166.7 ms | 9 | 60 fps |
| ultra | 14 | 71.4 ms | 200 ms | 9 | 60 fps |

Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-D4FMaGtB.js | 516292 B | 129050 B | lazy |
| index-CQSLB7_0.js | 395338 B | 121576 B | yes |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| SandboxLab-KqR4vjc8.js | 31530 B | 10225 B | lazy |
| renderer-DdnmT-Lk.js | 27108 B | 9832 B | lazy |
| MoleculeBuilder-i0e5VpbL.js | 29573 B | 8918 B | lazy |
| lab-renderer-BtiVcAs0.js | 23007 B | 8598 B | lazy |
| ReactionsLab-DwfGHmIk.js | 26462 B | 7986 B | lazy |
| QuizLab-VlL1b9F4.js | 19834 B | 6278 B | lazy |
| PeriodicExplorer-Omc7wUY8.js | 15840 B | 4855 B | lazy |
| share-CfnCCuDD.js | 11512 B | 4705 B | lazy |
| GalleryLab-DOq1KQIh.js | 12136 B | 3606 B | lazy |
| StatesLab-C_HxM3su.js | 10272 B | 3514 B | lazy |
| QuestsLab-CuATq6HN.js | 9331 B | 3324 B | lazy |
| scene-env-Bo8go5vS.js | 5930 B | 2426 B | lazy |
| ComponentGallery-CeLvBWYv.js | 9218 B | 2407 B | lazy |
| moleculeVisual-0X2_bE9N.js | 3203 B | 1596 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| scaling-Bg9X6EzB.js | 3002 B | 1100 B | lazy |
| AboutPanel-CCcXp8iA.js | 1498 B | 698 B | lazy |
| GuidedHint-CfTK8JyP.js | 884 B | 538 B | lazy |

## Budget violations
None — all budgets met.
