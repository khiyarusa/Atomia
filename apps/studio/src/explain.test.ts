// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { addAtom, addBond, createGraph } from "@atomia/chem";
import { recognizeCompound } from "@atomia/data";
import { explainStructure } from "./explain";

function water() {
  let graph = createGraph();
  graph = addAtom(graph, "O").graph; graph = addAtom(graph, "H").graph; graph = addAtom(graph, "H").graph;
  graph = addBond(graph, 0, 1); graph = addBond(graph, 0, 2);
  return graph;
}

describe("stage 65 plain-language explanation engine", () => {
  it("explains empty, valid curated, over-valence, unknown and charged structures honestly", () => {
    expect(explainStructure(createGraph(), null, "en")).toContain("Start with an atom");
    const waterGraph = water();
    const curated = explainStructure(waterGraph, recognizeCompound(waterGraph), "en");
    expect(curated).toContain("Water");
    expect(curated).toContain("hand-curated");
    let over = createGraph();
    for (const element of ["O", "H", "H", "H"]) over = addAtom(over, element).graph;
    for (let i = 1; i <= 3; i++) over = addBond(over, 0, i);
    expect(explainStructure(over, recognizeCompound(over), "en")).toContain("more bonds than their normal valence");
    let unknown = createGraph();
    unknown = addAtom(unknown, "Xe").graph; unknown = addAtom(unknown, "F").graph; unknown = addBond(unknown, 0, 1);
    expect(explainStructure(unknown, recognizeCompound(unknown), "en")).toContain("not in the curated list");
    let charged = createGraph();
    charged = addAtom(charged, "Na").graph;
    charged = { atoms: [{ element: "Na", charge: 1 }], bonds: [] };
    expect(explainStructure(charged, recognizeCompound(charged), "en")).toContain("Net formal charge");
  });
  it("explains a formula-only match without pretending the shape is verified", () => {
    let graph = createGraph();
    for (const element of ["C", "H", "H", "H", "H"]) graph = addAtom(graph, element).graph;
    const methane = explainStructure(graph, recognizeCompound(graph), "en");
    expect(methane).toContain("only by formula");
    expect(explainStructure(graph, recognizeCompound(graph), "fa")).toContain("فقط از روی فرمول");
  });
});
