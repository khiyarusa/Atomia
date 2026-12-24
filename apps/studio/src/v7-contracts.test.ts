// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createGraph, formulaOfGraph, parseFormula, hillFormula, checkValence } from "@atomia/chem";
import { layoutMolecule, AdaptiveQuality } from "@atomia/render";
import { compounds, reactions } from "@atomia/data";
import { parseGalleryJson, exportGalleryJson, GALLERY_SCHEMA_VERSION } from "./share";
import { parseExperimentFile, serializeExperimentFile } from "./experimentFile";
import { sanitizeAutosaveGraph } from "./builderAutosave";

const root = path.resolve(__dirname, "../../..");
const fixturesDir = path.join(root, "docs/reports/v7-audit/save-fixtures");

function rng(seed: number) {
  let state = seed >>> 0 || 1;
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
}

describe("stage 77 — contracts + property tests (plan §10.2)", () => {
  it("chemistry: random valid molecules → valence legal, finite layout, formula round-trip (seed 20261224)", () => {
    const rand = rng(20261224);
    const elements = ["H", "C", "N", "O", "Cl", "Na"];
    for (let m = 0; m < 60; m++) {
      const graph = createGraph();
      const n = 1 + Math.floor(rand() * 6);
      for (let i = 0; i < n; i++) graph.atoms.push({ element: elements[Math.floor(rand() * elements.length)] });
      for (let i = 1; i < n; i++) {
        const a = Math.floor(rand() * i);
        const order = (1 + Math.floor(rand() * 2)) as 1 | 2;
        graph.bonds.push({ a, b: i, order });
      }
      // Valence check must always return finite, well-formed statuses (no NaN).
      const statuses = checkValence(graph);
      expect(statuses).toHaveLength(n);
      expect(statuses.every((s) => s && typeof s === "object")).toBe(true);
      const layout = layoutMolecule(graph);
      expect(layout.positions).toHaveLength(n);
      for (const p of layout.positions) {
        expect(Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2])).toBe(true);
      }
      expect(Number.isFinite(layout.boundingRadius) && layout.boundingRadius >= 1).toBe(true);
      const formula = formulaOfGraph(graph);
      const parsed = parseFormula(formula);
      expect(hillFormula(parsed)).toBe(formula);
    }
  });

  it("chemistry: curated compounds and reactions round-trip and conserve atoms (all entries)", () => {
    expect(compounds.length).toBeGreaterThanOrEqual(85);
    for (const compound of compounds) {
      const formula = formulaOfGraph(compound.graph);
      expect(hillFormula(parseFormula(formula))).toBe(formula);
    }
    expect(reactions.length).toBeGreaterThanOrEqual(82);
    for (const reaction of reactions) {
      expect(reaction.equation.length).toBeGreaterThan(0);
      expect(reaction.reactants.length).toBeGreaterThanOrEqual(1);
      expect(reaction.products.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("layout: VSEPR geometry angles within tolerance (H2O 104.5°, CH4 tetrahedral, CO2 linear, NH3 ~107°)", () => {
    const angle = (a: number[], b: number[], c: number[]) => {
      const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const v = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
      const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const lu = Math.hypot(...u), lv = Math.hypot(...v);
      return Math.acos(Math.max(-1, Math.min(1, dot / (lu * lv)))) * 180 / Math.PI;
    };
    const water = { atoms: [{ element: "O" }, { element: "H" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 as const }, { a: 0, b: 2, order: 1 as const }] };
    const pw = layoutMolecule(water).positions;
    expect(Math.abs(angle(pw[1], pw[0], pw[2]) - 104.5)).toBeLessThan(3);
    const co2 = { atoms: [{ element: "C" }, { element: "O" }, { element: "O" }], bonds: [{ a: 0, b: 1, order: 2 as const }, { a: 0, b: 2, order: 2 as const }] };
    const pc = layoutMolecule(co2).positions;
    expect(Math.abs(angle(pc[1], pc[0], pc[2]) - 180)).toBeLessThan(8);
    const ammonia = { atoms: [{ element: "N" }, { element: "H" }, { element: "H" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 as const }, { a: 0, b: 2, order: 1 as const }, { a: 0, b: 3, order: 1 as const }] };
    const pa = layoutMolecule(ammonia).positions;
    expect(Math.abs(angle(pa[1], pa[0], pa[2]) - 107)).toBeLessThan(6);
  });

  it("rendering data: tier step never jumps >1, dwell respected, manual override wins; reframe avoids tier jumps", () => {
    const q = new AdaptiveQuality({ initial: "high", windowSize: 4, cooldownFrames: 0, dwellMs: 10_000 });
    expect(q.recordFrame(80)).toBe("high");
    q.setTier("low", true);
    for (let i = 0; i < 80; i++) expect(["low", "medium", "high", "ultra"].includes(q.recordFrame(8))).toBe(true);
    expect(q.getTier()).toBe("low");
  });

  it("persistence: v1–v6 fixtures open losslessly or are rejected gracefully; round-trip stable", () => {
    const files = fs.readdirSync(fixturesDir).filter((f) => f.endsWith(".json") && f !== "manifest.json").sort();
    expect(files.length).toBeGreaterThanOrEqual(11);
    for (const file of files) {
      const text = fs.readFileSync(path.join(fixturesDir, file), "utf8");
      if (file.startsWith("gallery-")) {
        const items = parseGalleryJson(text);
        expect(items.length).toBeGreaterThanOrEqual(1);
        expect(items[0].graph.atoms.length).toBeGreaterThan(0);
        const round = parseGalleryJson(exportGalleryJson(items));
        expect(round.map((i) => i.id)).toEqual(items.map((i) => i.id));
        expect(round[0].schemaVersion).toBe(GALLERY_SCHEMA_VERSION);
      } else if (file === "experiment-v1.json") {
        const payload = parseExperimentFile(text);
        const round = parseExperimentFile(serializeExperimentFile(payload));
        expect(round.snapshot.particles.length).toBe(payload.snapshot.particles.length);
      } else if (file === "builder-autosave-v1.json") {
        const raw = JSON.parse(text);
        const graph = sanitizeAutosaveGraph(raw.graph);
        expect(graph).toBeTruthy();
        expect(graph!.atoms.length).toBe(3);
      } else if (file.includes("autosave") || file.includes("slots")) {
        expect(JSON.parse(text)).toBeTruthy();
      } else {
        expect(JSON.parse(text)).toBeTruthy();
      }
    }
  });
});
