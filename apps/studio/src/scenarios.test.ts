import { describe, expect, it } from "vitest";
import { checkValence, createGraph } from "@atomia/chem";
import { experiments, findReaction, recognizeCompound } from "@atomia/data";
import { useMoleculeStore } from "./store";
import { completeQuest, isQuestUnlocked, type QuestProgress } from "./progress";
import { makeMoleculeQuestion, createQuizStats, recordAnswer } from "./quizEngine";
function runBeginnerScenario(lang: "en" | "fa") {
  useMoleculeStore.setState({ graph: createGraph(), selectedAtom: null, history: [] });
  const store = useMoleculeStore.getState();
  store.addAtom("O"); store.addAtom("H"); store.addAtom("H");
  expect(useMoleculeStore.getState().connect(0, 1)).toBe(true);
  expect(useMoleculeStore.getState().connect(0, 2)).toBe(true);
  const graph = useMoleculeStore.getState().graph;
  expect(graph.atoms).toHaveLength(3); expect(graph.bonds).toHaveLength(2);
  expect(checkValence(graph).every((status) => status.satisfied)).toBe(true);
  const recognized = recognizeCompound(graph);
  expect(recognized?.match).toBe("structure");
  expect(recognized?.compound.name[lang]).toBe(lang === "en" ? "Water" : "آب");
  expect(recognized?.compound.funFact[lang].length).toBeGreaterThan(10);
  const reaction = findReaction(["H2", "O2"]);
  expect(reaction?.equation).toBe("2H2 + O2 → 2H2O");
  expect(reaction?.observations[0][lang].length).toBeGreaterThan(5);
  expect(reaction?.safety[lang].length).toBeGreaterThan(5);
  const buildQuests = experiments.filter((quest) => quest.id.startsWith("quest-build-") && !quest.id.includes("bonus"));
  const first = buildQuests[0];
  expect(first.target).toBe("H2O"); expect(first.unlockAfter).toBeNull(); expect(first.difficulty).toBe("beginner");
  expect(first.title[lang].length).toBeGreaterThan(0);
  let progress: QuestProgress = { completed: {} };
  expect(isQuestUnlocked(progress, first.unlockAfter)).toBe(true);
  progress = completeQuest(progress, first.id, first.stars);
  expect(progress.completed[first.id].stars).toBeGreaterThanOrEqual(1);
  expect(isQuestUnlocked(progress, buildQuests[1].unlockAfter)).toBe(true);
  // Chain 1: every build mission has a learning check that a beginner can answer after the story
  for (const mission of buildQuests) {
    expect(mission.curation).toBe("curated");
    expect(mission.chain).toBe("The Water Lab");
    expect(mission.story?.[lang].length).toBeGreaterThan(10);
    expect(mission.learningCheck?.question[lang].length).toBeGreaterThan(5);
    expect(mission.learningCheck?.options[mission.learningCheck.correctIndex][lang].length).toBeGreaterThan(0);
  }
  expect(buildQuests).toHaveLength(4);
  expect(isQuestUnlocked(progress, buildQuests[1].unlockAfter)).toBe(true);
  progress = completeQuest(progress, buildQuests[1].id, buildQuests[1].stars);
  progress = completeQuest(progress, buildQuests[2].id, buildQuests[2].stars);
  progress = completeQuest(progress, buildQuests[3].id, buildQuests[3].stars);
  expect(Object.keys(progress.completed)).toHaveLength(4);
  const question = makeMoleculeQuestion(lang, "easy", () => 0.42);
  expect(question.options).toHaveLength(4);
  expect(question.options[question.correctIndex]).toBe(question.answer);
  const stats = recordAnswer(createQuizStats(), true);
  expect(stats.streak).toBe(1);
}
describe("beginner usability scenarios", () => {
  it("completes the full first-success path in English", () => { runBeginnerScenario("en"); });
  it("completes the full first-success path in Persian/RTL", () => { runBeginnerScenario("fa"); });
  it("ships plain-language empty states and hints for every first quest step", () => {
    const first = experiments.find((quest) => quest.id.startsWith("quest-build-"));
    expect(first).toBeTruthy();
    for (const step of first!.steps) {
      expect(step.instruction.en.length).toBeGreaterThan(10);
      expect(step.instruction.fa.length).toBeGreaterThan(10);
      expect(step.hint.fa.length).toBeGreaterThan(5);
    }
  });
});
