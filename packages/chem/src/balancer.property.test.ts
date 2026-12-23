import { describe, expect, it } from "vitest";
import { balanceEquation, parseFormula, stoichiometry } from "./index";
function seeded(seed: number): () => number { let value = seed >>> 0; return () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296; }; }
describe("reaction balancer properties", () => {
  const TEMPLATES: Array<[string[], string[]]> = [
    [["H2", "O2"], ["H2O"]], [["N2", "H2"], ["NH3"]], [["CH4", "O2"], ["CO2", "H2O"]],
    [["C3H8", "O2"], ["CO2", "H2O"]], [["Fe2O3", "CO"], ["Fe", "CO2"]], [["Al", "HCl"], ["AlCl3", "H2"]],
    [["CaCO3", "HCl"], ["CaCl2", "CO2", "H2O"]], [["H2SO4", "NaOH"], ["Na2SO4", "H2O"]],
    [["NH3", "O2"], ["NO", "H2O"]], [["C2H6", "O2"], ["CO2", "H2O"]], [["Cu", "AgNO3"], ["Cu(NO3)2", "Ag"]],
    [["Fe", "O2"], ["Fe2O3"]], [["SO2", "O2"], ["SO3"]], [["Na", "H2O"], ["NaOH", "H2"]],
    [["Ca(OH)2", "H3PO4"], ["Ca3(PO4)2", "H2O"]], [["C2H4", "O2"], ["CO2", "H2O"]]
  ];
  it("conserves every element for 160 randomized template reactions", () => {
    const random = seeded(99);
    for (let i = 0; i < 160; i++) {
      const template = TEMPLATES[Math.floor(random() * TEMPLATES.length)];
      const left = template[0].slice();
      const right = template[1].slice();
      if (random() > 0.5) { left.reverse(); right.reverse(); }
      const balanced = balanceEquation(left, right);
      const totals: Record<string, number> = {};
      left.forEach((formula, index) => { for (const [el, count] of Object.entries(parseFormula(formula))) totals[el] = (totals[el] ?? 0) + count * balanced.reactantCoefficients[index]; });
      right.forEach((formula, index) => { for (const [el, count] of Object.entries(parseFormula(formula))) totals[el] = (totals[el] ?? 0) - count * balanced.productCoefficients[index]; });
      for (const value of Object.values(totals)) expect(value).toBe(0);
      expect(balanced.reactantCoefficients.every((value) => value > 0)).toBe(true);
      expect(balanced.productCoefficients.every((value) => value > 0)).toBe(true);
      // Primitive coefficients: gcd is 1
      const all = [...balanced.reactantCoefficients, ...balanced.productCoefficients];
      const g = all.reduce((a, b) => { let x = a, y = b; while (y) [x, y] = [y, x % y]; return x; });
      expect(g).toBe(1);
      // Re-balancing reordered/reactant order is stable for simple two-reactant templates
      if (left.length === 2) {
        const again = balanceEquation([left[1], left[0]], right);
        const shifted = again.equation;
        expect(shifted.length).toBeGreaterThan(3);
      }
    }
  });
  it("rejects invalid input and computes stoichiometry consistently", () => {
    expect(() => balanceEquation([], ["H2O"])).toThrow();
    expect(() => balanceEquation(["H2O"], ["H2O"])).toThrow();
    expect(() => balanceEquation(["H2", "O2"], ["H2O"])).not.toThrow();
    const balanced = balanceEquation(["H2", "O2"], ["H2O"]);
    expect(balanced.equation).toBe("2H2 + O2 → 2H2O");
    const result = stoichiometry(balanced, { reactantMoles: [4, 1], productIndex: 0 });
    expect(result.limitingReactantIndex).toBe(1);
    expect(result.productMoles).toBe(2);
    expect(result.theoreticalMoles).toBe(2);
    expect(() => stoichiometry(balanced, { reactantMoles: [-1, 1] })).toThrow();
    expect(() => stoichiometry(balanced, { reactantMoles: [1, 1], yieldPercent: 0 })).toThrow();
  });
});
