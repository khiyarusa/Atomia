import { describe, expect, it } from "vitest";
import { formulaOfGraph, graphIsSatisfied, molarMassOfGraph, parseFormula } from "@atomia/chem";
import { graphFromSmiles } from "./smiles";
describe("SMILES subset parser", () => {
  it("builds common molecules with implicit hydrogens", () => {
    const water = graphFromSmiles("O");
    expect(formulaOfGraph(water)).toBe("H2O");
    expect(graphIsSatisfied(water)).toBe(true);
    expect(formulaOfGraph(graphFromSmiles("C"))).toBe("CH4");
    expect(formulaOfGraph(graphFromSmiles("N"))).toBe("H3N");
    expect(formulaOfGraph(graphFromSmiles("O=C=O"))).toBe("CO2");
    expect(formulaOfGraph(graphFromSmiles("C#N"))).toBe("CHN");
    expect(formulaOfGraph(graphFromSmiles("CCO"))).toBe("C2H6O");
    expect(molarMassOfGraph(graphFromSmiles("O"))).toBeCloseTo(18.015, 2);
  });
  it("handles branches, rings, charges and brackets", () => {
    expect(formulaOfGraph(graphFromSmiles("CC(=O)O"))).toBe("C2H4O2");
    expect(formulaOfGraph(graphFromSmiles("C1=CC=CC=C1"))).toBe("C6H6");
    expect(formulaOfGraph(graphFromSmiles("C1CCCCC1"))).toBe("C6H12");
    expect(formulaOfGraph(graphFromSmiles("OCC1OC(O)C(O)C(O)C1O"))).toBe("C6H12O6");
    expect(formulaOfGraph(graphFromSmiles("[NH4+]"))).toBe("H4N");
    expect(formulaOfGraph(graphFromSmiles("[C-]#[O+]"))).toBe("CO");
    expect(formulaOfGraph(graphFromSmiles("[Na+]"))).toBe("Na");
    expect(parseFormula(formulaOfGraph(graphFromSmiles("CC(N)C(=O)O")))).toEqual({ C: 3, H: 7, N: 1, O: 2 });
  });
  it("fills unsatisfied valence correction and rejects bad brackets", () => {
    const graph = graphFromSmiles("C(");
    expect(graph.atoms.length).toBeGreaterThanOrEqual(5);
    expect(() => graphFromSmiles("[Xyz+")).toThrow();
  });
});
