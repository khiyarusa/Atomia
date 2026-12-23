import { beforeEach, describe, expect, it } from "vitest";
import { compounds, experiments, findReaction, reactions } from "@atomia/data";
import { allStrings } from "@atomia/ui";
import { markPeriodicVisited, periodicVisited, resetAllModeProgress } from "./modeProgress";
describe("regressions from v1 audit and bug sweep", () => {
  it("no inflated template data remains", () => {
    expect(compounds.filter((c) => c.curation === "template")).toHaveLength(0);
    expect(reactions.filter((r) => r.curation === "template")).toHaveLength(0);
    expect(experiments.filter((e) => e.curation === "template")).toHaveLength(0);
    expect(compounds.length).toBe(77);
    expect(reactions.length).toBe(74);
    expect(experiments.length).toBe(19);
  });
  it("single-reactant decomposition reactions are reachable", () => {
    const h2o2 = findReaction(["H2O2"]);
    expect(h2o2?.equation).toBe("2H2O2 → 2H2O + O2");
    expect(h2o2?.name.en.length).toBeGreaterThan(3);
  });
  it("every curated compound and reaction has provenance", () => {
    for (const compound of compounds) expect(compound.sourceNote.fa.length).toBeGreaterThan(10);
    for (const reaction of reactions) expect(reaction.sourceNote.en.length).toBeGreaterThan(10);
  });
  it("periodic progress persists numeric Z values, not stringified junk", () => {
    const store = new Map<string, string>();
    (globalThis as unknown as { localStorage: Storage }).localStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => { store.set(key, value); },
      removeItem: (key: string) => { store.delete(key); },
      clear: () => store.clear(), key: () => null, length: 0
    } as Storage;
    resetAllModeProgress();
    markPeriodicVisited(8); markPeriodicVisited(26);
    expect(periodicVisited()).toEqual([8, 26]);
    expect(JSON.parse(store.get("atomia.v2.progress.periodic") ?? "[]")).toEqual([8, 26]);
  });
  it("every visible string has both en and fa text", () => {
    for (const entry of allStrings()) {
      expect(entry.en.trim().length).toBeGreaterThan(0);
      expect(entry.fa.trim().length).toBeGreaterThan(0);
    }
  });
});
