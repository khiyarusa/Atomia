import { describe, expect, it } from "vitest";
import { exportGalleryJson, parseGalleryJson } from "./share";
import type { SavedMolecule } from "./gallery";
const sample: SavedMolecule = { id: "mol-1", graph: { atoms: [{ element: "O" }, { element: "H" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }] }, formula: "H2O", name: { en: "Water", fa: "آب" }, savedAt: 123 };
describe("gallery sharing", () => {
  it("round-trips gallery JSON in object and array form", () => {
    const json = exportGalleryJson([sample]);
    const back = parseGalleryJson(json);
    expect(back).toHaveLength(1); expect(back[0].formula).toBe("H2O"); expect(back[0].name.fa).toBe("آب");
    expect(parseGalleryJson(JSON.stringify([sample]))).toHaveLength(1);
    expect(JSON.parse(json).schemaVersion).toBe(3);
    expect(back[0].schemaVersion).toBe(3);
  });
  it("rejects files from a newer schema version and keeps legacy files working", () => {
    expect(() => parseGalleryJson(JSON.stringify({ version: 99, items: [sample] }))).toThrow(/newer Atomia/);
    expect(parseGalleryJson(JSON.stringify({ version: 1, items: [sample] }))).toHaveLength(1);
  });
  it("filters bad entries and rejects invalid files", () => {
    const mixed = JSON.stringify({ items: [sample, { id: "bad" }, null] });
    expect(parseGalleryJson(mixed)).toHaveLength(1);
    expect(() => parseGalleryJson("not json")).toThrow();
    expect(() => parseGalleryJson("null")).toThrow();
    expect(() => parseGalleryJson("{}")).toThrow();
    expect(() => parseGalleryJson(JSON.stringify([{ id: "x" }]))).toThrow();
  });
});
