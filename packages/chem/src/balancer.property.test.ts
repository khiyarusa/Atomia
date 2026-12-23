import { describe, expect, it } from "vitest";
import { balanceEquation, parseFormula, stoichiometry } from "./index";
function seeded(seed: number): () => number { let value = seed >>> 0; return () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296; }; }
describe("reaction balancer properties", () => {
  it("conserves every element for 200 random reaction combinations", () => {
    const random = seeded(99);
    const species = ["H2", "O2", "N2", "H2O", "NH3", "CO2", "CO", "CH4", "C", "SO2", "SO3", "H2SO4", "NO", "NO2", "HNO3"];
    let checked = 0;
    for (let i = 0; i < 400 && checked < 200; i++) {
      const leftCount = 1 + Math.floor(random() * 2);
      const rightCount = 1 + Math.floor(random() * 2);
      const left = Array.from({ length: leftCount }, () => species[Math.floor(random() * species.length)]);
      const right = Array.from({ length: rightCount }, () => species[Math.floor(random() * species.length)]);
      let balanced;
      try { balanced = balanceEquation(left, right); } catch { continue; }
      const totals: Record<string, number> = {};
      left.forEach((formula, index) => { for (const [el, count] of Object.entries(parseFormula(formula))) totals[el] = (totals[el] ?? 0) + count * balanced.reactantCoefficients[index]; });
      right.forEach((formula, index) => { for (const [el, count] of Object.entries(parseFormula(formula))) totals[el] = (totals[el] ?? 0) - count * balanced.productCoefficients[index]; });
      for (const value of Object.values(totals)) expect(value).toBe(0);
      expect(balanced.reactantCoefficients.every((value) => value > 0)).toBe(true);
      expect(balanced.productCoefficients.every((value) => value > 0)).toBe(true);
      checked++;
    }
    expect(checked).toBeGreaterThan(100);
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
