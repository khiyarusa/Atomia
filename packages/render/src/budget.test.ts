import { describe, expect, it } from "vitest";
import { AdaptiveQuality, deviceTierHint, particleCapForTier, qualityProfile, tierFromFps, type QualityTier } from "./quality";
import { FIXED_SCENES, TIER_BUDGETS, estimateDrawCalls, estimateTriangles } from "./scene-budget";
const TIERS: QualityTier[] = ["low", "medium", "high", "ultra"];
describe("rendering budgets", () => {
  it("keeps adaptive tiers ordered and cheap on low-end GPUs", () => {
    const profiles = TIERS.map(qualityProfile);
    expect(profiles[0].pixelRatioCap).toBe(1);
    expect(profiles[0].shadows).toBe(false);
    expect(profiles[0].particleMax).toBeLessThanOrEqual(150);
    for (let i = 1; i < profiles.length; i++) {
      expect(profiles[i].particleMax).toBeGreaterThanOrEqual(profiles[i - 1].particleMax);
      expect(profiles[i].atomDetail).toBeGreaterThanOrEqual(profiles[i - 1].atomDetail);
      expect(profiles[i].pixelRatioCap).toBeGreaterThanOrEqual(profiles[i - 1].pixelRatioCap);
    }
    expect(profiles[profiles.length - 1].pixelRatioCap).toBeLessThanOrEqual(2.5);
  });
  it("caps pooled lab particles per tier at weak 500 / mid 2000 / high 6000", () => {
    expect(particleCapForTier("low")).toBe(500);
    expect(particleCapForTier("medium")).toBe(2000);
    expect(particleCapForTier("high")).toBe(6000);
    expect(particleCapForTier("ultra")).toBe(6000);
    expect(particleCapForTier("low")).toBeLessThanOrEqual(particleCapForTier("medium"));
  });
  it("drops to low tier below 30fps so weak machines stay responsive", () => {
    expect(tierFromFps(29.9)).toBe("low");
    expect(tierFromFps(30)).toBe("medium");
    expect(tierFromFps(60)).toBe("ultra");
  });
  it("enforces per-tier frame, draw-call and triangle budgets on fixed scenes", () => {
    for (const tier of TIERS) {
      const budget = TIER_BUDGETS[tier];
      const profile = qualityProfile(tier);
      expect(profile.frameBudgetMs).toBeCloseTo(budget.frameBudgetMs, 3);
      for (const scene of Object.values(FIXED_SCENES)) {
        expect(estimateDrawCalls(tier, scene), `${tier} ${scene.name} draw calls`).toBeLessThanOrEqual(budget.maxDrawCalls);
        expect(estimateDrawCalls(tier, scene), `${tier} ${scene.name} under 60 calls`).toBeLessThan(60);
        const triangles = estimateTriangles(tier, scene, profile.atomDetail, profile.cloudPerAtom);
        expect(triangles, `${tier} ${scene.name} triangles`).toBeLessThanOrEqual(budget.maxTriangles);
      }
    }
    const stress = FIXED_SCENES.stress200;
    const low = estimateTriangles("low", stress, qualityProfile("low").atomDetail, qualityProfile("low").cloudPerAtom);
    const high = estimateTriangles("high", stress, qualityProfile("high").atomDetail, qualityProfile("high").cloudPerAtom);
    expect(low).toBeLessThan(high);
    expect(qualityProfile("low").frameBudgetMs).toBeGreaterThanOrEqual(1000 / 30 - 0.01);
  });
  it("uses device hints and adaptive probing to pick a tier", () => {
    expect(deviceTierHint({ hardwareConcurrency: 2, deviceMemory: 4 })).toBe("low");
    expect(deviceTierHint({ hardwareConcurrency: 4, deviceMemory: 2 })).toBe("low");
    expect(deviceTierHint({ hardwareConcurrency: 8, deviceMemory: 8 })).toBe("high");
    expect(deviceTierHint({ hardwareConcurrency: 4, deviceMemory: 4 })).toBe("medium");
    const adaptive = new AdaptiveQuality({ initial: deviceTierHint({ hardwareConcurrency: 2 }) });
    expect(adaptive.getTier()).toBe("low");
  });
});
