# Atomia v7 — renderer capability / live scene spike (stage 70)

Generated: 2026-12-24T13:25:06.248Z
Profile: Playwright Chromium SwiftShader software WebGL, 1280x800, tier=medium (Balanced), dark, en

| Scene | Draw calls | Triangles | Pixel ratio | Canvas CSS | Avg frame | p95 frame |
| --- | ---: | ---: | ---: | --- | ---: | ---: |
| home | 30 | 9330 | 1 | 501x234 | 572.2 ms | 1916.6 ms |
| builder | 33 | 10986 | 1 | 1190x526 | 451.8 ms | 783.3 ms |
| periodic | 29 | 6438 | 0.65 | 188x188 | 353.7 ms | 1066.6 ms |
| reactions | 59 | 23366 | 1 | 1190x526 | 1092.5 ms | 2066.6 ms |
| states | 30 | 62544 | 1 | 1140x352 | 731.5 ms | 2283.3 ms |
| sandbox | 30 | 35344 | 1 | 1190x526 | 1261.1 ms | 2300 ms |
| gallery | 31 | 7698 | 0.65 | 655x238 | 272.2 ms | 800 ms |
| quests | 28 | 6978 | 0.65 | 218x168 | 124.1 ms | 166.7 ms |
| quiz | 28 | 7002 | 0.65 | 260x156 | 222.2 ms | 849.9 ms |

Software WebGL (SwiftShader) frame times are stall measurements, not hardware fps targets.

## Capability findings (code + spike)
- Existing: Three.js r169, PBR `MeshPhysicalMaterial` clearcoat atoms (`envMapIntensity` 2.4), `MeshStandardMaterial` bonds/glass/bench, instanced atoms/bonds/orbitals/electrons/rim/charge, PMREM equirect environment generated on canvas, hemisphere + key (soft PCF shadows) + rim + fill lights, ACES tone mapping + sRGB, UnrealBloomPass only on high/ultra in dark lab theme, contact-shadow disc/pedestal, pooled GPU particle `Points` shaders in lab scenes, shared lab backdrop/bench/glassware silhouettes in `scene-env.ts`.
- Missing for v7: nucleus proton/neutron clusters + shell occupancy from element data, generated surface detail (roughness/bump noise) + fresnel shader fallback, DOF/vignette/FXAA, per-scene lens/env tuning, DOM/sprite label collision avoidance, bond order geometry is parallel strands but dative/aromatic distinction is partial, reaction/state scenes have no atom/molecule labels or element symbols, no live scene census hook, no post on lab scenes (bloom only molecule renderer).
- Labels today: single `THREE.Points` shader using a CanvasTexture atlas (size clamped 18–64px), symbols only; fa/en words are HTML UI, not 3D sprite text; no collision avoidance.
- Instancing: atoms/bonds/nuclei-ready instanced meshes; reaction props are individual meshes; states/sandbox instanced particles with caps 220/360; particle pools pooled with tier caps 500/2000/6000.
- Draw-call budget gap: current molecule scene ~25 calls at Caffeine Lite (perf report), v7 plan allows ≤120 High / ≤60 Low.
