# Architecture
Tauri 2 + React + TypeScript + Vite. WebGL via Three.js (instanced meshes). State: Zustand. Chemistry engine: pure TS package `packages/chem` (no UI deps, fully unit-tested). Data: versioned JSON datasets in `packages/data` (elements, compounds, reactions, experiments, quests) with schema validation (zod) at build time.
Layers: chem engine (graph, valence, formula, naming lookup, reaction matching, stoichiometry) → simulation (particles, states, temperature/pressure) → renderer (instancing, materials, post) → UI (modes, design system).
Persistence: local files/IndexedDB, export/import JSON + PNG snapshot + share card. No server, no AI inside the app.
Testing: Vitest unit (chem 90%+), Playwright smoke (CI), visual snapshots (CI only).
Repo layout: apps/studio, packages/{chem,data,render,ui}, docs/, .opencode/skills/.
