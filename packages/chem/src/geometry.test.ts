import { describe, expect, it } from "vitest";
import { addAtom, addBond, createGraph } from "./graph";
import { moleculeGeometry } from "./geometry";

describe("geometry insight (stage 45)", () => {
  it("labels water as bent and methane as tetrahedral", () => {
    let water = addAtom(createGraph(), "O").graph;
    water = addAtom(water, "H").graph; water = addAtom(water, "H").graph;
    water = addBond(water, 0, 1); water = addBond(water, 0, 2);
    expect(moleculeGeometry(water)?.key).toBe("bent");
    let methane = addAtom(createGraph(), "C").graph;
    for (let i = 0; i < 4; i++) methane = addAtom(methane, "H").graph;
    for (let i = 1; i <= 4; i++) methane = addBond(methane, 0, i);
    expect(moleculeGeometry(methane)?.key).toBe("tetrahedral");
  });
  it("labels carbon dioxide as linear and ammonia as trigonal pyramidal", () => {
    let co2 = addAtom(createGraph(), "C").graph;
    co2 = addAtom(co2, "O").graph; co2 = addAtom(co2, "O").graph;
    co2 = addBond(co2, 0, 1, 2); co2 = addBond(co2, 0, 2, 2);
    expect(moleculeGeometry(co2)?.key).toBe("linear");
    let nh3 = addAtom(createGraph(), "N").graph;
    for (let i = 0; i < 3; i++) nh3 = addAtom(nh3, "H").graph;
    for (let i = 1; i <= 3; i++) nh3 = addBond(nh3, 0, i);
    expect(moleculeGeometry(nh3)?.key).toBe("trigonal-pyramidal");
  });
  it("returns null for empty or bond-free graphs", () => {
    expect(moleculeGeometry(createGraph())).toBeNull();
    expect(moleculeGeometry(addAtom(createGraph(), "O").graph)).toBeNull();
  });
});
