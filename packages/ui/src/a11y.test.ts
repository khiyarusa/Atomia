import { describe, expect, it } from "vitest";
import { THEME_COLORS, contrastRatio, luminance, meetsAA } from "./a11y";
describe("a11y contrast", () => {
  it("computes WCAG contrast ratios", () => {
    expect(luminance("#000000")).toBe(0);
    expect(luminance("#ffffff")).toBeCloseTo(1, 5);
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 1);
    expect(contrastRatio("#000000", "#000000")).toBeCloseTo(1, 5);
  });
  it("keeps theme text and accents readable on the lab background", () => {
    expect(meetsAA(THEME_COLORS.text, THEME_COLORS.background)).toBe(true);
    expect(meetsAA(THEME_COLORS.muted, THEME_COLORS.background)).toBe(true);
    expect(meetsAA(THEME_COLORS.build, THEME_COLORS.background)).toBe(true);
    expect(meetsAA(THEME_COLORS.explore, THEME_COLORS.background)).toBe(true);
    expect(meetsAA(THEME_COLORS.react, THEME_COLORS.background)).toBe(true);
    expect(meetsAA(THEME_COLORS.success, THEME_COLORS.panel)).toBe(true);
  });
});
