#!/usr/bin/env node
// Stage 75 — Screenshot truth gates (plan §5.2/§5.3/§5.5).
// Enforces pixel floors on the 3D canvas region (plus reports full-frame metrics),
// 500 ms animation delta, cross-scene diversity, live census vs committed manifests,
// and the negative fixtures (each MUST fail at every tier floor).
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";
import {
  V7_METRIC_FLOORS, analyzeAuditPng, evaluateFloors, frameDelta, phash, hamming, tierFloors
} from "./v7-audit-metrics.mjs";

const root = process.cwd();
const configPath = path.resolve(root, process.env.V7_GATES_CONFIG || "scripts/v7-gates.config.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
const shotsDir = path.resolve(root, process.env.SCREENSHOT_OUT || "screenshots-current");
const manifestPath = path.resolve(root, process.env.SCREENSHOT_MANIFEST || path.join(shotsDir, "manifest.json"));
if (!fs.existsSync(manifestPath)) { console.error("Missing screenshot manifest:", manifestPath); process.exit(1); }
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const sceneManifestsPath = path.resolve(root, "docs/scene-manifests.v7.json");
const sceneManifests = JSON.parse(fs.readFileSync(sceneManifestsPath, "utf8"));
const failures = [];
const rows = [];

// Threshold lock: config may raise floors, never lower below plan floors.
for (const [key, value] of Object.entries(V7_METRIC_FLOORS)) {
  const configured = config.floors?.[key];
  if (configured === undefined) failures.push(`config missing floor ${key}`);
  else {
    const minKey = key.endsWith("Min") || key === "largestFlatShare" || key.endsWith("Max") || key === "subjectCoverageMin";
    if (key === "largestFlatShare" || key.endsWith("Max")) {
      if (configured > value) failures.push(`config floor ${key}=${configured} would loosen plan floor ${value}`);
    } else if (configured < value) failures.push(`config floor ${key}=${configured} is below plan floor ${value}`);
  }
}

const heroFiles = ["home-en.png", "builder-en.png", "reactions-en.png", "periodic-en.png", "states-en.png", "sandbox-en.png", "gallery-en.png", "quests-en.png", "quiz-en.png"];
const hashes = {};
const seenScenes = new Set();

for (const [name, entry] of Object.entries(manifest.shots ?? {})) {
  const file = path.join(shotsDir, entry.file ?? name);
  if (!fs.existsSync(file)) { failures.push(`${name}: missing file ${file}`); continue; }
  const png = PNG.sync.read(fs.readFileSync(file));
  const tier = entry.tier ?? "medium";
  const sceneId = entry.sceneId ?? null;
  const metrics = {};
  let delta = null;
  if (entry.scene && sceneId) {
    seenScenes.add(sceneId);
    const canvas = analyzeAuditPng(png, entry.scene);
    const full = analyzeAuditPng(png, null);
    if (entry.motion) {
      const mp = path.resolve(shotsDir, entry.motion);
      if (fs.existsSync(mp)) delta = Math.round(frameDelta(png, PNG.sync.read(fs.readFileSync(mp)), entry.scene) * 10000) / 10000;
      else failures.push(`${name}: missing motion frame ${entry.motion}`);
    }
    if (entry.subjectBox && entry.scene) {
      const sb = entry.subjectBox;
      const x0 = Math.max(entry.scene.x, sb.x), y0 = Math.max(entry.scene.y, sb.y);
      const x1 = Math.min(entry.scene.x + entry.scene.w, sb.x + sb.w), y1 = Math.min(entry.scene.y + entry.scene.h, sb.y + sb.h);
      const area = Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
      canvas.subjectCoverage = Math.round((area / Math.max(1, entry.scene.w * entry.scene.h)) * 10000) / 10000;
      canvas.subjectCoverageSource = "live-projection";
    }
    const fails = evaluateFloors(canvas, entry.reducedMotion ? null : delta, tier);
    const fullFails = evaluateFloors(full, null, tier);
    Object.assign(metrics, {
      region: entry.scene, canvas, fullFrame: full, animationDelta: delta,
      tierFloors: tierFloors(tier), fails, fullFrameFails: fullFails, pass: fails.length === 0
    });
    if (fails.length) failures.push(`${name} (${sceneId}, ${tier}): ${fails.join("; ")}`);
    if (sceneId && !entry.reducedMotion && delta == null) failures.push(`${name}: missing animation delta proof`);

    // Census gate: live census vs committed scene manifest (plan §5.3).
    const manifestScene = sceneManifests[sceneId];
    if (!manifestScene) failures.push(`${name}: scene id ${sceneId} has no committed manifest`);
    else {
      const census = entry.census;
      if (!census) failures.push(`${name}: missing live census for scene ${sceneId}`);
      else {
        let ok = true;
        if (manifestScene.censusWaiver) {
          ok = (census.particles ?? 0) > 0 || (census.labels ?? 0) > 0;
        } else {
          for (const [key, min] of Object.entries(manifestScene.min)) {
            if ((census[key] ?? 0) < min) { ok = false; failures.push(`${name}: census ${key}=${census[key] ?? 0} < manifest ${min}`); }
          }
        }
        if (!ok && manifestScene.censusWaiver) failures.push(`${name}: waived scene census lacks particles/labels evidence`);
        metrics.census = { live: census, manifestMin: manifestScene.min, waiver: manifestScene.censusWaiver ?? null, pass: ok };
      }
    }
    hashes[name] = phash(png, 8, entry.scene);
    const failText = fails.slice(0, 3).join("; ") + (fails.length > 3 ? ` +${fails.length - 3}` : "");
    rows.push(`| ${name} | ${sceneId} | ${tier} | ${canvas.uniqueColors} | ${canvas.entropy} | ${canvas.luminanceStdDev} | ${(canvas.edgeDensity * 100).toFixed(2)}% | ${(canvas.shadowShare * 100).toFixed(1)}% | ${(canvas.highlightShare * 100).toFixed(1)}% | ${(canvas.hueBins)} | ${(canvas.subjectCoverage * 100).toFixed(0)}% | ${delta == null ? "n/a" : (delta * 100).toFixed(2) + "%"} | ${fails.length === 0 ? "PASS" : "FAIL: " + failText} |`);
  } else {
    metrics.fullFrame = analyzeAuditPng(png, null);
    metrics.pass = true;
  }
  // Sidecar JSON next to the PNG (provenance + census + metrics).
  entry.sidecar = entry.file.replace(/\.png$/, ".json");
  entry.metrics = metrics;
  entry.gate = { pass: metrics.pass === true && (metrics.fails?.length ?? 0) === 0 };
  fs.writeFileSync(path.join(shotsDir, entry.sidecar), JSON.stringify(entry, null, 2) + "\n");
}

for (const id of config.requiredScenes ?? []) {
  if (!seenScenes.has(id)) failures.push(`required scene ${id} was not captured with a scene region`);
}

// Cross-scene diversity.
let minDist = 64, minPair = "";
for (const a of heroFiles) for (const b of heroFiles) {
  if (a >= b) continue;
  if (!hashes[a] || !hashes[b]) { failures.push(`cross-scene diversity missing capture ${!hashes[a] ? a : b}`); continue; }
  const d = hamming(hashes[a], hashes[b]);
  if (d < minDist) { minDist = d; minPair = `${a} vs ${b}`; }
}
if (minDist < V7_METRIC_FLOORS.phashMinDistance) failures.push(`cross-scene diversity ${minDist}/64 (${minPair}) < ${V7_METRIC_FLOORS.phashMinDistance}`);

// Negative fixtures must FAIL at every tier floor.
const fixtureDir = path.resolve(root, config.fixtures?.dir || "docs/fixtures/v7");
const fixtureRows = [];
for (const name of config.fixtures?.mustFail ?? []) {
  const file = path.join(fixtureDir, name);
  if (!fs.existsSync(file)) { failures.push(`fixture missing: ${file}`); continue; }
  const png = PNG.sync.read(fs.readFileSync(file));
  const motionPath = path.join(fixtureDir, name.replace(/\.png$/, "-motion.png"));
  const motion = fs.existsSync(motionPath) ? PNG.sync.read(fs.readFileSync(motionPath)) : png;
  const delta = Math.round(frameDelta(png, motion, null) * 10000) / 10000;
  for (const tier of ["low", "medium", "high", "ultra"]) {
    const m = analyzeAuditPng(png, null);
    const fails = evaluateFloors(m, delta, tier);
    if (fails.length === 0) failures.push(`negative fixture ${name} PASSED gates at ${tier} tier (bug: plain/frozen scene not caught)`);
    fixtureRows.push({ name, tier, pass: fails.length === 0, failedChecks: fails });
  }
  const high = fixtureRows.find((r) => r.name === name && r.tier === "high");
  console.log(`fixture ${name}: high-tier failures=${high?.failedChecks.length ?? 0}`);
}

manifest.files = Object.fromEntries(Object.entries(manifest.shots ?? {}).map(([k, v]) => [k, v.file]));
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");

const report = [
  "# Atomia v7 — screenshot truth gates (plan §5.2–§5.3)",
  "",
  `Generated: ${new Date().toISOString()}`,
  `Commit: ${manifest.commit || "local"} · Viewport: ${manifest.viewport?.width}x${manifest.viewport?.height} · Seed: ${manifest.seed ?? "n/a"}`,
  `Floors: ${JSON.stringify(V7_METRIC_FLOORS)}`,
  `Cross-scene diversity (DCT pHash): min ${minDist}/64 (${minPair || "n/a"}) · floor ≥${V7_METRIC_FLOORS.phashMinDistance}`,
  "",
  "| Shot | Scene | Tier | Colors | Entropy | LumStd | Edges | Shadow | Highlight | Hues | Subject | AnimΔ | Gate |",
  "| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |",
  ...rows,
  "",
  "## Negative fixtures (each must FAIL at every tier floor)",
  "",
  "| Fixture | Tier | Result | Failed checks |",
  "| --- | --- | --- | --- |",
  ...fixtureRows.map((r) => `| ${r.name} | ${r.tier} | ${r.pass ? "PASS (BUG)" : "FAIL as expected"} | ${r.failedChecks.slice(0, 4).join("; ")} |`),
  "",
  failures.length === 0 ? "Result: PASS — all hero screenshots pass plan §5.2 gates, census agrees with manifests, negative fixtures all fail." : `Result: FAIL — ${failures.length} failure(s)\n\n${[...new Set(failures)].map((f) => `- ${f}`).join("\n")}`
].join("\n");
const reportJson = {
  generatedAt: new Date().toISOString(), commit: manifest.commit || null, floors: V7_METRIC_FLOORS,
  crossSceneDiversity: { minDistance: minDist, pair: minPair, floor: V7_METRIC_FLOORS.phashMinDistance },
  fixtures: fixtureRows, failures, pass: failures.length === 0,
  scenes: Object.fromEntries(Object.entries(manifest.shots ?? {}).map(([k, v]) => [k, { sceneId: v.sceneId ?? null, tier: v.tier ?? null, metrics: v.metrics ?? null, census: v.census ?? null }]))
};
fs.writeFileSync(path.join(root, "v7-gates-report.md"), report + "\n");
fs.writeFileSync(path.join(root, "v7-gates-report.json"), JSON.stringify(reportJson, null, 2) + "\n");
console.log(report);
if (failures.length) process.exit(1);
