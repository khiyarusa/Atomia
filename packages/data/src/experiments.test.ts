import { describe, expect, it } from "vitest";
import { experimentById, experimentCategories, experiments } from "./experiments";
import { experimentSchema, validateDatasets } from "./index";
describe("experiments and quests", () => {
  it("has 100+ valid guided missions with unique ids", () => {
    expect(experiments.length).toBeGreaterThanOrEqual(100);
    expect(new Set(experiments.map((e) => e.id)).size).toBe(experiments.length);
    for (const experiment of experiments) {
      expect(() => experimentSchema.parse(experiment)).not.toThrow();
      expect(experiment.steps.length).toBeGreaterThan(0);
      expect(experiment.title.fa.length).toBeGreaterThan(0);
      expect(experiment.goal.en.length).toBeGreaterThan(0);
      expect(experiment.stars).toBeGreaterThanOrEqual(1);
      if (experiment.unlockAfter) expect(experimentById(experiment.unlockAfter)).toBeTruthy();
    }
  });
  it("covers all quest categories and the beginner first quest", () => {
    expect(experimentCategories()).toEqual(["build", "react", "explore", "states", "sandbox", "quiz"]);
    const water = experiments.find((e) => e.target === "H2O" && e.id.startsWith("quest-build"));
    expect(water?.difficulty).toBe("beginner");
    expect(experiments[0].unlockAfter).toBeNull();
  });
  it("is part of validated datasets", () => { expect(validateDatasets().experiments.length).toBeGreaterThanOrEqual(100); });
});
