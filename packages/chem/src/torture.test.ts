import { describe, expect, it } from "vitest";
import { addAtom, addBond, balanceEquation, canonicalHash, chargesConserved, createGraph, empiricalFormula, hillFormula, parseFormula } from "./index";

function seeded(seed: number): () => number {
  let value = seed >>> 0;
  return () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296; };
}

describe("hostile fuzzing — formulas, graphs and balancer", () => {
  it("never hangs or crashes on 400 random formula strings", () => {
    const random = seeded(2026);
    const alphabet = "ABC012()abc+- #";
    for (let i = 0; i < 400; i++) {
      const length = Math.floor(random() * 12);
      let text = "";
      for (let j = 0; j < length; j++) text += alphabet[Math.floor(random() * alphabet.length)];
      try {
        const counts = parseFormula(text);
        for (const value of Object.values(counts)) expect(Number.isInteger(value) && value > 0).toBe(true);
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
      }
    }
  });

  it("round-trips Hill formulas and empirical formulas on random compositions", () => {
    const random = seeded(77);
    const pool = ["H", "C", "N", "O", "Na", "Cl", "S"];
    for (let i = 0; i < 150; i++) {
      const counts: Record<string, number> = {};
      for (const element of pool) if (random() > 0.55) counts[element] = 1 + Math.floor(random() * 12);
      if (Object.keys(counts).length === 0) counts.H = 2;
      const formula = hillFormula(counts);
      expect(parseFormula(formula)).toEqual(counts);
      expect(parseFormula(hillFormula(parseFormula(formula)))).toEqual(counts);
      const empirical = empiricalFormula(counts);
      expect(Object.keys(parseFormula(empirical)).length).toBeGreaterThan(0);
    }
    expect(parseFormula("Ca(OH)2")).toEqual({ Ca: 1, O: 2, H: 2 });
    expect(parseFormula("Al2(SO4)3")).toEqual({ Al: 2, S: 3, O: 12 });
    expect(() => parseFormula("")).toThrow();
    expect(() => parseFormula("H0")).toThrow();
    expect(() => parseFormula("(OH")).toThrow();
    expect(() => parseFormula("OH)")).toThrow();
    expect(() => parseFormula("h2o")).toThrow();
  });

  it("keeps canonical graph hashes invariant under random atom relabelling", () => {
    const random = seeded(404);
    for (let round = 0; round < 40; round++) {
      const count = 4 + Math.floor(random() * 4);
      const elements = ["H", "C", "N", "O", "Cl"];
      let graph = createGraph();
      for (let i = 0; i < count; i++) graph = addAtom(graph, elements[Math.floor(random() * elements.length)]).graph;
      const seen = new Set<string>();
      for (let c = 0; c < count - 1; c++) {
        const a = Math.floor(random() * count); const b = Math.floor(random() * count);
        if (a === b) continue;
        const key = `${Math.min(a, b)}-${Math.max(a, b)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        graph = addBond(graph, a, b, random() > 0.8 ? 2 : 1);
      }
      const original = canonicalHash(graph);
      // Random permutation of atom indices.
      const permutation = Array.from({ length: count }, (_, i) => i);
      for (let i = count - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [permutation[i], permutation[j]] = [permutation[j], permutation[i]]; }
      const legacyToNew = new Map(permutation.map((oldIndex, newIndex) => [oldIndex, newIndex]));
      let permuted = createGraph();
      for (const newIndex of permutation) permuted = addAtom(permuted, graph.atoms[newIndex].element).graph;
      for (const bond of graph.bonds) permuted = addBond(permuted, legacyToNew.get(bond.a)!, legacyToNew.get(bond.b)!, bond.order);
      expect(canonicalHash(permuted)).toBe(original);
      // Reversing the endpoint direction of every bond must not change the hash (found by Stage 37 E2E).
      let reversed = createGraph();
      reversed = addAtom(reversed, "O").graph;
      reversed = addAtom(reversed, "H").graph;
      reversed = addAtom(reversed, "H").graph;
      reversed = addBond(reversed, 1, 0, 1);
      reversed = addBond(reversed, 2, 0, 1);
      let forward = createGraph();
      forward = addAtom(forward, "O").graph;
      forward = addAtom(forward, "H").graph;
      forward = addAtom(forward, "H").graph;
      forward = addBond(forward, 0, 1, 1);
      forward = addBond(forward, 0, 2, 1);
      expect(canonicalHash(reversed)).toBe(canonicalHash(forward));
    }
  });

  it("conserves atoms and charge for random balanced equations and rejects impossible ones", () => {
    const random = seeded(9001);
    const pairs: Array<[string[], string[]]> = [
      [["H2", "O2"], ["H2O"]], [["CH4", "O2"], ["CO2", "H2O"]], [["N2", "H2"], ["NH3"]],
      [["Fe", "O2"], ["Fe2O3"]], [["C3H8", "O2"], ["CO2", "H2O"]], [["Al", "HCl"], ["AlCl3", "H2"]],
      [["CaCO3"], ["CaO", "CO2"]], [["NaOH", "H2SO4"], ["Na2SO4", "H2O"]], [["NH3", "O2"], ["NO", "H2O"]]
    ];
    for (let i = 0; i < 100; i++) {
      const [reactants, products] = pairs[Math.floor(random() * pairs.length)];
      const balanced = balanceEquation(reactants, products);
      const left: Record<string, number> = {}; const right: Record<string, number> = {};
      balanced.reactants.forEach((formula, index) => { for (const [el, count] of Object.entries(parseFormula(formula))) left[el] = (left[el] ?? 0) + count * balanced.reactantCoefficients[index]; });
      balanced.products.forEach((formula, index) => { for (const [el, count] of Object.entries(parseFormula(formula))) right[el] = (right[el] ?? 0) + count * balanced.productCoefficients[index]; });
      expect(left).toEqual(right);
      expect(balanced.reactantCoefficients.every((c) => Number.isInteger(c) && c > 0)).toBe(true);
      expect(balanced.productCoefficients.every((c) => Number.isInteger(c) && c > 0)).toBe(true);
    }
    const randomCharges = () => Array.from({ length: 3 }, () => Math.floor(random() * 5) - 2);
    const leftCharges = randomCharges(); const rightCharges = leftCharges.slice();
    expect(chargesConserved(leftCharges, rightCharges)).toBe(true);
    rightCharges[0] += 1;
    expect(chargesConserved(leftCharges, rightCharges)).toBe(false);
    expect(() => balanceEquation(["H2"], ["H2"])).toThrow();
    expect(() => balanceEquation(["C"], ["H2O"])).toThrow();
  });
});
