import { beforeEach, describe, expect, it } from "vitest";
import { createGraph } from "@atomia/chem";
import { useMoleculeStore } from "./store";
const ELEMENTS = ["H", "C", "N", "O", "Cl", "S"];
function seeded(seed: number): () => number { let value = seed >>> 0; return () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296; }; }
function checkInvariants() {
  const { graph, history, future } = useMoleculeStore.getState();
  const n = graph.atoms.length;
  const seen = new Set<string>();
  for (const bond of graph.bonds) {
    expect(bond.a).toBeGreaterThanOrEqual(0); expect(bond.a).toBeLessThan(n);
    expect(bond.b).toBeGreaterThanOrEqual(0); expect(bond.b).toBeLessThan(n);
    expect(bond.a).not.toBe(bond.b);
    expect([1, 2, 3]).toContain(bond.order);
    const key = bond.a < bond.b ? `${bond.a}:${bond.b}` : `${bond.b}:${bond.a}`;
    expect(seen.has(key)).toBe(false); seen.add(key);
  }
  // Stage 43 removed the 40-step cap; history now grows with every edit (unlimited undo).
  expect(history.length).toBeLessThanOrEqual(300);
  expect(future.length).toBeLessThanOrEqual(300);
}
beforeEach(() => { useMoleculeStore.setState({ graph: createGraph(), selectedAtom: null, bondOrder: 1, history: [], future: [] }); });
describe("molecule builder fuzz", () => {
  it("keeps graph invariants under 300 random builder actions", () => {
    const random = seeded(20261223);
    for (let step = 0; step < 300; step++) {
      const api = useMoleculeStore.getState();
      const atoms = useMoleculeStore.getState().graph.atoms.length;
      const roll = random();
      if (roll < 0.3 || atoms === 0) api.addAtom(ELEMENTS[Math.floor(random() * ELEMENTS.length)]);
      else if (roll < 0.45 && atoms >= 2) useMoleculeStore.setState({ bondOrder: (1 + Math.floor(random() * 3)) as 1 | 2 | 3 });
      else if (roll < 0.65) { const a = Math.floor(random() * atoms); const b = Math.floor(random() * atoms); api.connect(a, b); }
      else if (roll < 0.75) api.removeAtom(Math.floor(random() * atoms));
      else if (roll < 0.85) api.undo();
      else if (roll < 0.93) api.redo();
      else if (roll < 0.97) api.removeBond(Math.floor(random() * atoms), Math.floor(random() * atoms));
      else api.clear();
      checkInvariants();
    }
  });
  it("undo/redo round-trips exactly and clears redo on new edits", () => {
    const api = useMoleculeStore.getState();
    api.addAtom("O"); api.addAtom("H"); api.connect(0, 1);
    const before = JSON.stringify(useMoleculeStore.getState().graph);
    useMoleculeStore.getState().undo();
    useMoleculeStore.getState().redo();
    expect(JSON.stringify(useMoleculeStore.getState().graph)).toBe(before);
    useMoleculeStore.getState().undo();
    useMoleculeStore.getState().addAtom("C");
    expect(useMoleculeStore.getState().future).toHaveLength(0);
    useMoleculeStore.getState().redo();
    expect(useMoleculeStore.getState().graph.atoms.some((atom) => atom.element === "C")).toBe(true);
  });
});
