import { describe, expect, it } from "vitest";
import { balanceEquation } from "@atomia/chem";
import { createQuizStats, difficultyFromStreak, makeBalanceQuestion, makeElementQuestion, makeFlashcard, makeMoleculeQuestion, nextQuizQuestion, recordAnswer } from "./quizEngine";
function seeded(seed: number): () => number { let value = seed; return () => { value = (value * 1664525 + 1013904223) % 4294967296; return value / 4294967296; }; }
describe("quiz engine", () => {
  it("creates molecule questions with 4 unique options", () => {
    for (let i = 0; i < 10; i++) {
      const q = makeMoleculeQuestion("en", "easy", seeded(i + 1));
      expect(q.kind).toBe("molecule"); expect(q.options).toHaveLength(4); expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.correctIndex]).toBe(q.answer); expect(q.helper.fa.length).toBeGreaterThan(0);
    }
    const fa = makeMoleculeQuestion("fa", "medium", seeded(5));
    expect(fa.options[fa.correctIndex]).toBe(fa.answer);
  });
  it("creates element and flashcard questions in both languages", () => {
    const easy = makeElementQuestion("en", "easy", seeded(3));
    expect(easy.options).toHaveLength(4); expect(easy.options[easy.correctIndex]).toBe(easy.answer);
    const hard = makeElementQuestion("fa", "hard", seeded(9));
    expect(hard.prompt.includes("Z =") || hard.prompt.length <= 3).toBe(true);
    const flash = makeFlashcard("fa", seeded(7));
    expect(flash.kind).toBe("flashcard"); expect(flash.options).toHaveLength(0); expect(flash.back.length).toBeGreaterThan(0);
  });
  it("creates valid balance questions", () => {
    for (let i = 0; i < 8; i++) {
      const q = makeBalanceQuestion("medium", seeded(i + 2));
      expect(q.options).toHaveLength(4); expect(new Set(q.options).size).toBe(4); expect(q.options[q.correctIndex]).toBe(q.answer);
      const parts = q.answer.split(" → "); expect(parts).toHaveLength(2);
      const left = parts[0].split(" + ").map((term) => term.replace(/^\d+/, ""));
      const right = parts[1].split(" + ").map((term) => term.replace(/^\d+/, ""));
      expect(balanceEquation(left, right).equation).toBe(q.answer);
    }
  });
  it("adapts difficulty and tracks streaks", () => {
    expect(difficultyFromStreak(0, 0)).toBe("easy"); expect(difficultyFromStreak(3, 0)).toBe("medium");
    expect(difficultyFromStreak(6, 0)).toBe("hard"); expect(difficultyFromStreak(9, 2)).toBe("easy");
    let stats = createQuizStats();
    for (let i = 0; i < 6; i++) stats = recordAnswer(stats, true);
    expect(stats.streak).toBe(6); expect(stats.bestStreak).toBe(6); expect(stats.difficulty).toBe("hard");
    stats = recordAnswer(stats, false); expect(stats.streak).toBe(0); expect(stats.correct).toBe(6);
    stats = recordAnswer(stats, false); expect(stats.difficulty).toBe("easy"); expect(stats.answered).toBe(8);
    expect(nextQuizQuestion("en", "easy", "molecule", seeded(4)).kind).toBe("molecule");
  });
});
