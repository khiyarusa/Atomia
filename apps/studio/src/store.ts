import { create } from "zustand";
import {
  addAtom as addAtomToGraph, addBond, bondBetween, createGraph,
  removeAtom as removeAtomFromGraph, removeBond as removeBondFromGraph,
  setBondOrder as setBondOrderOnGraph, type BondOrder, type MoleculeGraph
} from "@atomia/chem";

interface MoleculeState {
  graph: MoleculeGraph; selectedAtom: number | null; bondOrder: BondOrder; history: MoleculeGraph[];
  addAtom: (element: string) => void; selectAtom: (index: number | null) => void;
  connect: (a: number, b: number) => boolean; changeBondOrder: (a: number, b: number, order: BondOrder) => void;
  removeAtom: (index: number) => void; removeBond: (a: number, b: number) => void;
  setBondOrderChoice: (order: BondOrder) => void; clear: () => void; undo: () => void;
  loadGraph: (graph: MoleculeGraph) => void; addAtomsCount: (element: string, count: number) => void;
}
const MAX_HISTORY = 40;
function snapshot(state: MoleculeState, next: MoleculeGraph): Partial<MoleculeState> {
  return { graph: next, history: [...state.history.slice(-MAX_HISTORY + 1), state.graph] };
}
export const useMoleculeStore = create<MoleculeState>((set) => ({
  graph: createGraph(), selectedAtom: null, bondOrder: 1, history: [],
  addAtom: (element) => set((state) => {
    const result = addAtomToGraph(state.graph, element);
    return { ...snapshot(state, result.graph), selectedAtom: result.index };
  }),
  addAtomsCount: (element, count) => set((state) => {
    let graph = state.graph; let lastIndex = 0;
    for (let i = 0; i < count; i++) { const result = addAtomToGraph(graph, element); graph = result.graph; lastIndex = result.index; }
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
  clear: () => set((state) => ({
    graph: createGraph(), selectedAtom: null,
    history: state.graph.atoms.length > 0 ? [...state.history.slice(-MAX_HISTORY + 1), state.graph] : state.history
  })),
  undo: () => set((state) => {
    if (state.history.length === 0) return {};
    const previous = state.history[state.history.length - 1];
    return { graph: previous, history: state.history.slice(0, -1), selectedAtom: null };
  }),
  loadGraph: (graph) => set((state) => ({ ...snapshot(state, graph), selectedAtom: null }))
}));
