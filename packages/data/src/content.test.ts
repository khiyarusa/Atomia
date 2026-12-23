import { describe, expect, it } from "vitest";
import { compounds, compoundByFormula } from "./compounds";
import { findReaction, reactions } from "./reactions";
import { experiments } from "./experiments";
import { elements } from "./elements";
describe("content expansion", () => {
  it("adds extra curated compounds with fun facts", () => {
    const baking = compounds.find((c) => c.name.en === "Baking soda");
    expect(baking).toBeTruthy();
    expect(baking?.funFact.en).toContain("pancakes");
    expect(compounds.length).toBeGreaterThanOrEqual(500);
    expect(compoundByFormula("NaHCO3")?.name.fa.length).toBeGreaterThan(0);
  });
  it("matches the audited v1 counts exactly and labels generated data", () => {
    expect(elements.length).toBe(118);
    expect(compounds.length).toBe(933);
    expect(reactions.length).toBe(331);
    expect(experiments.length).toBe(140);
    expect(compounds.filter((c) => c.curation === "template").length).toBe(784);
    expect(reactions.filter((r) => r.curation === "template").length).toBeGreaterThan(200);
    expect(experiments.every((e) => e.curation === "template")).toBe(true);
  });
  it("adds extra reactions and quests", () => {
    expect(reactions.length).toBeGreaterThanOrEqual(280);
    expect(findReaction(["CuO", "H2SO4"])?.equation).toContain("CuSO4");
    expect(experiments.length).toBeGreaterThanOrEqual(130);
    expect(experiments.some((e) => e.id.includes("bonus") && e.unlockAfter === null)).toBe(true);
  });
});
