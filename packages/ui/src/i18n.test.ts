import { describe, expect, it } from "vitest";
import { allStrings, dirFor, formatNumber, isolateLtr, t } from "./i18n";
describe("i18n", () => {
  it("returns both translations", () => {
    expect(t("build", "en")).toBe("Build a molecule");
    expect(t("build", "fa")).toBe("ساختن مولکول");
  });
  it("sets RTL for Persian and LTR for English", () => {
    expect(dirFor("fa")).toBe("rtl"); expect(dirFor("en")).toBe("ltr");
  });
  it("localizes numbers and isolates chemical symbols", () => {
    expect(formatNumber(118, "en")).toBe("118");
    expect(formatNumber(118, "fa")).not.toBe("118");
    expect(isolateLtr("H2O")).toContain("H2O");
  });
  it("has fa/en parity for every UI string", () => {
    const entries = allStrings();
    expect(entries.length).toBeGreaterThan(100);
    for (const entry of entries) {
      expect(entry.en.trim().length, entry.key).toBeGreaterThan(0);
      expect(entry.fa.trim().length, entry.key).toBeGreaterThan(0);
      expect(/[\u0600-\u06FF]/.test(entry.fa), `Persian script in ${entry.key}`).toBe(true);
      const placeholdersEn = (entry.en.match(/\{\w+\}/g) ?? []).sort();
      const placeholdersFa = (entry.fa.match(/\{\w+\}/g) ?? []).sort();
      expect(placeholdersFa, entry.key).toEqual(placeholdersEn);
    }
  });
});
