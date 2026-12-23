successfully downloaded text file (SHA: 326886afcbc3065074efb619f55cfe1ee2419608)
import { describe, expect, it } from "vitest";
import { compoundByFormula } from "./compounds";
import { findReaction, reactions } from "./reactions";
import { experiments } from "./experiments";
import { compounds } from "./compounds";
describe("content expansion", () => {
  it("adds extra curated compounds with fun facts", () => {
    const baking = compounds.find((c) => c.name.en === "Baking soda");
    expect(baking).toBeTruthy();
    expect(baking?.funFact.en).toContain("pancakes");
    expect(compounds.length).toBeGreaterThanOrEqual(500);
    expect(compoundByFormula("NaHCO3")?.name.fa.length).toBeGreaterThan(0);
  });
  it("adds extra reactions and quests", () => {
    expect(reactions.length).toBeGreaterThanOrEqual(280);
    expect(findReaction(["CuO", "H2SO4"])?.equation).toContain("CuSO4");
    expect(experiments.length).toBeGreaterThanOrEqual(130);
    expect(experiments.some((e) => e.id.includes("bonus") && e.unlockAfter === null)).toBe(true);
  });
});
