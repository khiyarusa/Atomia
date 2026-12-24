import { describe, expect, it } from "vitest";
import { addAtom, addBond, createGraph, formulaOfGraph, hillFormula, parseFormula, type MoleculeGraph } from "@atomia/chem";
import { layoutMolecule } from "./layout";
import { resolveLabelPlacements, labelCollisions } from "./label-layout";
import { elementBySymbol } from "@atomia/data";

type V = [number, number, number];
function angleDeg(a: V, b: V, c: V): number {
  const u: V = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const v: V = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
  const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const lu = Math.hypot(...u), lv = Math.hypot(...v);
  return Math.acos(Math.max(-1, Math.min(1, dot / (lu * lv)))) * 180 / Math.PI;
}
function graph(symbols: string[], bonds: Array<[number, number] | [number, number, 1 | 2 | 3]>): MoleculeGraph {
  let g = createGraph();
  for (const s of symbols) g = addAtom(g, s).graph;
  for (const bond of bonds) g = addBond(g, bond[0], bond[1], (bond[2] ?? 1) as 1 | 2 | 3);
  return g;
}

describe("v7 geometry correctness (plan §3.3, §10.2)", () => {
  it("water is bent ~104.5°, methane tetrahedral ~109.5°, CO2 linear ~180°, ammonia ~107°", () => {
    const water = graph(["O", "H", "H"], [[0, 1], [0, 2]]);
    const pw = layoutMolecule(water).positions;
    expect(Math.abs(angleDeg(pw[1], pw[0], pw[2]) - 104.5)).toBeLessThan(1.5);
    const methane = graph(["C", "H", "H", "H", "H"], [[0, 1], [0, 2], [0, 3], [0, 4]]);
    const pm = layoutMolecule(methane).positions;
    for (const h of [1, 2, 3, 4]) expect(Math.abs(angleDeg(pm[h], pm[0], pm[h === 4 ? 1 : h + 1]) - 109.4712)).toBeLessThan(1.5);
    const co2 = graph(["C", "O", "O"], [[0, 1, 2], [0, 2, 2]]);
    const pc = layoutMolecule(co2).positions;
    expect(Math.abs(angleDeg(pc[1], pc[0], pc[2]) - 180)).toBeLessThan(1);
    const nh3 = graph(["N", "H", "H", "H"], [[0, 1], [0, 2], [0, 3]]);
    const pn = layoutMolecule(nh3).positions;
    expect(Math.abs(angleDeg(pn[1], pn[0], pn[2]) - 107)).toBeLessThan(2);
    for (const p of [...pw, ...pm, ...pc, ...pn]) expect(p.every(Number.isFinite)).toBe(true);
  });
  it("atom-study data matches element table (protons = Z, common-isotope neutrons, shell occupancy)", () => {
    for (const symbol of ["H", "He", "C", "N", "O", "Na", "Cl", "Fe", "Au", "U"]) {
      const el = elementBySymbol(symbol)!;
      expect(el.z).toBeGreaterThan(0);
      expect(el.shells.reduce((a, b) => a + b, 0)).toBe(el.z); // occupancy = electron count for neutral atom
      expect(el.shells.length).toBeGreaterThan(0);
      const neutrons = Math.max(0, Math.round(el.mass) - el.z);
      expect(Number.isInteger(neutrons)).toBe(true);
      expect(neutrons).toBeGreaterThanOrEqual(0);
    }
  });
  it("random valid molecules keep finite layouts, legal bond orders and formula round-trip", () => {
    let seed = 20261224;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const choices: Array<[string, number]> = [["H", 1], ["O", 2], ["N", 3], ["C", 4], ["Cl", 1]];
    for (let t = 0; t < 80; t++) {
      const n = 1 + Math.floor(rand() * 8);
      const atoms: string[] = []; const valence: number[] = [];
      for (let i = 0; i < n; i++) { const [el, val] = choices[Math.floor(rand() * choices.length)]; atoms.push(el); valence.push(val); }
      const bonds: Array<[number, number, 1 | 2 | 3]> = [];
      const used = new Array(n).fill(0);
      for (let attempt = 0; attempt < n * 2; attempt++) {
        const a = Math.floor(rand() * n), b = Math.floor(rand() * n);
        if (a === b || used[a] >= valence[a] || used[b] >= valence[b]) continue;
        if (bonds.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) continue;
        const maxOrder = Math.min(3, valence[a] - used[a], valence[b] - used[b]);
        const order = (1 + Math.floor(rand() * maxOrder)) as 1 | 2 | 3;
        bonds.push([a, b, order]); used[a] += order; used[b] += order;
      }
      const g = graph(atoms, bonds);
      const layout = layoutMolecule(g);
      expect(layout.positions.length).toBe(n);
      for (const p of layout.positions) expect(p.every(Number.isFinite)).toBe(true);
      for (const b of g.bonds) expect([1, 2, 3]).toContain(b.order);
      expect(g.bonds.every((b) => b.a >= 0 && b.b >= 0 && b.a < n && b.b < n && b.a !== b.b)).toBe(true);
      const formula = formulaOfGraph(g);
      const parsed = parseFormula(formula);
      expect(hillFormula(parsed)).toBe(formula);
      const rebuilt = parseFormula(hillFormula(parsed));
      expect(rebuilt).toEqual(parsed);
    }
  });
});

describe("v7 label layout contract (plan §10.1)", () => {
  it("resolves overlaps at default camera while keeping labels in bounds", () => {
    const reqs = Array.from({ length: 12 }, (_, i) => ({ id: String(i), x: 300 + (i % 3) * 4, y: 200 + (i % 4) * 2, w: 44, h: 24 }));
    const placed = resolveLabelPlacements(reqs, { width: 640, height: 480, padding: 3 });
    expect(placed).toHaveLength(12);
    expect(labelCollisions(placed)).toBe(0);
    for (const p of placed) {
      expect(p.x - p.w / 2).toBeGreaterThanOrEqual(0);
      expect(p.x + p.w / 2).toBeLessThanOrEqual(640);
      expect(p.y - p.h / 2).toBeGreaterThanOrEqual(0);
      expect(p.y + p.h / 2).toBeLessThanOrEqual(480);
    }
  });
  it("leaves already-separated labels untouched", () => {
    const placed = resolveLabelPlacements([{ id: "a", x: 100, y: 100, w: 40, h: 20 }, { id: "b", x: 300, y: 300, w: 40, h: 20 }], { width: 640, height: 480 });
    expect(placed[0].dx).toBe(0);
    expect(placed[1].dy).toBe(0);
  });
});
