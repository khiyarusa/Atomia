import { describe, expect, it } from "vitest";
import { compounds, compoundByFormula } from "./compounds";
import { reactions, findReaction } from "./reactions";
import { everydayBridges, everydayBridgeFor } from "./everyday";
import { experiments } from "./experiments";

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

describe("stage 66 mission solvability", () => {
  it("validates every chain starts unlocked and each mission unlocks only after an earlier one in the same chain", () => {
    expect(experiments.length).toBe(19);
    const chains = Array.from(new Set(experiments.map((item) => item.chain).filter((chain): chain is string => Boolean(chain))));
    for (const chain of chains) {
      const missions = experiments.filter((item) => item.chain === chain);
      expect(missions.length).toBeGreaterThan(0);
      const ids = new Set(missions.map((item) => item.id));
      const starters = missions.filter((item) => item.unlockAfter === null);
      expect(starters.length, chain).toBeGreaterThanOrEqual(1);
      for (const mission of missions) {
        if (mission.unlockAfter !== null) {
          expect(ids.has(mission.unlockAfter), `${mission.id} unlockAfter ${mission.unlockAfter}`).toBe(true);
          expect(mission.unlockAfter).not.toBe(mission.id);
        }
        expect(mission.steps.length).toBeGreaterThanOrEqual(2);
        expect(mission.steps.every((step) => step.hint.en.length > 5 && step.hint.fa.length > 3)).toBe(true);
        if (mission.learningCheck) {
          expect(mission.learningCheck.correctIndex).toBeGreaterThanOrEqual(0);
          expect(mission.learningCheck.correctIndex).toBeLessThan(mission.learningCheck.options.length);
          expect(mission.learningCheck.options.every((option) => option.en.length > 0 && option.fa.length > 0)).toBe(true);
        }
      }
      // No unlock cycles: walking unlockAfter must reach a starter.
      for (const mission of missions) {
        const seen = new Set<string>();
        let cursor: string | null = mission.unlockAfter;
        while (cursor) {
          expect(seen.has(cursor), `${chain} cycle at ${cursor}`).toBe(false);
          seen.add(cursor);
          cursor = missions.find((item) => item.id === cursor)?.unlockAfter ?? null;
        }
      }
    }
  });
});
