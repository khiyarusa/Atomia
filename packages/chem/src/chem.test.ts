import { describe, expect, it } from "vitest";
import {
  addAtom, addBond, bondBetween, bondOrderSum, canonicalHash, checkValence,
  createGraph, graphComponents, graphIsSatisfied, graphWarnings, removeAtom,
  removeBond, setBondOrder, targetValence, valenceStatus, chargesConserved, netFormalCharge, type MoleculeGraph
} from "./index";

function water(): MoleculeGraph {
  let g = createGraph();
  g = addAtom(g, "O").graph;
  g = addAtom(g, "H").graph;
  g = addAtom(g, "H").graph;
  g = addBond(g, 0, 1, 1);
  g = addBond(g, 0, 2, 1);
  return g;
}

describe("valence rules", () => {
  it("computes target valence including charge", () => {
    expect(targetValence("O")).toBe(2);
    expect(targetValence("O", 1)).toBe(3);
    expect(targetValence("O", -1)).toBe(1);
    expect(targetValence("N", 1)).toBe(4);
    expect(targetValence("Na", 1)).toBe(0);
    expect(targetValence("Fe", 3)).toBe(0);
    expect(targetValence("Unknown")).toBe(0);
  });

  it("reports under/over/satisfied valence", () => {
    let g = createGraph();
    g = addAtom(g, "O").graph;
    expect(valenceStatus(g, 0).over).toBe(false);
    expect(valenceStatus(g, 0).satisfied).toBe(false);
    expect(valenceStatus(g, 0).message.en).toContain("wants 2");
    expect(valenceStatus(g, 0).message.fa).toContain("پیوند");
    g = addAtom(g, "H").graph;
    g = addBond(g, 0, 1);
    expect(valenceStatus(g, 0).satisfied).toBe(false);
    g = addAtom(g, "H").graph;
    g = addBond(g, 0, 2);
    expect(valenceStatus(g, 0).satisfied).toBe(true);
    expect(valenceStatus(g, 0).message.en).toContain("happy");
    g = addAtom(g, "H").graph;
    g = addBond(g, 0, 3);
    expect(valenceStatus(g, 0).over).toBe(true);
  });

  it("messages an over-bonded atom", () => {
    let g = createGraph();
    g = addAtom(g, "O").graph;
    g = addAtom(g, "H").graph;
    g = addAtom(g, "H").graph;
    g = addAtom(g, "H").graph;
    g = addBond(g, 0, 1);
    g = addBond(g, 0, 2);
    g = addBond(g, 0, 3);
    const status = valenceStatus(g, 0);
    expect(status.over).toBe(true);
    expect(status.message.en).toContain("too many");
    expect(status.message.fa).toContain("زیاد");
    expect(valenceStatus(g, 99).element).toBe("?");
  });

  it("checks all atoms and graph satisfaction", () => {
    const g = water();
    expect(checkValence(g)).toHaveLength(3);
    expect(graphIsSatisfied(g)).toBe(true);
    expect(graphIsSatisfied(createGraph())).toBe(false);
    let bad = addAtom(createGraph(), "Xx").graph;
    expect(graphIsSatisfied(bad)).toBe(false);
    expect(graphWarnings(bad)[0].code).toBe("unknown-element");
    bad = addAtom(createGraph(), "O").graph;
    bad = addAtom(bad, "H").graph;
    bad = addAtom(bad, "H").graph;
    bad = addAtom(bad, "H").graph;
    bad = addBond(bad, 0, 1);
    bad = addBond(bad, 0, 2);
    bad = addBond(bad, 0, 3);
    expect(graphWarnings(bad)[0].code).toBe("valence-over");
  });
});

describe("graph operations", () => {
  it("adds and removes bonds and atoms", () => {
    let g = water();
    expect(bondOrderSum(g, 0)).toBe(2);
    expect(bondBetween(g, 0, 1)?.order).toBe(1);
    g = setBondOrder(g, 0, 1, 2);
    expect(bondOrderSum(g, 0)).toBe(3);
    expect(() => setBondOrder(g, 1, 2, 1)).toThrow();
    g = removeBond(g, 0, 1);
    expect(bondOrderSum(g, 0)).toBe(1);
    g = addBond(g, 1, 2);
    g = removeAtom(g, 1);
    expect(g.atoms).toHaveLength(2);
    expect(g.bonds).toHaveLength(1);
    expect(g.bonds[0].a).toBe(0);
    expect(g.bonds[0].b).toBe(1);
    expect(removeAtom(g, 99)).toBe(g);
  });

  it("rejects invalid bonds", () => {
    const g = water();
    expect(() => addBond(g, 0, 0)).toThrow(/itself/);
    expect(() => addBond(g, 0, 9)).toThrow(/missing/);
    expect(() => addBond(g, 0, 1)).toThrow(/already/);
  });

  it("hashes isomorphic graphs identically", () => {
    const a = water();
    let b = createGraph();
    b = addAtom(b, "H").graph;
    b = addAtom(b, "O").graph;
    b = addAtom(b, "H").graph;
    b = addBond(b, 1, 0);
    b = addBond(b, 1, 2);
    expect(canonicalHash(a)).toBe(canonicalHash(b));
    let c = water();
    c = setBondOrder(c, 0, 1, 2);
    expect(canonicalHash(c)).not.toBe(canonicalHash(a));
    let d = water();
    d = addAtom(d, "H").graph;
    expect(canonicalHash(d)).not.toBe(canonicalHash(a));
    expect(canonicalHash(createGraph())).toBe("empty");
    let e = createGraph();
    e = addAtom(e, "C", 1).graph;
    expect(canonicalHash(e)).not.toBe(canonicalHash(addAtom(createGraph(), "C").graph));
    let f = addAtom(createGraph(), "C").graph;
    f = addAtom(f, "C").graph;
    f = addBond(f, 0, 1, 2);
    f = { ...f, bonds: f.bonds.map((bond) => ({ ...bond, aromatic: true })) };
    let plain = addAtom(createGraph(), "C").graph;
    plain = addAtom(plain, "C").graph;
    plain = addBond(plain, 0, 1, 2);
    expect(canonicalHash(f)).not.toBe(canonicalHash(plain));
  });

  it("finds connected components", () => {
    let g = water();
    g = addAtom(g, "He").graph;
    const comps = graphComponents(g);
    expect(comps).toEqual([[0, 1, 2], [3]]);
  });
});

describe("charge balance helpers", () => {
  it("sums formal charges and checks conservation", () => {
    const graph = { atoms: [{ element: "N", charge: 1 }, { element: "H" }, { element: "H" }], bonds: [] };
    expect(netFormalCharge(graph)).toBe(1);
    expect(chargesConserved([1, -1], [0])).toBe(true);
    expect(chargesConserved([1], [0])).toBe(false);
  });
});
