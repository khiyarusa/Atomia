# PROGRESS
- Plan pushed.

## Stage 00 — Foundation & CI ✅
- Monorepo: apps/studio (React+TS+Vite+Tauri 2 scaffold), packages/{chem,data,render,ui}.
- Dark lab tokens, fa/en + RTL shell, 3-door home, creator corner.
- Zod schemas + CI workflow.

## Stage 01 — Chemistry engine core ✅
- Graph ops, valence rules with fa/en messages, formula parser/Hill/empirical, molar mass, percent composition, canonical hash.
- Unit tests cover graph/valence/formula/mass.

## Stage 02 — Elements + periodic table ✅
- 118 elements with fa/en names, masses, groups, periods, blocks, categories, CPK colors, properties, shells, oxidation states, discovery, fun facts.
- Periodic table explorer UI: search, category filter, element detail with animated atom model.

## Stage 03 — WebGL renderer ✅
- Instanced glossy atoms/bonds with MeshPhysicalMaterial, environment lighting, soft shadows, orbit camera with damping.
- Adaptive quality tiers (low/medium/high/ultra) from FPS probe with hysteresis, pixel ratio caps, shadow toggles.
- Canvas symbol labels; unit tests for quality controller.
