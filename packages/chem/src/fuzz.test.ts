import { describe, expect, it } from "vitest";
import { balanceEquation, addAtom, addBond, canonicalHash, checkValence, createGraph, empiricalFormula, formulaOfGraph, hillFormula, humanizeError, humanizeMessage, parseFormula, removeAtom, type BondOrder } from "./index";
function rng(seed: number): () => number { let value = seed >>> 0; return () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296; }; }
describe("errors", () => {
  it("maps engine errors to plain fa/en messages", () => {
    expect(humanizeError(new Error("These atoms are already bonded."), "en")).toContain("already bonded");
    expect(humanizeError(new Error("These atoms are already bonded."), "fa")).toContain("پیوند");
    expect(humanizeError(new Error("Unknown element: Zz"), "en")).toContain("symbol");
    expect(humanizeError(new Error("Volume must be greater than zero."), "en")).toContain("Volume");
    expect(humanizeError(new Error("This equation cannot be balanced with whole numbers."), "fa")).toContain("موازنه");
    expect(humanizeError(new Error("mystery"), "en")).toContain("try again");
    expect(humanizeError(undefined, "fa")).toContain("مشکلی");
    expect(humanizeMessage("An atom cannot bond with itself.").fa).toContain("خودش");
    expect(humanizeMessage(new Error("Yield must be between 0 and 100 percent.")).en).toContain("Yield");
  });
});
describe("chem fuzz invariants", () => {
  it("keeps random graph operations finite and deterministic", () => {
    const random = rng(42); const elements = ["H", "C", "N", "O", "Cl", "Na"];
    for (let trial = 0; trial < 120; trial++) {
      let graph = createGraph(); const atomCount = 1 + Math.floor(random() * 7);
      for (let i = 0; i < atomCount; i++) graph = addAtom(graph, elements[Math.floor(random() * elements.length)], random() > 0.85 ? 1 : 0).graph;
      for (let i = 0; i < atomCount; i++) for (let j = i + 1; j < atomCount; j++) if (random() < 0.28) {
        try { graph = addBond(graph, i, j, (1 + Math.floor(random() * 3)) as BondOrder); } catch { /* expected for duplicates */ }
      }
      const hashA = canonicalHash(graph); const hashB = canonicalHash(graph);
      expect(hashA).toBe(hashB); expect(hashA).toMatch(/^[0-9a-f]{8}$/);
      expect(formulaOfGraph(graph).length).toBeGreaterThan(0);
      expect(checkValence(graph)).toHaveLength(graph.atoms.length);
      for (const status of checkValence(graph)) { expect(Number.isFinite(status.expected)).toBe(true); expect(Number.isFinite(status.actual)).toBe(true); }
      const trimmed = removeAtom(graph, Math.floor(random() * graph.atoms.length));
      expect(trimmed.atoms.length).toBe(graph.atoms.length - 1);
      expect(trimmed.bonds.every((bond) => bond.a >= 0 && bond.a < trimmed.atoms.length && bond.b >= 0 && bond.b < trimmed.atoms.length)).toBe(true);
      expect(typeof empiricalFormula(parseFormula(formulaOfGraph(graph)))).toBe("string");
    }
  });
  it("round-trips random formulas through Hill notation and parser", () => {
    const random = rng(7); const symbols = ["H", "C", "N", "O", "Na", "Cl", "S", "Ca"];
    for (let trial = 0; trial < 150; trial++) {
      const counts: Record<string, number> = {}; const elementCount = 1 + Math.floor(random() * 4);
      for (let i = 0; i < elementCount; i++) counts[symbols[Math.floor(random() * symbols.length)]] = 1 + Math.floor(random() * 8);
      const formula = hillFormula(counts);
      expect(parseFormula(formula)).toEqual(counts);
      expect(() => parseFormula(formula + "(")).toThrow();
    }
  });
  it("balances random reaction templates with exact atom conservation", () => {
    const random = rng(99);
    const templates: Array<[string[], string[]]> = [
      [["H2","O2"],["H2O"]],[["CH4","O2"],["CO2","H2O"]],[["N2","H2"],["NH3"]],[["C3H8","O2"],["CO2","H2O"]],
      [["Fe","O2"],["Fe2O3"]],[["CaCO3"],["CaO","CO2"]],[["Zn","HCl"],["ZnCl2","H2"]],[["AgNO3","NaCl"],["AgCl","NaNO3"]],
      [["KClO3"],["KCl","O2"]],[["C2H6O","O2"],["CO2","H2O"]]
    ];
    for (let trial = 0; trial < 60; trial++) {
      const [reactants, products] = templates[Math.floor(random() * templates.length)];
      const balanced = balanceEquation(reactants, products);
      expect(balanced.reactantCoefficients.every((c) => Number.isInteger(c) && c > 0)).toBe(true);
      expect(balanced.productCoefficients.every((c) => Number.isInteger(c) && c > 0)).toBe(true);
      const left: Record<string, number> = {}; const right: Record<string, number> = {};
      reactants.forEach((formula, i) => { const counts = parseFormula(formula); for (const [el, n] of Object.entries(counts)) left[el] = (left[el] ?? 0) + n * balanced.reactantCoefficients[i]; });
      products.forEach((formula, i) => { const counts = parseFormula(formula); for (const [el, n] of Object.entries(counts)) right[el] = (right[el] ?? 0) + n * balanced.productCoefficients[i]; });
      expect(right).toEqual(left);
    }
    expect(() => balanceEquation(["Na"], ["Cl2"])).toThrow();
    expect(humanizeError(new Error("These atoms are already bonded."), "fa").length).toBeGreaterThan(5);
  });
});
