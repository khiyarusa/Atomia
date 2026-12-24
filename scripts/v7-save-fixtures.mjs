#!/usr/bin/env node
// Stage 70 — fabricate v1–v6 save/migration fixtures for stage 77 round-trip tests.
// These mirror the shapes the app has accepted since v1 (gallery versions 1–3,
// experiment file v1, builder autosave, sandbox slots/autosave, progress/prefs).
import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "docs", "reports", "v7-audit", "save-fixtures");
fs.mkdirSync(outDir, { recursive: true });
const water = { atoms: [{ element: "O" }, { element: "H" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }] };
const nh4 = { atoms: [{ element: "N", charge: 1 }, { element: "H" }, { element: "H" }, { element: "H" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }, { a: 0, b: 4, order: 1 }] };
const saved = {
  id: "fixture-water",
  graph: water,
  formula: "H2O",
  name: { en: "Water", fa: "آب" },
  savedAt: 1700000000000
};
const snapshot = { width: 640, height: 420, nextId: 3, seed: 2024, particles: [
  { id: 1, element: "O", x: 100, y: 120, vx: 1.2, vy: -0.4 },
  { id: 2, element: "H", x: 220, y: 160, vx: -0.6, vy: 0.9 }
], bonds: [], container: "beaker", catalyst: false, pressure: 1 };
const payload = { name: "Fixture experiment", savedAt: 1700000001000, snapshot, heat: 0.25, gravity: 0.15 };
const fixtures = {
  "gallery-v1.json": [saved],
  "gallery-v2.json": { version: 2, items: [{ ...saved, id: "fixture-v2" }] },
  "gallery-v3.json": { app: "Atomia", version: 3, schemaVersion: 3, items: [{ ...saved, id: "fixture-v3", schemaVersion: 3, collection: "Favorites" }] },
  "gallery-v3-ionic.json": { app: "Atomia", version: 3, schemaVersion: 3, items: [{ id: "fixture-nh4", graph: nh4, formula: "NH4+", name: { en: "Ammonium", fa: "آمونیوم" }, savedAt: 1700000002000, schemaVersion: 3 }] },
  "experiment-v1.json": { app: "Atomia", kind: "experiment", version: 1, ...payload },
  "builder-autosave-v1.json": { graph: water, savedAt: 1700000003000 },
  "sandbox-autosave-v1.json": payload,
  "sandbox-slots-v1.json": [{ id: "slot-fixture", name: "Fixture slot", savedAt: 1700000004000, payload }],
  "progress-v1.json": { completed: { "mission-water": { stars: 3, completedAt: 1700000005000 } } },
  "labstats-v1.json": { built: 4, reactions: 2, missions: 1, quizzes: 3, elementsViewed: 5 },
  "prefs-v1.json": { "atomia.lang": "fa", "atomia.theme": "light", "atomia.quality": "low", "atomia.sound": "off", "atomia.labTheme": "day", "atomia.firstRun.v1": "{\"status\":\"done\"}" }
};
for (const [name, value] of Object.entries(fixtures)) fs.writeFileSync(path.join(outDir, name), JSON.stringify(value, null, 2) + "\n");
const manifest = {
  generatedAt: new Date().toISOString(),
  note: "Fabricated v1-v6 save fixtures (shapes derived from current parsers; old releases used the same storage keys).",
  formats: [
    { file: "gallery-v1.json", storageKey: "atomia.gallery.v1 / import", shape: "bare array of SavedMolecule" },
    { file: "gallery-v2.json", shape: "{ version: 2, items: SavedMolecule[] }" },
    { file: "gallery-v3.json", shape: "{ app, version: 3, schemaVersion: 3, items: SavedMolecule[] (collection optional) }" },
    { file: "gallery-v3-ionic.json", shape: "v3 with charged atom" },
    { file: "experiment-v1.json", shape: "{ app:'Atomia', kind:'experiment', version:1, name, savedAt, snapshot, heat, gravity }" },
    { file: "builder-autosave-v1.json", storageKey: "atomia.builder.autosave.v1", shape: "{ graph, savedAt }" },
    { file: "sandbox-autosave-v1.json", storageKey: "atomia.sandbox.autosave.v1", shape: "ExperimentPayload" },
    { file: "sandbox-slots-v1.json", storageKey: "atomia.sandbox.slots.v1", shape: "SandboxSlot[]" },
    { file: "progress-v1.json", storageKey: "atomia.progress.v1", shape: "{ completed: Record<id,{stars,completedAt}> }" },
    { file: "labstats-v1.json", storageKey: "localStorage lab stats", shape: "counters object" },
    { file: "prefs-v1.json", shape: "localStorage key/value prefs" }
  ],
  files: Object.keys(fixtures)
};
fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Wrote ${Object.keys(fixtures).length} save fixtures + manifest.json to docs/reports/v7-audit/save-fixtures`);
