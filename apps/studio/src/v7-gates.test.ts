// @vitest-environment node
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
// @ts-ignore — pngjs has no bundled types
import { PNG } from "pngjs";
// @ts-ignore — plain ESM tool module shared with CI
import { V7_METRIC_FLOORS, analyzeAuditPng, evaluateFloors, frameDelta, phash, hamming, tierFloors } from "../../../scripts/v7-audit-metrics.mjs";
import { SCENE_MANIFESTS } from "./sceneManifests";

const root = path.resolve(__dirname, "../../..");
const config = JSON.parse(fs.readFileSync(path.join(root, "scripts/v7-gates.config.json"), "utf8"));
const fixturesDir = path.join(root, "docs/fixtures/v7");

function flatPng(w = 160, h = 120, base = [20, 30, 60]) {
  const png = new PNG({ width: w, height: h });
  for (let i = 0; i < w * h; i++) {
    png.data[i * 4] = base[0]; png.data[i * 4 + 1] = base[1]; png.data[i * 4 + 2] = base[2]; png.data[i * 4 + 3] = 255;
  }
  return png;
}
function noisyPng(w = 160, h = 120) {
  const png = flatPng(w, h);
  let seed = 7;
  const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < w * h; i++) {
    png.data[i * 4] = 20 + Math.floor(rand() * 220);
    png.data[i * 4 + 1] = 30 + Math.floor(rand() * 200);
    png.data[i * 4 + 2] = 60 + Math.floor(rand() * 180);
  }
  return png;
}

describe("stage 75 screenshot truth metrics + gates (plan §5.2, §10.2)", () => {
  it("locks thresholds at or above plan floors (config may not lower a floor)", () => {
    for (const [key, value] of Object.entries(V7_METRIC_FLOORS)) {
      expect(config.floors[key], `floor ${key} missing`).toBeDefined();
      if (key === "largestFlatShare" || key.endsWith("Max")) expect(config.floors[key]).toBeLessThanOrEqual(value as number);
      else expect(config.floors[key]).toBeGreaterThanOrEqual(value as number);
    }
    expect(tierFloors("low").uniqueColors).toBe(Math.round(V7_METRIC_FLOORS.uniqueColors * 0.75));
    expect(tierFloors("low").subjectCoverageMin).toBe(V7_METRIC_FLOORS.subjectCoverageMin);
    expect(tierFloors("low").largestFlatShare).toBe(V7_METRIC_FLOORS.largestFlatShare);
  });

  it("flat image always fails; adding detail moves colour/entropy/edge metrics upward", () => {
    const flat = analyzeAuditPng(flatPng(), null);
    expect(flat.uniqueColors).toBeLessThan(10);
    expect(evaluateFloors(flat, null, "high").length).toBeGreaterThan(3);
    expect(evaluateFloors(flat, null, "low").length).toBeGreaterThan(3);
    const noisy = analyzeAuditPng(noisyPng(), null);
    expect(noisy.uniqueColors).toBeGreaterThanOrEqual(flat.uniqueColors);
    expect(noisy.entropy).toBeGreaterThan(flat.entropy);
    expect(noisy.edgeDensity).toBeGreaterThanOrEqual(flat.edgeDensity);
    expect(noisy.luminanceStdDev).toBeGreaterThan(flat.luminanceStdDev);
  });

  it("plain-circles / empty / flat / frozen fixtures all fail at every tier floor", () => {
    expect(config.fixtures.mustFail).toEqual(["plain-circles.png", "empty-stage.png", "flat-ui-blank-canvas.png", "frozen-rich.png"]);
    for (const name of config.fixtures.mustFail) {
      const png = PNG.sync.read(fs.readFileSync(path.join(fixturesDir, name)));
      const motionPath = path.join(fixturesDir, name.replace(/\.png$/, "-motion.png"));
      const motion = fs.existsSync(motionPath) ? PNG.sync.read(fs.readFileSync(motionPath)) : png;
      const delta = frameDelta(png, motion, null);
      for (const tier of ["low", "medium", "high", "ultra"]) {
        const m = analyzeAuditPng(png, null);
        const fails = evaluateFloors(m, delta, tier);
        expect(fails.length, `${name} must fail at ${tier}`).toBeGreaterThan(0);
      }
    }
    const frozen = PNG.sync.read(fs.readFileSync(path.join(fixturesDir, "frozen-rich.png")));
    const frozenMetrics = analyzeAuditPng(frozen, null);
    expect(frameDelta(frozen, frozen, null)).toBe(0);
    expect(evaluateFloors(frozenMetrics, 0, "high").some((f: string) => f.startsWith("animationDelta"))).toBe(true);
  });

  it("perceptual hashing distinguishes different scenes (cross-scene diversity helper)", () => {
    const a = phash(flatPng(320, 200, [10, 20, 40]));
    const b = phash(noisyPng(320, 200));
    expect(a.length).toBe(64);
    expect(b.length).toBe(64);
    expect(hamming(a, b)).toBeGreaterThan(0);
  });

  it("committed scene manifest JSON matches the typed manifests (drift guard)", () => {
    const json = JSON.parse(fs.readFileSync(path.join(root, "docs/scene-manifests.v7.json"), "utf8"));
    for (const [id, manifest] of Object.entries(SCENE_MANIFESTS)) {
      expect(json[id], `missing ${id} in docs/scene-manifests.v7.json`).toBeTruthy();
      expect(json[id].min).toEqual(manifest.min);
      expect(json[id].cameraPreset).toBe(manifest.cameraPreset);
      expect(json[id].censusWaiver ?? null).toBe(manifest.censusWaiver ?? null);
    }
  });
});
