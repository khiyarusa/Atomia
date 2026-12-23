import { describe, expect, it } from "vitest";
import { balanceEquation } from "@atomia/chem";
import { findReaction, reactions, reactantFormulas } from "./reactions";
import { reactionSchema, validateDatasets } from "./index";
describe("reaction database", () => {
  it("has 200+ balanced reactions with unique ids", () => {
    expect(reactions.length).toBeGreaterThanOrEqual(200);
    expect(new Set(reactions.map((r) => r.id)).size).toBe(reactions.length);
    for (const reaction of reactions) {
      expect(() => reactionSchema.parse(reaction)).not.toThrow();
      const balanced = balanceEquation(reaction.reactants, reaction.products);
      expect(reaction.equation).toBe(balanced.equation);
      expect(reaction.equation).toContain("→");
      expect(reaction.observations.length).toBeGreaterThan(0);
      expect(reaction.explanation.fa.length).toBeGreaterThan(0);
      expect(reaction.safety.en.length).toBeGreaterThan(0);
    }
  });
  it("finds reactions by reactant set in any order", () => {
    const water = findReaction(["O2", "H2"]);
    expect(water?.equation).toBe("2H2 + O2 → 2H2O");
    expect(water?.effects).toContain("flame");
    expect(findReaction(["HCl", "NaOH"])?.equation).toContain("NaCl");
    expect(findReaction(["Unobtainium", "Water"])).toBeUndefined();
    expect(reactantFormulas()).toContain("O2");
    expect(reactantFormulas().length).toBeGreaterThan(20);
  });
  it("validates reactions together with other datasets", () => {
    expect(validateDatasets().reactions.length).toBeGreaterThanOrEqual(200);
  });
});
