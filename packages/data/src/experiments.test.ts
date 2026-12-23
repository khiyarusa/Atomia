import { describe, expect, it } from "vitest";
import { experimentById, experimentCategories, experimentChains, experiments } from "./experiments";
import { experimentSchema, validateDatasets } from "./index";
describe("hand-designed mission chains", () => {
  it("has 19 curated missions across 6 chains with story, reward and learning checks", () => {
    expect(experiments.length).toBe(19);
    expect(new Set(experiments.map((e) => e.id)).size).toBe(experiments.length);
    expect(experimentChains().length).toBe(6);
    for (const experiment of experiments) {
      expect(() => experimentSchema.parse(experiment)).not.toThrow();
      expect(experiment.curation).toBe("curated");
      expect(experiment.chain).toBeTruthy();
      expect(experiment.story?.fa.length).toBeGreaterThan(10);
      expect(experiment.reward?.fa.length).toBeGreaterThan(5);
      expect(experiment.learningCheck).toBeTruthy();
      const check = experiment.learningCheck!;
      expect(check.options.length).toBeGreaterThanOrEqual(2);
      expect(check.correctIndex).toBeLessThan(check.options.length);
      expect(check.question.fa.length).toBeGreaterThan(5);
      expect(experiment.steps.length).toBeGreaterThanOrEqual(2);
      expect(experiment.title.fa.length).toBeGreaterThan(0);
      if (experiment.unlockAfter) expect(experimentById(experiment.unlockAfter)).toBeTruthy();
    }
  });
  it("covers all quest categories and the beginner first quest", () => {
    expect(experimentCategories()).toEqual(["build", "react", "explore", "states", "sandbox", "quiz"]);
    const water = experiments.find((e) => e.target === "H2O" && e.id.startsWith("quest-build"));
    expect(water?.difficulty).toBe("beginner");
    expect(water?.unlockAfter).toBeNull();
    const buildChain = experiments.filter((e) => e.id.startsWith("quest-build-"));
    expect(buildChain).toHaveLength(4);
    expect(buildChain[0].unlockAfter).toBeNull();
    for (let i = 1; i < buildChain.length; i++) expect(buildChain[i].unlockAfter).toBe(buildChain[i - 1].id);
  });
  it("is part of validated datasets", () => { expect(validateDatasets().experiments.length).toBe(19); });
});
