import { describe, expect, it } from "vitest";
import { addAtom, addBond, createGraph, type MoleculeGraph } from "@atomia/chem";
import { layoutMolecule } from "./layout";

function water(): MoleculeGraph {
  let g = createGraph();
  g = addAtom(g, "O").graph;
  g = addAtom(g, "H").graph;
  g = addAtom(g, "H").graph;
  g = addBond(g, 0, 1);
  g = addBond(g, 0, 2);
  return g;
}

describe("auto layout", () => {
  it("handles empty and single atom graphs", () => {
    expect(layoutMolecule(createGraph()).positions).toEqual([]);
    const single = layoutMolecule(addAtom(createGraph(), "He").graph);
    expect(single.positions).toHaveLength(1);
    expect(single.boundingRadius).toBeGreaterThan(0);
  });
  it("places water bent and methane 3D", () => {
    const w = layoutMolecule(water());
    const [o, h1, h2] = w.positions;
    const v1 = [h1[0] - o[0], h1[1] - o[1], h1[2] - o[2]];
    const v2 = [h2[0] - o[0], h2[1] - o[1], h2[2] - o[2]];
    const cos = (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / (Math.hypot(...v1) * Math.hypot(...v2));
    expect(cos).toBeLessThan(0.9);
    expect(cos).toBeGreaterThan(-0.9);
    let m = addAtom(createGraph(), "C").graph;
    for (let i = 0; i < 4; i++) m = addAtom(m, "H").graph;
    for (let i = 1; i <= 4; i++) m = addBond(m, 0, i);
    const layout = layoutMolecule(m);
    const zs = layout.positions.slice(1).map((p) => p[2]);
    expect(new Set(zs.map((z) => z.toFixed(2))).size).toBeGreaterThan(1);
    expect(layout.positions.every((p) => p.every(Number.isFinite))).toBe(true);
  });
  it("handles disconnected components and larger domains", () => {
    let g = water();
    g = addAtom(g, "He").graph;
    const layout = layoutMolecule(g);
    expect(layout.positions).toHaveLength(4);
    expect(Math.abs(layout.positions[3][0] - layout.positions[0][0])).toBeGreaterThan(2);
    let sf6 = addAtom(createGraph(), "S").graph;
    for (let i = 0; i < 6; i++) sf6 = addAtom(sf6, "F").graph;
    for (let i = 1; i <= 6; i++) sf6 = addBond(sf6, 0, i);
    const oct = layoutMolecule(sf6);
    expect(oct.positions.every((p) => p.every(Number.isFinite))).toBe(true);
    let p = addAtom(createGraph(), "P").graph;
    for (let i = 0; i < 5; i++) p = addAtom(p, "Cl").graph;
    for (let i = 1; i <= 5; i++) p = addBond(p, 0, i);
    expect(layoutMolecule(p).positions).toHaveLength(6);
  });
});
