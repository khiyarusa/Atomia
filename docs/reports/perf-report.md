# Atomia v2 performance report

Generated: 2026-12-23T07:24:50.407Z
Profile: CPU 4x throttle + 4 Mbps network + slow WebGL software rasterizer

| Metric | Measured | Budget |
| --- | ---: | ---: |
| Initial JS (gzip) | 61642 B | ≤ 307200 B |
| Total JS (gzip) | 278221 B | ≤ 1572864 B |
| First contentful paint | 768 ms | ≤ 3500 ms |
| DOMContentLoaded | 622.1999999999971 ms | ≤ 5000 ms |
| JS heap after load | 10000000 B | ≤ 188743680 B |
| Low-tier measured FPS (software WebGL) | 7 | ≥ 1 |

## Code-split JS chunks

| Chunk | Raw | Gzip | Initial |
| --- | ---: | ---: | --- |
| three-DA-Ptah2.js | 524357 B | 131160 B | lazy |
| index-B_Vq1Aih.js | 175904 B | 52214 B | lazy |
| react-vendor-C-kUpZi6.js | 145432 B | 46897 B | yes |
| index-CH0Ek4iS.js | 39864 B | 14745 B | yes |
| MoleculeBuilder-C9NgEih0.js | 26898 B | 10056 B | lazy |
| SandboxLab-CyKgh6gG.js | 8377 B | 3377 B | lazy |
| QuizLab-NQGnD7pn.js | 8881 B | 2978 B | lazy |
| share-DsntbgyM.js | 6156 B | 2792 B | lazy |
| QuestsLab-BVFSBUyi.js | 6096 B | 2279 B | lazy |
| StatesLab-lo-uaEXJ.js | 5846 B | 2233 B | lazy |
| ReactionsLab-Dzy7V_Ir.js | 6402 B | 2056 B | lazy |
| PeriodicExplorer-ycS8w6LE.js | 4918 B | 1870 B | lazy |
| ComponentGallery-DQHAaBpu.js | 5481 B | 1571 B | lazy |
| GalleryLab-B1imZCP-.js | 4348 B | 1483 B | lazy |
| layout.worker-D17oEG1L.js | 2644 B | 1328 B | lazy |
| modeProgress-aUGp43fX.js | 1648 B | 617 B | lazy |
| AboutPanel-BhbbUXEQ.js | 1239 B | 565 B | lazy |

## Budget violations
None — all budgets met.
