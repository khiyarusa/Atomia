import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { loadGallery, persistGallery, saveToGallery } from "./gallery";
import { completeQuest, loadProgress } from "./progress";
import { loadQuizTotals, markBuilderDiscovered, recordQuizTotal } from "./modeProgress";
import { parseGalleryJson } from "./share";

const store = new Map<string, string>();
let throwOnWrite = false;
const fakeStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => { if (throwOnWrite) throw new Error("QuotaExceededError"); store.set(key, value); },
  removeItem: (key: string) => { store.delete(key); },
  clear: () => store.clear(), key: () => null, length: 0
} as Storage;

beforeEach(() => {
  store.clear();
  throwOnWrite = false;
  (globalThis as unknown as { localStorage: Storage }).localStorage = fakeStorage;
});

describe("corrupt saved-data recovery", () => {
  it("recovers from corrupt gallery and mission saves", () => {
    localStorage.setItem("atomia.gallery.v1", "{not-json");
    expect(loadGallery()).toEqual([]);
    localStorage.setItem("atomia.gallery.v1", JSON.stringify([
      { id: "bad", graph: { atoms: "nope" }, formula: "X", name: { en: "X", fa: "X" } },
      { id: "bad-bond", graph: { atoms: [{ element: "H" }], bonds: [{ a: 0, b: 9, order: 1 }] }, formula: "H", name: { en: "H", fa: "H" } },
      { id: "ok", graph: { atoms: [{ element: "O" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 }] }, formula: "OH", name: { en: "Hydroxyl", fa: "هیدروکسیل" }, savedAt: "bad" }
    ]));
    const gallery = loadGallery();
    expect(gallery).toHaveLength(1);
    expect(gallery[0].id).toBe("ok");
    expect(Number.isFinite(gallery[0].savedAt)).toBe(true);

    localStorage.setItem("atomia.progress.v1", "{broken");
    expect(loadProgress()).toEqual({ completed: {} });
    localStorage.setItem("atomia.progress.v1", JSON.stringify({ completed: { a: null, b: { stars: 99, completedAt: "x" }, c: { stars: 2, completedAt: 10 } } }));
    const progress = loadProgress();
    expect(progress.completed.a).toBeUndefined();
    expect(progress.completed.b?.stars).toBe(3);
    expect(progress.completed.c).toEqual({ stars: 2, completedAt: 10 });
  });

  it("recovers from corrupt quiz totals and rejects malformed import files", () => {
    localStorage.setItem("atomia.v2.progress.quiz", JSON.stringify({ answered: "x", correct: 5, best: -2 }));
    expect(loadQuizTotals()).toEqual({ answered: 0, correct: 0, best: 0 });
    localStorage.setItem("atomia.v2.progress.quiz", JSON.stringify({ answered: 2, correct: 9, best: 3 }));
    expect(loadQuizTotals()).toEqual({ answered: 2, correct: 2, best: 3 });
    expect(() => parseGalleryJson("not-json")).toThrow();
    expect(() => parseGalleryJson(JSON.stringify({ items: [{ id: "x", graph: { atoms: [{ element: "H" }], bonds: "bad" }, name: { en: "H", fa: "H" } }] }))).toThrow(/No valid molecules/);
    const parsed = parseGalleryJson(JSON.stringify({ items: [
      { id: "valid", graph: { atoms: [{ element: "H" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 }] }, formula: "H2", name: { en: "Hydrogen", fa: "هیدروژن" } },
      { id: "invalid", graph: { atoms: [{ element: "H" }], bonds: [{ a: 0, b: 4, order: 1 }] }, name: { en: "Bad", fa: "بد" } }
    ] }));
    expect(parsed).toHaveLength(1);
    expect(parsed[0].id).toBe("valid");
  });

  it("handles storage quota failures without crashing", () => {
    throwOnWrite = true;
    const result = saveToGallery({ atoms: [{ element: "O" }], bonds: [] }, "O", { en: "Oxygen", fa: "اکسیژن" });
    expect(result.saved).toBe(false);
    expect(persistGallery([])).toBe(false);
    expect(() => completeQuest({ completed: {} }, "quest-build-1", 1)).not.toThrow();
    expect(() => recordQuizTotal(true)).not.toThrow();
    expect(markBuilderDiscovered("water")).toEqual(["water"]);
    expect(loadGallery()).toEqual([]);
  });

  it("ships CI-enforced bundle, interactive and soak budgets", () => {
    const perf = fs.readFileSync(path.resolve(__dirname, "../../../scripts/perf-report.mjs"), "utf8");
    for (const needle of ["BUNDLE_BUDGETS", "interactiveMs", "soakHeapBytes", "soakGrowthBytes", "soakModes"]) {
      expect(perf, needle).toContain(needle);
    }
    const ci = fs.readFileSync(path.resolve(__dirname, "../../../.github/workflows/ci.yml"), "utf8");
    expect(ci).toContain("scripts/bundle-budget.mjs");
    const budget = fs.readFileSync(path.resolve(__dirname, "../../../scripts/bundle-budget.mjs"), "utf8");
    expect(budget).toContain("initialJsGzipBytes: 300 * 1024");
    expect(budget).toContain("totalJsGzipBytes: 1536 * 1024");
    const sw = fs.readFileSync(path.resolve(__dirname, "../public/sw.js"), "utf8");
    expect(sw).toContain("caches.open");
  });
});
