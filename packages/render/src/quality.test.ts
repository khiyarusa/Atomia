import { describe, expect, it } from "vitest";
import { AdaptiveQuality, clampTier, qualityProfile, tierFromFps, tierIndex } from "./quality";

describe("quality tiers", () => {
  it("maps fps to tiers", () => {
    expect(tierFromFps(60)).toBe("ultra");
    expect(tierFromFps(50)).toBe("high");
    expect(tierFromFps(35)).toBe("medium");
    expect(tierFromFps(20)).toBe("low");
  });
  it("exposes profiles and clamps", () => {
    expect(qualityProfile("low").pixelRatioCap).toBe(1);
    expect(qualityProfile("ultra").shadows).toBe(true);
    expect(tierIndex("high")).toBe(2);
    expect(clampTier(-5)).toBe("low");
    expect(clampTier(99)).toBe("ultra");
  });
});

describe("AdaptiveQuality", () => {
  it("ignores invalid frame times and cools down", () => {
    const q = new AdaptiveQuality({ initial: "medium", windowSize: 3, cooldownFrames: 2 });
    expect(q.recordFrame(0)).toBe("medium");
    expect(q.recordFrame(Number.NaN)).toBe("medium");
    q.setTier("high");
    expect(q.getTier()).toBe("high");
    expect(q.recordFrame(1000)).toBe("high");
    expect(q.recordFrame(1000)).toBe("high");
    expect(q.profile().tier).toBe("high");
  });
  it("downgrades on sustained slow frames", () => {
    const q = new AdaptiveQuality({ initial: "high", windowSize: 5, cooldownFrames: 0 });
    let tier = q.getTier();
    for (let i = 0; i < 25; i++) tier = q.recordFrame(60);
    expect(tier).toBe("low");
    expect(q.getTier()).toBe("low");
  });
  it("upgrades on sustained fast frames", () => {
    const q = new AdaptiveQuality({ initial: "low", windowSize: 4, cooldownFrames: 0 });
    let tier = q.getTier();
    for (let i = 0; i < 12; i++) tier = q.recordFrame(10);
    expect(tier).toBe("ultra");
  });
  it("stays put at boundaries", () => {
    const low = new AdaptiveQuality({ initial: "low", windowSize: 3, cooldownFrames: 0 });
    for (let i = 0; i < 6; i++) low.recordFrame(80);
    expect(low.getTier()).toBe("low");
    const ultra = new AdaptiveQuality({ initial: "ultra", windowSize: 3, cooldownFrames: 0 });
    for (let i = 0; i < 6; i++) ultra.recordFrame(8);
    expect(ultra.getTier()).toBe("ultra");
  });
});
