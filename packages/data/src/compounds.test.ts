import { describe, expect, it } from "vitest";
import { addAtom, addBond, bondOrderSum, createGraph, netFormalCharge, targetValence } from "@atomia/chem";
import { compounds, compoundByFormula, compoundsByFormula, compoundCategoryLabels, recognizeCompound } from "./compounds";
import { compoundSchema, validateDatasets } from "./index";
const EXPANDED_MAX: Record<string, number> = { S: 6, P: 5, Cl: 7, N: 4 };
describe("curated compound database", () => {
  it("has 85 hand-curated compounds with unique ids, sources and valid schemas", () => {
    expect(compounds.length).toBe(85);
    expect(new Set(compounds.map((c) => c.id)).size).toBe(compounds.length);
    for (const compound of compounds) {
      expect(() => compoundSchema.parse(compound)).not.toThrow();
      expect(compound.curation).toBe("curated");
      expect(compound.sourceNote.en.length).toBeGreaterThan(10);
      expect(compound.sourceNote.fa.length).toBeGreaterThan(10);
      expect(compound.funFact.fa.length).toBeGreaterThan(5);
      expect(Object.keys(compound.properties).length, `${compound.name.en} properties`).toBeGreaterThan(0);
      expect(compound.uses.length, `${compound.name.en} uses`).toBeGreaterThan(0);
      expect(compound.hazards.length, `${compound.name.en} hazards`).toBeGreaterThan(0);
      expect(compound.uses.every((entry) => entry.en.trim().length > 0 && entry.fa.trim().length > 0)).toBe(true);
      expect(compound.hazards.every((entry) => entry.en.trim().length > 0 && entry.fa.trim().length > 0)).toBe(true);
    }
  });
  it("validates all datasets together", () => {
    expect(validateDatasets().compounds.length).toBe(85);
  });
  it("balances formal charge and valence for structured molecules", () => {
    for (const compound of compounds) {
      expect(netFormalCharge(compound.graph), `${compound.name.en} charge`).toBe(0);
      if (compound.graph.bonds.length === 0) continue;
      for (let i = 0; i < compound.graph.atoms.length; i++) {
        const atom = compound.graph.atoms[i];
        const actual = bondOrderSum(compound.graph, i);
        const max = EXPANDED_MAX[atom.element] ?? targetValence(atom.element, atom.charge ?? 0);
        expect(actual, `${compound.name.en} atom ${i} ${atom.element}`).toBeLessThanOrEqual(max);
        expect(actual, `${compound.name.en} atom ${i} ${atom.element}`).toBeGreaterThan(0);
      }
    }
  });
  it("recognizes water by exact structure and by formula", () => {
    let water = createGraph();
    water = addAtom(water, "O").graph; water = addAtom(water, "H").graph; water = addAtom(water, "H").graph;
    water = addBond(water, 0, 1); water = addBond(water, 0, 2);
    const match = recognizeCompound(water);
    expect(match?.match).toBe("structure");
    expect(match?.compound.name.fa).toBe("آب");
    expect(compoundByFormula("H2O")?.name.en).toBe("Water");
  });
  it("recognizes methane, ethanol, glucose and caffeine", () => {
    let methane = addAtom(createGraph(), "C").graph;
    for (let i = 1; i <= 4; i++) methane = addAtom(methane, "H").graph;
    for (let i = 1; i <= 4; i++) methane = addBond(methane, 0, i);
    expect(recognizeCompound(methane)?.compound.name.en).toBe("Methane");
    let ethanol = createGraph();
    for (const el of ["C", "C", "O", "H", "H", "H", "H", "H", "H"]) ethanol = addAtom(ethanol, el).graph;
    ethanol = addBond(ethanol, 0, 1); ethanol = addBond(ethanol, 1, 2);
    ethanol = addBond(ethanol, 0, 3); ethanol = addBond(ethanol, 0, 4); ethanol = addBond(ethanol, 0, 5);
    ethanol = addBond(ethanol, 1, 6); ethanol = addBond(ethanol, 1, 7); ethanol = addBond(ethanol, 2, 8);
    expect(recognizeCompound(ethanol)?.compound.name.en.toLowerCase()).toContain("ethanol");
    expect(compoundByFormula("C8H10N4O2")?.name.en).toBe("Caffeine");
    expect(compoundByFormula("C6H12O6")?.name.en).toBe("Glucose");
    expect(recognizeCompound(createGraph())).toBeNull();
    expect(compoundByFormula("not-a-formula")).toBeUndefined();
    expect(recognizeCompound(addAtom(createGraph(), "Og").graph)).toBeNull();
    expect(compoundCategoryLabels["ionic-salt"].fa.length).toBeGreaterThan(0);
  });
  it("distinguishes isomers by structure and reports ambiguity honestly by formula", () => {
    const ethanol = compoundByFormula("C2H6O");
    expect(ethanol?.name.en.toLowerCase()).toContain("ethanol");
    const dme = compounds.find((item) => item.name.en === "Dimethyl ether");
    expect(dme).toBeTruthy();
    expect(dme?.graph.atoms.length).toBe(ethanol?.graph.atoms.length);
    expect(recognizeCompound(dme!.graph)?.match).toBe("structure");
    expect(recognizeCompound(dme!.graph)?.compound.name.en).toBe("Dimethyl ether");
    let sameFormulaGraph = createGraph();
    for (const element of ["C", "C", "O", "H", "H", "H", "H", "H", "H"]) sameFormulaGraph = addAtom(sameFormulaGraph, element).graph;
    sameFormulaGraph = addBond(sameFormulaGraph, 0, 1);
    sameFormulaGraph = addBond(sameFormulaGraph, 1, 2);
    const ambiguous = recognizeCompound(sameFormulaGraph);
    expect(ambiguous?.match).toBe("formula");
    expect(ambiguous?.formulaMatches?.length).toBe(2);
    expect(ambiguous?.formulaMatches?.map((item) => item.name.en).sort()).toEqual(["Dimethyl ether", "Ethanol"]);
    expect(compoundsByFormula("C6H12O6").length).toBe(2);
  });
});
