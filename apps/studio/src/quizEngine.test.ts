import { describe, expect, it } from "vitest";
import { balanceEquation } from "@atomia/chem";
import { createQuizStats, createTopicStats, difficultyFromStreak, dueSrsItems, makeBalanceQuestion, makeElementQuestion, makeFlashcard, makeMoleculeQuestion, makeReactionQuestion, makeReviewQuestion, makeStateQuestion, nextQuizQuestion, recordAnswer, recordTopicAnswer, scheduleFlashcard, topicMastery } from "./quizEngine";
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
  it("schedules spaced repetition and tracks per-topic mastery", () => {
    const question = makeFlashcard("en", seeded(2));
    expect(question.flashRef).toBeTruthy();
    let queue = scheduleFlashcard([], question, false, 1000);
    expect(queue).toHaveLength(1);
    expect(queue[0].box).toBe(0);
    expect(dueSrsItems(queue, 1000)).toHaveLength(1);
    queue = scheduleFlashcard(queue, question, true, 1000);
    expect(queue[0].box).toBe(1);
    expect(dueSrsItems(queue, 1000)).toHaveLength(0);
    expect(dueSrsItems(queue, 1000 + 10 * 60000 + 1)).toHaveLength(1);
    const review = makeReviewQuestion("fa", queue[0], "easy", seeded(4));
    expect(review?.kind).toBe("flashcard");
    expect(review?.flashRef?.id).toBe(queue[0].ref);
    let topics = createTopicStats();
    topics = recordTopicAnswer(topics, "elements", true);
    topics = recordTopicAnswer(topics, "elements", false);
    const mastery = topicMastery(topics);
    expect(mastery.find((entry) => entry.topic === "elements")).toMatchObject({ answered: 2, correct: 1, percent: 50 });
    expect(mastery.find((entry) => entry.topic === "equations")?.percent).toBe(0);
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

describe("v6 reaction product and state questions", () => {
  it("builds reaction product questions from curated balanced reactions with unique options", () => {
    for (let i = 0; i < 12; i++) {
      const q = makeReactionQuestion(i % 2 === 0 ? "en" : "fa", "medium", seeded(i + 11));
      expect(q.kind).toBe("reaction");
      expect(q.prompt).toContain("→ ?");
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.correctIndex]).toBe(q.answer);
      expect(q.explanation.en.length).toBeGreaterThan(10);
      expect(q.explanation.fa.length).toBeGreaterThan(10);
    }
  });
  it("builds state questions from curated standard state data only", () => {
    for (let i = 0; i < 12; i++) {
      const q = makeStateQuestion(i % 2 === 0 ? "en" : "fa", "easy", seeded(i + 17));
      expect(q.kind).toBe("state");
      expect(q.prompt).toContain("298 K");
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.correctIndex]).toBe(q.answer);
      expect(["Solid", "Liquid", "Gas", "Plasma", "جامد", "مایع", "گاز", "پلاسما"]).toContain(q.answer);
    }
  });
});
