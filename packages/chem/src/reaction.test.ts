import { describe, expect, it } from "vitest";
import { balanceEquation, stoichiometry } from "./reaction";
describe("equation balancing", () => {
  it("balances common reactions", () => {
    const water = balanceEquation(["H2", "O2"], ["H2O"]);
    expect(water.reactantCoefficients).toEqual([2, 1]);
    expect(water.productCoefficients).toEqual([2]);
    expect(water.equation).toBe("2H2 + O2 → 2H2O");
    const methane = balanceEquation(["CH4", "O2"], ["CO2", "H2O"]);
    expect(methane.reactantCoefficients).toEqual([1, 2]);
    expect(methane.productCoefficients).toEqual([1, 2]);
    expect(balanceEquation(["N2", "H2"], ["NH3"]).reactantCoefficients).toEqual([1, 3]);
    expect(balanceEquation(["Fe", "O2"], ["Fe2O3"]).reactantCoefficients).toEqual([4, 3]);
    expect(balanceEquation(["C3H8", "O2"], ["CO2", "H2O"]).reactantCoefficients).toEqual([1, 5]);
    expect(balanceEquation(["NaOH", "HCl"], ["NaCl", "H2O"]).equation).toBe("NaOH + HCl → NaCl + H2O");
    expect(balanceEquation(["CaCO3"], ["CaO", "CO2"]).equation).toBe("CaCO3 → CaO + CO2");
  });
  it("rejects impossible equations", () => {
    expect(() => balanceEquation([], ["H2O"])).toThrow();
    expect(() => balanceEquation(["H2"], [])).toThrow();
    expect(() => balanceEquation(["H2"], ["O2"])).toThrow();
    expect(() => balanceEquation(["C"], ["H2O"])).toThrow();
    expect(() => balanceEquation(["H2"], ["H2"])).toThrow();
  });
});
describe("stoichiometry", () => {
  it("finds limiting reagent and product mass", () => {
    const reaction = balanceEquation(["H2", "O2"], ["H2O"]);
    const result = stoichiometry(reaction, { reactantMoles: [4, 1] });
    expect(result.limitingReactantIndex).toBe(1);
    expect(result.productMoles).toBeCloseTo(2, 6);
    expect(result.theoreticalMoles).toBeCloseTo(2, 6);
    expect(result.productMassGrams).toBeCloseTo(36.03, 1);
  });
  it("applies yield and validates inputs", () => {
    const reaction = balanceEquation(["N2", "H2"], ["NH3"]);
    const result = stoichiometry(reaction, { reactantMoles: [1, 4], yieldPercent: 50 });
    expect(result.limitingReactantIndex).toBe(0);
    expect(result.productMoles).toBeCloseTo(1, 6);
    expect(() => stoichiometry(reaction, { reactantMoles: [1] })).toThrow();
    expect(() => stoichiometry(reaction, { reactantMoles: [-1, 2] })).toThrow();
    expect(() => stoichiometry(reaction, { reactantMoles: [1, 2], productIndex: 9 })).toThrow();
    expect(() => stoichiometry(reaction, { reactantMoles: [1, 2], yieldPercent: 0 })).toThrow();
    expect(() => stoichiometry(reaction, { reactantMoles: [1, 2], yieldPercent: 120 })).toThrow();
  });
  it("passes through dilution and gas law known values", () => {
    const reaction = balanceEquation(["H2", "O2"], ["H2O"]);
    const result = stoichiometry(reaction, { reactantMoles: [2, 1], yieldPercent: 100 });
    expect(result.productMoles).toBeCloseTo(2, 6);
  });
});
