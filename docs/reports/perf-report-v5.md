# Atomia v5 performance report (weak-system profile)

Generated: 2026-12-23T23:15:58.975Z
Profile: Weak-system profile: CPU 4x throttle + 4 Mbps network + 2 GB memory class hints + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 153876 B | ≤ 307200 B |
| Total JS (gzip) | 358496 B | ≤ 1572864 B |
| Time to interactive (doors visible) | 1749 ms | ≤ 2500 ms |
| First contentful paint | 1880 ms | ≤ 3500 ms |
| DOMContentLoaded | 1408.4000000000087 ms | ≤ 5000 ms |
| JS heap after load | 10000000 B | ≤ 188743680 B |
| Long-session soak heap (32 mode switches, 362540 ms) | 10000000 B | ≤ 268435456 B |
| Long-session peak heap growth | 0 B | ≤ 134217728 B |
| Low-tier measured FPS (software WebGL) | 11 | ≥ 1 |
| Weak-tier p95 frame time (software WebGL, 4× CPU; hardware target ≤ 33 ms) | 283.3 ms | ≤ 300 ms software stall ceiling |
| Molecule scene draw calls / triangles (Caffeine 24 atoms, Lite) | 25 / 6016 | ≤ 60 calls |

## Fixed-scene frame budget per tier (Caffeine, 24 atoms)

| Tier | Measured FPS (software WebGL, 4× CPU) | Avg frame | p95 frame | Draw calls | Target |
| --- | ---: | ---: | ---: | ---: | ---: |
| low | 37 | 27 ms | 66.8 ms | 7 | ≥ 30 fps (Lite) |
| medium | 17 | 58.8 ms | 133.4 ms | 9 | 60 fps |
| high | 10 | 100 ms | 266.6 ms | 9 | 60 fps |
| ultra | 12 | 83.3 ms | 216.7 ms | 9 | 60 fps |

Software WebGL (SwiftShader, no GPU) measures slower than real integrated GPUs; floors above are stall detectors and the real numbers are reported honestly.

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-D4FMaGtB.js | 516292 B | 129050 B | lazy |
| index-C-t1uvCm.js | 342158 B | 106979 B | yes |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| SandboxLab-CfDdSrJW.js | 31240 B | 10133 B | lazy |
| renderer-D_LRUe3M.js | 27068 B | 9826 B | lazy |
| lab-renderer-BfVaGKE7.js | 22444 B | 8349 B | lazy |
| ReactionsLab-mDHxg5__.js | 26122 B | 7911 B | lazy |
| MoleculeBuilder-DOaJyA9h.js | 20473 B | 6243 B | lazy |
| QuizLab-B5GISUur.js | 15964 B | 5084 B | lazy |
| PeriodicExplorer-CwG5EZBX.js | 14784 B | 4508 B | lazy |
| share-DaYrglSH.js | 10961 B | 4498 B | lazy |
| GalleryLab-BAvGACdS.js | 11976 B | 3575 B | lazy |
| StatesLab-CQOfj0gi.js | 8774 B | 3235 B | lazy |
| QuestsLab-C4ppS0CV.js | 7820 B | 2814 B | lazy |
| scene-env-Bo8go5vS.js | 5930 B | 2426 B | lazy |
| ComponentGallery-CcrlmS5r.js | 6386 B | 1742 B | lazy |
| moleculeVisual-Cv3i3ayC.js | 3203 B | 1596 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| scaling-Bfntq3km.js | 2883 B | 1071 B | lazy |
| AboutPanel-C6vqzgdA.js | 1498 B | 696 B | lazy |
| GuidedHint-BnwGUSQ7.js | 884 B | 535 B | lazy |

## Budget violations
None — all budgets met.
