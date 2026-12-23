import { beforeEach, describe, expect, it } from "vitest";
import { createGraph } from "@atomia/chem";
import { experiments } from "@atomia/data";
import { completeQuest, isQuestUnlocked, loadProgress, resetProgress, totalStars } from "./progress";
import { createTopicStats, dueSrsItems, makeFlashcard, recordAnswer, recordTopicAnswer, scheduleFlashcard, topicMastery, createQuizStats } from "./quizEngine";
import { loadGallery } from "./gallery";
import { parseGalleryJson } from "./share";

function seeded(seed: number): () => number {
  let value = seed >>> 0;
  return () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296; };
}

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value); },
    removeItem: (key: string) => { store.delete(key); },
    clear: () => store.clear(), key: () => null, length: 0
  } as Storage;
});

describe("hostile fuzzing — state machines, storage and JSON import", () => {
  it("keeps mission state machine invariants across random play sequences", () => {
    let progress = loadProgress();
    const random = seeded(5150);
    for (let step = 0; step < 200; step++) {
      const mission = experiments[Math.floor(random() * experiments.length)];
      const unlocked = isQuestUnlocked(progress, mission.unlockAfter);
      if (unlocked) {
        progress = completeQuest(progress, mission.id, mission.stars);
        expect(progress.completed[mission.id].stars).toBe(mission.stars);
      }
      const expectedStars = Object.keys(progress.completed).reduce((sum, id) => sum + (experiments.find((e) => e.id === id)?.stars ?? 0), 0);
      expect(totalStars(progress)).toBe(expectedStars);
      for (const item of experiments) {
        if (!item.unlockAfter) expect(isQuestUnlocked(progress, item.unlockAfter)).toBe(true);
        else expect(isQuestUnlocked(progress, item.unlockAfter)).toBe(Boolean(progress.completed[item.unlockAfter]));
      }
    }
    const saved = loadProgress();
    expect(Object.keys(saved.completed).length).toBe(Object.keys(progress.completed).length);
    expect(resetProgress()).toEqual({ completed: {} });
    expect(loadProgress()).toEqual({ completed: {} });
  });

  it("keeps quiz scheduler timestamps, boxes and mastery bounds valid under random answers", () => {
    const random = seeded(88);
    let queue: ReturnType<typeof scheduleFlashcard> = [];
    let stats = createQuizStats();
    let topics = createTopicStats();
    const topicKeys = ["molecules", "elements", "equations", "memory"] as const;
    for (let i = 0; i < 250; i++) {
      const question = makeFlashcard(random() > 0.5 ? "en" : "fa", random);
      const knew = random() > 0.4;
      const now = 1_000_000 + i * 60000;
      queue = scheduleFlashcard(queue, question, knew, now);
      expect(queue.length).toBeLessThanOrEqual(200);
      for (const item of queue) {
        expect(item.box).toBeGreaterThanOrEqual(0);
        expect(item.box).toBeLessThanOrEqual(5);
        expect(Number.isFinite(item.dueAt)).toBe(true);
      }
      const keys = queue.map((item) => item.key);
      expect(new Set(keys).size).toBe(keys.length);
      const due = dueSrsItems(queue, now);
      for (let j = 1; j < due.length; j++) expect(due[j].dueAt).toBeGreaterThanOrEqual(due[j - 1].dueAt);
      stats = recordAnswer(stats, random() > 0.3);
      expect(stats.streak).toBeGreaterThanOrEqual(0);
      expect(stats.bestStreak).toBeGreaterThanOrEqual(stats.streak);
      topics = recordTopicAnswer(topics, topicKeys[Math.floor(random() * topicKeys.length)], random() > 0.5);
    }
    const mastery = topicMastery(topics);
    for (const entry of mastery) {
      expect(entry.percent).toBeGreaterThanOrEqual(0);
      expect(entry.percent).toBeLessThanOrEqual(100);
      expect(entry.correct).toBeLessThanOrEqual(entry.answered);
    }
  });

  it("survives random gallery JSON payloads and random import files without crashing", () => {
    const random = seeded(31337);
    const junk = () => ({ id: random() > 0.5 ? "x" : 3, graph: random() > 0.5 ? { atoms: [{ element: "H" }], bonds: [] } : { atoms: "bad" }, name: random() > 0.5 ? { en: "H", fa: "ه" } : null, formula: "H", savedAt: 1 });
    for (let i = 0; i < 120; i++) {
      const payload = random() > 0.3 ? JSON.stringify(Array.from({ length: Math.floor(random() * 6) }, junk)) : `{broken-${i}`;
      localStorage.setItem("atomia.gallery.v1", payload);
      const loaded = loadGallery();
      expect(Array.isArray(loaded)).toBe(true);
      for (const item of loaded) {
        expect(typeof item.id).toBe("string");
        expect(Array.isArray(item.graph.atoms)).toBe(true);
        expect(Array.isArray(item.graph.bonds)).toBe(true);
        expect(item.name.en.length).toBeGreaterThan(0);
        expect(item.name.fa.length).toBeGreaterThan(0);
      }
    }
    // Valid graph baseline for import fuzzing.
    const graph = createGraph();
    for (let i = 0; i < 150; i++) {
      const variants: unknown[] = [
        "", "null", "[]", "{}", "{bad json", JSON.stringify({ items: [{ id: "a", graph: null, name: { en: "x", fa: "x" } }] }),
        JSON.stringify({ items: [{ id: "a", graph: { atoms: [{ element: "C" }], bonds: [{ a: 0, b: 1, order: 1 }] }, name: { en: "x", fa: "x" } }] }),
        JSON.stringify({ items: [{ id: "ok", graph: { atoms: [{ element: "O" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 }] }, name: { en: "OH", fa: "او‌اچ" }, formula: "OH" }] }),
        JSON.stringify({ items: [{ ...junk(), graph: { atoms: [{ element: "H" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 2 }] } }] }),
        JSON.stringify([junk(), junk()])
      ];
      const sample = variants[Math.floor(random() * variants.length)];
      try {
        const items = parseGalleryJson(typeof sample === "string" ? sample : JSON.stringify(sample));
        expect(items.length).toBeGreaterThan(0);
        for (const item of items) {
          expect(Array.isArray(item.graph.atoms)).toBe(true);
          expect(Array.isArray(item.graph.bonds)).toBe(true);
        }
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
      }
    }
    expect(graph.atoms).toHaveLength(0);
  });
});
