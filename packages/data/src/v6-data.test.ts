import { describe, expect, it } from "vitest";
import { compounds, compoundByFormula } from "./compounds";
import { reactions, findReaction } from "./reactions";
import { everydayBridges, everydayBridgeFor } from "./everyday";

describe("stage 65 hand-authored chemistry additions", () => {
  it("adds curated compounds with real structures and everyday facts", () => {
    expect(compounds.length).toBe(85);
    for (const name of ["Propane", "Butane", "Urea", "Glycerol", "Ethylene glycol", "Potassium iodide", "Sodium nitrate", "Hydrogen bromide"]) {
      const entry = compounds.find((compound) => compound.name.en === name);
      expect(entry, name).toBeTruthy();
      expect(entry!.curation).toBe("curated");
      expect(entry!.sourceNote.en.length).toBeGreaterThan(10);
      expect(entry!.funFact.fa.length).toBeGreaterThan(5);
    }
    expect(compoundByFormula("C3H8")?.name.en).toBe("Propane");
    expect(compoundByFormula("CH4N2O")?.name.en).toBe("Urea");
    expect(compoundByFormula("KI")?.name.en).toBe("Potassium iodide");
    const propane = compounds.find((compound) => compound.name.en === "Propane")!;
    expect(propane.graph.bonds.length).toBeGreaterThan(0);
  });
  it("adds balanced hand-authored reactions including safety notes", () => {
    expect(reactions.length).toBe(82);
    expect(findReaction(["Fe", "Cl2"])?.equation).toContain("FeCl3");
    expect(findReaction(["C4H10", "O2"])?.equation).toContain("CO2");
    expect(findReaction(["CO", "O2"])?.equation).toContain("CO2");
    expect(findReaction(["KI", "Cl2"])?.equation).toContain("I2");
    expect(findReaction(["KNO3"])?.equation).toContain("O2");
    expect(findReaction(["HBr", "NaOH"])?.equation).toContain("NaBr");
    expect(findReaction(["CuCl2", "NaOH"])?.equation).toContain("Cu(OH)2");
    const ammonia = findReaction(["NH4Cl", "Ca(OH)2"]);
    expect(ammonia?.equation).toContain("NH3");
    expect(ammonia?.safety.en.length).toBeGreaterThan(20);
  });
  it("links everyday bridges to real curated compounds with fa/en copy", () => {
    expect(everydayBridges.length).toBeGreaterThanOrEqual(12);
    expect(new Set(everydayBridges.map((bridge) => bridge.compoundId)).size).toBe(everydayBridges.length);
    for (const bridge of everydayBridges) {
      expect(compounds.some((compound) => compound.id === bridge.compoundId), bridge.compoundId).toBe(true);
      expect(bridge.where.en.length).toBeGreaterThan(8);
      expect(/[\u0600-\u06FF]/.test(bridge.where.fa), `${bridge.compoundId} fa`).toBe(true);
      expect(bridge.example.en.length).toBeGreaterThan(8);
      expect(/[\u0600-\u06FF]/.test(bridge.example.fa), `${bridge.compoundId} fa example`).toBe(true);
    }
    expect(everydayBridgeFor("water")?.where.en).toContain("drinking water");
    expect(everydayBridgeFor("missing-compound")).toBeUndefined();
  });
});
