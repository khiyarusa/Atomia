// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { clearMistakes, loadMistakes, makeBalanceQuestion, recordMistake, removeMistake, saveMistakes } from "./quizEngine";

beforeEach(() => { localStorage.clear(); clearMistakes(); });

describe("quiz mistake review queue (stage 45)", () => {
  it("records, deduplicates and removes missed questions", () => {
    const question = makeBalanceQuestion("easy", () => 0.3);
    expect(loadMistakes()).toHaveLength(0);
    recordMistake(question, 1000);
    let list = recordMistake(question, 2000);
    expect(list).toHaveLength(1);
    expect(list[0].wrongCount).toBe(2);
    expect(list[0].missedAt).toBe(2000);
    list = removeMistake(question.id);
    expect(list).toHaveLength(0);
    expect(loadMistakes()).toHaveLength(0);
  });
  it("sanitizes corrupt saves and skips non-multiple-choice questions", () => {
    localStorage.setItem("atomia.quiz.mistakes.v1", JSON.stringify([{ question: { id: "bad", options: [] }, missedAt: 1 }, { question: { id: "ok", kind: "element", prompt: "H", options: ["a", "b"], correctIndex: 1, explanation: { en: "e", fa: "e" }, answer: "b" }, missedAt: 2, wrongCount: 1 }]));
    const list = loadMistakes();
    expect(list).toHaveLength(1);
    expect(list[0].question.id).toBe("ok");
    localStorage.setItem("atomia.quiz.mistakes.v1", "{broken");
    expect(loadMistakes()).toEqual([]);
    expect(recordMistake({ ...makeBalanceQuestion("easy", () => 0.4), options: [], correctIndex: -1 }).length).toBeLessThanOrEqual(0);
    expect(Array.isArray(loadMistakes())).toBe(true);
    saveMistakes([]);
  });
});
