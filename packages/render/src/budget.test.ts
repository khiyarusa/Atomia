import { describe, expect, it } from "vitest";
import { qualityProfile, tierFromFps, type QualityTier } from "./quality";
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
  it("drops to low tier below 30fps so weak machines stay responsive", () => {
    expect(tierFromFps(29.9)).toBe("low");
    expect(tierFromFps(30)).toBe("medium");
    expect(tierFromFps(60)).toBe("ultra");
  });
});
