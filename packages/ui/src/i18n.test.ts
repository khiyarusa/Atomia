import { describe, expect, it } from "vitest";
import { dirFor, formatNumber, isolateLtr, t } from "./i18n";

describe("i18n", () => {
  it("returns both translations", () => {
    expect(t("build", "en")).toBe("Build a molecule");
    expect(t("build", "fa")).toBe("ساختن مولکول");
  });
  it("sets RTL for Persian and LTR for English", () => {
    expect(dirFor("fa")).toBe("rtl");
    expect(dirFor("en")).toBe("ltr");
  });
  it("localizes numbers and isolates chemical symbols", () => {
    expect(formatNumber(118, "en")).toBe("118");
    expect(formatNumber(118, "fa")).not.toBe("118");
    expect(isolateLtr("H2O")).toContain("H2O");
  });
});
