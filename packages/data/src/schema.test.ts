import { describe, expect, it } from "vitest";
import { validateDatasets } from "./index";

describe("data schemas", () => {
  it("validates bundled datasets", () => {
    const datasets = validateDatasets();
    expect(datasets.elements).toHaveLength(118);
  });
});
