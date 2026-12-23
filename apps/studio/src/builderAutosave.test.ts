// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { clearBuilderAutosave, loadBuilderAutosave, sanitizeAutosaveGraph, saveBuilderAutosave } from "./builderAutosave";

beforeEach(() => { localStorage.clear(); });

describe("builder autosave (stage 43)", () => {
  it("round-trips a valid graph and ignores empty saves", () => {
    saveBuilderAutosave({ atoms: [{ element: "O" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 }] });
    const loaded = loadBuilderAutosave();
    expect(loaded?.atoms).toHaveLength(2);
    expect(loaded?.bonds[0].order).toBe(1);
    clearBuilderAutosave();
    expect(loadBuilderAutosave()).toBeNull();
  });
  it("rejects corrupt graphs without throwing", () => {
    expect(sanitizeAutosaveGraph({ atoms: "nope", bonds: [] })).toBeNull();
    expect(sanitizeAutosaveGraph({ atoms: [{ element: "H" }], bonds: [{ a: 0, b: 5, order: 1 }] })).toBeNull();
    expect(sanitizeAutosaveGraph({ atoms: [{ element: "H" }, { element: "O" }], bonds: [{ a: 0, b: 1, order: 1, aromatic: true }] })?.bonds[0].aromatic).toBe(true);
    localStorage.setItem("atomia.builder.autosave.v1", "{broken");
    expect(loadBuilderAutosave()).toBeNull();
  });
});
