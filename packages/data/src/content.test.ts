import { describe, expect, it } from "vitest";
import { compounds, compoundByFormula } from "./compounds";
import { findReaction, reactions } from "./reactions";
import { experiments } from "./experiments";
import { elements } from "./elements";
describe("v2 curated content", () => {
  it("matches the published v3 curated counts exactly (stage 33)", () => {
    expect(elements.length).toBe(118);
    expect(compounds.length).toBe(85);
    expect(reactions.length).toBe(82);
    expect(experiments.length).toBe(19);
    expect(compounds.every((c) => c.curation === "curated")).toBe(true);
    expect(reactions.every((r) => r.curation === "curated")).toBe(true);
    expect(compounds.every((c) => c.sourceNote.en.length > 10 && c.sourceNote.fa.length > 10)).toBe(true);
    expect(reactions.every((r) => r.sourceNote.en.length > 10 && r.sourceNote.fa.length > 10)).toBe(true);
  });
  it("keeps everyday curated examples and sources", () => {
    const baking = compounds.find((c) => c.name.en === "Baking soda");
    expect(baking).toBeTruthy();
    expect(baking?.funFact.en).toContain("pancakes");
    expect(compoundByFormula("NaHCO3")?.name.fa.length).toBeGreaterThan(0);
    expect(findReaction(["CuO", "H2SO4"])?.equation).toContain("CuSO4");
    expect(experiments.every((e) => e.curation === "curated" && Boolean(e.story) && Boolean(e.learningCheck))).toBe(true);
  });
});
