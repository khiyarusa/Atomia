import { describe, expect, it } from "vitest";
import { categoryLabels, electronShells, elementBySymbol, elementByZ, elements } from "./elements";
import { elementSchema } from "./index";

describe("118 elements dataset", () => {
  it("contains all 118 elements with unique numbers and symbols", () => {
    expect(elements).toHaveLength(118);
    expect(new Set(elements.map((e) => e.z)).size).toBe(118);
    expect(new Set(elements.map((e) => e.symbol)).size).toBe(118);
    expect(elements[0].z).toBe(1);
    expect(elements[117].z).toBe(118);
  });
  it("passes schema validation and has fa/en names", () => {
    for (const element of elements) {
      expect(() => elementSchema.parse(element)).not.toThrow();
      expect(element.name.en.length).toBeGreaterThan(0);
      expect(element.name.fa.length).toBeGreaterThan(0);
      expect(element.funFact.en.length).toBeGreaterThan(0);
      expect(element.funFact.fa.length).toBeGreaterThan(0);
      expect(element.discovery.fa.length).toBeGreaterThan(0);
      expect(element.shells.length).toBeGreaterThan(0);
    }
  });
  it("has key element facts", () => {
    expect(elementBySymbol("H")?.name.fa).toBe("هیدروژن");
    expect(elementByZ(8)?.name.en).toBe("Oxygen");
    expect(elementBySymbol("Fe")?.category).toBe("transition-metal");
    expect(elementBySymbol("Xx")).toBeUndefined();
    expect(elementByZ(999)).toBeUndefined();
    expect(categoryLabels["noble-gas"].fa.length).toBeGreaterThan(0);
    expect(electronShells(8)).toEqual([2, 6]);
    expect(electronShells(11)).toEqual([2, 8, 1]);
  });
});
