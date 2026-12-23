import { describe, expect, it } from "vitest";
import {
  addAtom, addBond, atomicMass, createGraph, empiricalFormula, formulaOfGraph,
  hillFormula, massFromMoles, molarMass, molarMassOfFormula, molarMassOfGraph,
  parseFormula, percentComposition
} from "./index";

describe("formula parsing", () => {
  it("parses simple and grouped formulas", () => {
    expect(parseFormula("H2O")).toEqual({ H: 2, O: 1 });
    expect(parseFormula("Ca(OH)2")).toEqual({ Ca: 1, O: 2, H: 2 });
    expect(parseFormula("Fe2(SO4)3")).toEqual({ Fe: 2, S: 3, O: 12 });
    expect(parseFormula("NaCl")).toEqual({ Na: 1, Cl: 1 });
    expect(parseFormula("C6H12O6")).toEqual({ C: 6, H: 12, O: 6 });
    expect(parseFormula("Mg3(PO4)2")).toEqual({ Mg: 3, P: 2, O: 8 });
  });

  it("rejects bad formulas", () => {
    expect(() => parseFormula("")).toThrow();
    expect(() => parseFormula("h2o")).toThrow();
    expect(() => parseFormula("H2O)")).toThrow();
    expect(() => parseFormula("(H2O")).toThrow();
    expect(() => parseFormula("H0")).toThrow();
    expect(() => parseFormula("H2O!")).toThrow();
    expect(() => parseFormula("()")).toThrow();
    expect(() => parseFormula("2H")).toThrow();
  });
});

describe("Hill notation and composition", () => {
  it("writes Hill formulas", () => {
    expect(hillFormula({ O: 1, H: 2 })).toBe("H2O");
    expect(hillFormula({ C: 1, H: 4 })).toBe("CH4");
    expect(hillFormula({ C: 6, H: 12, O: 6 })).toBe("C6H12O6");
    expect(hillFormula({ O: 2, N: 2 })).toBe("N2O2");
    expect(hillFormula({ C: 1, Cl: 2 })).toBe("CCl2");
    expect(hillFormula({})).toBe("");
    expect(hillFormula({ H: 0 })).toBe("");
  });

  it("derives formula from graph", () => {
    let g = createGraph();
    g = addAtom(g, "O").graph;
    g = addAtom(g, "H").graph;
    g = addAtom(g, "H").graph;
    g = addBond(g, 0, 1);
    g = addBond(g, 0, 2);
    expect(formulaOfGraph(g)).toBe("H2O");
    expect(formulaOfGraph(createGraph())).toBe("");
  });

  it("reduces empirical formulas", () => {
    expect(empiricalFormula({ C: 6, H: 12, O: 6 })).toBe("CH2O");
    expect(empiricalFormula({ H: 2, O: 2 })).toBe("HO");
    expect(empiricalFormula({ C: 2, H: 6 })).toBe("CH3");
    expect(empiricalFormula({})).toBe("");
    expect(empiricalFormula({ C: 0 })).toBe("");
  });
});

describe("mass calculations", () => {
  it("computes molar mass and percentages", () => {
    expect(atomicMass("H")).toBeCloseTo(1.008);
    expect(() => atomicMass("Xx")).toThrow();
    const water = molarMass({ H: 2, O: 1 });
    expect(water).toBeCloseTo(18.015, 2);
    expect(molarMassOfFormula("CO2")).toBeCloseTo(44.009, 2);
    let g = createGraph();
    g = addAtom(g, "O").graph;
    g = addAtom(g, "H").graph;
    g = addAtom(g, "H").graph;
    expect(molarMassOfGraph(g)).toBeCloseTo(18.015, 2);
    expect(molarMassOfGraph(createGraph())).toBe(0);
    const percentages = percentComposition({ H: 2, O: 1 });
    expect(percentages.H + percentages.O).toBeCloseTo(100, 6);
    expect(percentages.H).toBeCloseTo(11.19, 1);
    expect(percentComposition({})).toEqual({});
    expect(massFromMoles({ H: 2, O: 1 }, 2)).toBeCloseTo(36.03, 2);
  });
});
