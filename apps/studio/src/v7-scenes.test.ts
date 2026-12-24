// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { compoundByFormula } from "@atomia/data";
import { SCENE_MANIFESTS, censusMeetsManifest, moleculeCensus } from "./sceneManifests";
import { currentCensus, reportCensus } from "./sceneCensus";
import { graphToVisual, formulaOrSymbolVisual } from "./moleculeVisual";
import { HERO_SCENE_IDS, missingHeroManifests } from "./heroScenes";

beforeEach(() => { delete (window as unknown as { __ATOMIA_CENSUS__?: unknown }).__ATOMIA_CENSUS__; });
afterEach(() => { delete (window as unknown as { __ATOMIA_CENSUS__?: unknown }).__ATOMIA_CENSUS__; });

describe("stage 74 hero scene manifests and live census hook (plan §3.1, §5.3)", () => {
  it("every hero scene has a manifest with tiers, camera preset and a documented waiver", () => {
    expect(missingHeroManifests()).toEqual([]);
    for (const id of HERO_SCENE_IDS) {
      const m = SCENE_MANIFESTS[id];
      expect(m.scene).toBe(id);
      expect(m.cameraPreset.length).toBeGreaterThan(0);
      expect(m.tierDefaults).toEqual(["low", "medium", "high", "ultra"]);
      expect(m.environment.length).toBeGreaterThan(0);
      expect(m.animation.length).toBeGreaterThan(0);
      if (m.censusWaiver) expect(m.censusWaiver.length).toBeGreaterThan(20);
    }
  });

  it("chemical hero scenes meet census minimums (8 atoms, 3 elements, 5 bonds, labels, environment, lights)", () => {
    const examples: Record<string, string> = { home: "C2H6O", gallery: "C8H10N4O2", builder: "C2H6O", quiz: "C8H10N4O2" };
    for (const [scene, formula] of Object.entries(examples)) {
      const compound = compoundByFormula(formula);
      expect(compound).toBeTruthy();
      const census = moleculeCensus(scene, graphToVisual(compound!.graph), { tier: "high" });
      expect(censusMeetsManifest(SCENE_MANIFESTS[scene], census)).toBe(true);
      expect(census.atoms).toBeGreaterThanOrEqual(SCENE_MANIFESTS[scene].min.atoms);
      expect(census.elements).toBeGreaterThanOrEqual(SCENE_MANIFESTS[scene].min.elements);
      expect(census.bonds).toBeGreaterThanOrEqual(SCENE_MANIFESTS[scene].min.bonds);
    }
  });

  it("waived scenes still report real particle/label content and are honest about the waiver", () => {
    const quest = SCENE_MANIFESTS.quests;
    expect(quest.censusWaiver).toMatch(/H2O/);
    const preview = formulaOrSymbolVisual("H2O", true);
    expect(preview).toBeTruthy();
    const census = moleculeCensus("quests", preview!.visual, { tier: "medium" });
    expect(census.atoms).toBe(3);
    expect(census.bonds).toBe(2);
    expect(census.labels).toBe(3);
    expect(censusMeetsManifest(quest, census)).toBe(true);
    expect(SCENE_MANIFESTS["periodic-detail"].censusWaiver).toMatch(/nucleus/i);
    expect(SCENE_MANIFESTS.reactions.censusWaiver).toMatch(/Glassware/i);
  });

  it("live census hook records the active scene for CI comparison", () => {
    expect(currentCensus()).toBeNull();
    reportCensus({ scene: "home", tier: "high", atoms: 11, elements: 3, bonds: 8, labels: 11, particles: 2, props: 6, lights: 4 });
    expect(currentCensus()?.scene).toBe("home");
    expect((window as unknown as { __ATOMIA_CENSUS__?: { home?: { atoms?: number } } }).__ATOMIA_CENSUS__?.home?.atoms).toBe(11);
  });
});
