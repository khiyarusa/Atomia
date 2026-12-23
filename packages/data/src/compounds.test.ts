import { describe, expect, it } from "vitest";
import { addAtom, addBond, createGraph } from "@atomia/chem";
import { compounds, compoundByFormula, compoundCategoryLabels, recognizeCompound } from "./compounds";
import { compoundSchema, validateDatasets } from "./index";
describe("compound database", () => {
  it("has 500+ compounds with unique ids and valid schemas", () => {
    expect(compounds.length).toBeGreaterThanOrEqual(500);
    expect(new Set(compounds.map((c) => c.id)).size).toBe(compounds.length);
    for (const compound of compounds) expect(() => compoundSchema.parse(compound)).not.toThrow();
  });
  it("validates all datasets together", () => {
    expect(validateDatasets().compounds.length).toBeGreaterThanOrEqual(500);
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
    expect(compoundByFormula("C6H12O6")?.name.en).toBeTruthy();
    expect(recognizeCompound(createGraph())).toBeNull();
    expect(compoundByFormula("not-a-formula")).toBeUndefined();
    expect(recognizeCompound(addAtom(createGraph(), "Og").graph)).toBeNull();
    expect(compoundCategoryLabels["ionic-salt"].fa.length).toBeGreaterThan(0);
  });
});
