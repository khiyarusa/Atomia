import { beforeEach, describe, expect, it } from "vitest";
import { createGraph } from "@atomia/chem";
import { builderDiscovered, loadQuizTotals, markBuilderDiscovered, markPeriodicVisited, markReactionDiscovered, markSandboxSolved, markStatesTried, periodicVisited, reactionsDiscovered, recordQuizTotal, resetAllModeProgress, sandboxSolved, statesTried } from "./modeProgress";
import { useMoleculeStore } from "./store";

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value); },
    removeItem: (key: string) => { store.delete(key); },
    clear: () => store.clear(), key: () => null, length: 0
  } as Storage;
  resetAllModeProgress();
});
describe("mode progress persistence", () => {
  it("tracks discoveries idempotently per mode", () => {
    markBuilderDiscovered("water"); markBuilderDiscovered("water");
    expect(builderDiscovered()).toEqual(["water"]);
    markReactionDiscovered("r1"); expect(reactionsDiscovered()).toEqual(["r1"]);
    markPeriodicVisited(8); markPeriodicVisited(8); expect(periodicVisited()).toEqual([8]);
    markSandboxSolved("H2"); expect(sandboxSolved()).toEqual(["H2"]);
    markStatesTried("water-cycle"); expect(statesTried()).toEqual(["water-cycle"]);
    expect(recordQuizTotal(true)).toEqual({ answered: 1, correct: 1, best: 0 });
    expect(recordQuizTotal(false)).toEqual({ answered: 2, correct: 1, best: 0 });
    expect(loadQuizTotals().correct).toBe(1);
  });
});
describe("builder undo/redo history", () => {
  it("replays undo and redo deterministically", () => {
    useMoleculeStore.setState({ graph: createGraph(), selectedAtom: null, bondOrder: 1, history: [], future: [] });
    const api = useMoleculeStore.getState();
    api.addAtom("O"); api.addAtom("H");
    expect(useMoleculeStore.getState().graph.atoms).toHaveLength(2);
    useMoleculeStore.getState().undo();
    expect(useMoleculeStore.getState().graph.atoms).toHaveLength(1);
    useMoleculeStore.getState().redo();
    expect(useMoleculeStore.getState().graph.atoms).toHaveLength(2);
    useMoleculeStore.getState().undo();
    useMoleculeStore.getState().undo();
    expect(useMoleculeStore.getState().graph.atoms).toHaveLength(0);
    expect(useMoleculeStore.getState().future).toHaveLength(2);
  });
});
