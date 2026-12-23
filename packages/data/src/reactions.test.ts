import { describe, expect, it } from "vitest";
import { balanceEquation, parseFormula } from "@atomia/chem";
import { findReaction, reactions, reactantFormulas } from "./reactions";
import { reactionSchema, validateDatasets } from "./index";
describe("curated reaction database", () => {
  it("has 62 hand-curated, atom- and charge-balanced reactions with names and sources", () => {
    expect(reactions.length).toBe(62);
    expect(new Set(reactions.map((r) => r.id)).size).toBe(reactions.length);
    for (const reaction of reactions) {
      expect(() => reactionSchema.parse(reaction)).not.toThrow();
      expect(reaction.curation).toBe("curated");
      expect(reaction.name.en.length).toBeGreaterThan(3);
      expect(reaction.name.fa.length).toBeGreaterThan(3);
      expect(reaction.sourceNote.en.length).toBeGreaterThan(10);
      const balanced = balanceEquation(reaction.reactants, reaction.products);
      expect(reaction.equation).toBe(balanced.equation);
      expect(reaction.equation).toContain("→");
      // independent atom balance check across both sides
      const left: Record<string, number> = {}; const right: Record<string, number> = {};
      reaction.reactants.forEach((formula, i) => {
        for (const [el, count] of Object.entries(parseFormula(formula))) left[el] = (left[el] ?? 0) + count * balanced.reactantCoefficients[i];
      });
      reaction.products.forEach((formula, i) => {
        for (const [el, count] of Object.entries(parseFormula(formula))) right[el] = (right[el] ?? 0) + count * balanced.productCoefficients[i];
      });
      expect(left).toEqual(right);
      expect(reaction.observations.length).toBeGreaterThan(0);
      expect(reaction.explanation.fa.length).toBeGreaterThan(0);
      expect(reaction.safety.en.length).toBeGreaterThan(0);
    }
  });
  it("finds reactions by reactant set in any order", () => {
    const water = findReaction(["O2", "H2"]);
    expect(water?.equation).toBe("2H2 + O2 → 2H2O");
    expect(water?.effects).toContain("flame");
    expect(water?.name.fa.length).toBeGreaterThan(0);
    expect(findReaction(["HCl", "NaOH"])?.equation).toContain("NaCl");
    expect(findReaction(["CuO", "H2SO4"])?.equation).toContain("CuSO4");
    expect(findReaction(["Unobtainium", "Water"])).toBeUndefined();
    expect(reactantFormulas()).toContain("O2");
    expect(reactantFormulas().length).toBeGreaterThan(20);
  });
  it("validates reactions together with other datasets", () => {
    expect(validateDatasets().reactions.length).toBe(62);
  });
});
