import { create } from "zustand";
import {
  addAtom as addAtomToGraph, addBond, bondBetween, createGraph,
  removeAtom as removeAtomFromGraph, removeBond as removeBondFromGraph,
  setBondOrder as setBondOrderOnGraph, type BondOrder, type MoleculeGraph
} from "@atomia/chem";

interface MoleculeState {
  graph: MoleculeGraph; selectedAtom: number | null; bondOrder: BondOrder; history: MoleculeGraph[]; future: MoleculeGraph[];
  addAtom: (element: string) => void; selectAtom: (index: number | null) => void;
  connect: (a: number, b: number) => boolean; changeBondOrder: (a: number, b: number, order: BondOrder) => void;
  removeAtom: (index: number) => void; removeBond: (a: number, b: number) => void;
  setBondOrderChoice: (order: BondOrder) => void; setAtomCharge: (index: number, charge: number) => void;
  clear: () => void; undo: () => void; redo: () => void;
  loadGraph: (graph: MoleculeGraph) => void; addAtomsCount: (element: string, count: number) => void;
}
export const BUILDER_MAX_ATOMS = 500;
function snapshot(state: MoleculeState, next: MoleculeGraph): Partial<MoleculeState> {
  return { graph: next, history: [...state.history, state.graph], future: [] };
}
export const useMoleculeStore = create<MoleculeState>((set) => ({
  graph: createGraph(), selectedAtom: null, bondOrder: 1, history: [], future: [],
  addAtom: (element) => set((state) => {
    if (state.graph.atoms.length >= BUILDER_MAX_ATOMS) return {};
    const result = addAtomToGraph(state.graph, element);
    return { ...snapshot(state, result.graph), selectedAtom: result.index };
  }),
  addAtomsCount: (element, count) => set((state) => {
    const available = Math.max(0, BUILDER_MAX_ATOMS - state.graph.atoms.length);
    const safeCount = Math.min(Math.max(0, Math.floor(count)), available);
    if (safeCount <= 0) return {};
    let graph = state.graph; let lastIndex = 0;
    for (let i = 0; i < safeCount; i++) { const result = addAtomToGraph(graph, element); graph = result.graph; lastIndex = result.index; }
    return { ...snapshot(state, graph), selectedAtom: lastIndex };
  }),
  selectAtom: (index) => set({ selectedAtom: index }),
  connect: (a, b) => {
    let ok = false;
    set((state) => {
      if (a === b) return {};
      if (bondBetween(state.graph, a, b)) { ok = false; return { selectedAtom: b }; }
      try {
        const next = addBond(state.graph, a, b, state.bondOrder);
        ok = true; return { ...snapshot(state, next), selectedAtom: null };
      } catch { ok = false; return {}; }
    });
    return ok;
  },
  changeBondOrder: (a, b, order) => set((state) => {
    try { return snapshot(state, setBondOrderOnGraph(state.graph, a, b, order)); } catch { return {}; }
  }),
  removeAtom: (index) => set((state) => ({ ...snapshot(state, removeAtomFromGraph(state.graph, index)), selectedAtom: null })),
  removeBond: (a, b) => set((state) => snapshot(state, removeBondFromGraph(state.graph, a, b))),
  setBondOrderChoice: (order) => set({ bondOrder: order }),
  setAtomCharge: (index, charge) => set((state) => {
    if (index < 0 || index >= state.graph.atoms.length) return {};
    const clamped = Math.max(-3, Math.min(3, Math.round(charge)));
    const next = {
      atoms: state.graph.atoms.map((atom, i) => {
        if (i !== index) return { ...atom };
        return clamped === 0 ? { element: atom.element } : { ...atom, charge: clamped };
      }),
      bonds: state.graph.bonds.map((bond) => ({ ...bond }))
    };
    return snapshot(state, next);
  }),
  clear: () => set((state) => ({
    graph: createGraph(), selectedAtom: null,
    history: state.graph.atoms.length > 0 ? [...state.history, state.graph] : state.history,
    future: state.graph.atoms.length > 0 ? [] : state.future
  })),
  undo: () => set((state) => {
    if (state.history.length === 0) return {};
    const previous = state.history[state.history.length - 1];
    return { graph: previous, history: state.history.slice(0, -1), future: [state.graph, ...state.future], selectedAtom: null };
  }),
  redo: () => set((state) => {
    if (state.future.length === 0) return {};
    const next = state.future[0];
    return { graph: next, future: state.future.slice(1), history: [...state.history, state.graph], selectedAtom: null };
  }),
  loadGraph: (graph) => set((state) => ({ ...snapshot(state, graph), selectedAtom: null }))
}));
