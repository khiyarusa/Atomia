import { describe, expect, it } from "vitest";
import { AdaptiveQuality, clampTier, qualityProfile, stepTier, tierFromFps, tierIndex } from "./quality";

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
  it("v7 tier table keeps completeness on Low (labels, props/bench, particles, PBR)", () => {
    const low = qualityProfile("low");
    expect(low.propDensity).toBe(0); // bench+backdrop only, still an environment
    expect(low.particleFraction).toBeGreaterThan(0);
    expect(low.rim).toBe(true);
    expect(low.contactShadow).toBe(true);
    expect(low.labelMode).toBe("plain");
    expect(qualityProfile("high").post.bloom).toBe(true);
    expect(qualityProfile("medium").post.vignette).toBe(true);
    expect(qualityProfile("low").post.bloom).toBe(false);
    expect(qualityProfile("ultra").post.dof).toBe(true);
    expect(qualityProfile("ultra").shadowMapSize).toBeGreaterThanOrEqual(qualityProfile("high").shadowMapSize);
  });
});

describe("AdaptiveQuality v7 contract", () => {
  it("ignores invalid frame times and cools down", () => {
    const q = new AdaptiveQuality({ initial: "medium", windowSize: 3, cooldownFrames: 2, dwellMs: 0 });
    expect(q.recordFrame(0)).toBe("medium");
    expect(q.recordFrame(Number.NaN)).toBe("medium");
    q.setTier("high");
    expect(q.getTier()).toBe("high");
    expect(q.recordFrame(1000)).toBe("high");
    expect(q.recordFrame(1000)).toBe("high");
    expect(q.profile().tier).toBe("high");
  });
  it("downgrades on sustained slow frames, one step at a time", () => {
    const q = new AdaptiveQuality({ initial: "high", windowSize: 5, cooldownFrames: 0, dwellMs: 0 });
    let tier = q.getTier();
    for (let i = 0; i < 6; i++) tier = q.recordFrame(60);
    expect(tier).toBe("medium");
    expect(tierIndex(tier)).toBe(tierIndex("high") - 1);
    for (let i = 0; i < 20; i++) tier = q.recordFrame(60);
    expect(tier).toBe("low");
  });
  it("upgrades on sustained fast frames", () => {
    const q = new AdaptiveQuality({ initial: "low", windowSize: 4, cooldownFrames: 0, dwellMs: 0 });
    let tier = q.getTier();
    for (let i = 0; i < 16; i++) tier = q.recordFrame(10);
    expect(tier).toBe("ultra");
    expect(stepTier("low", "ultra")).toBe("medium");
  });
  it("honours 10s minimum dwell between automatic changes", () => {
    const q = new AdaptiveQuality({ initial: "high", windowSize: 5, cooldownFrames: 0, dwellMs: 10_000 });
    // 3 seconds of slow frames: enough samples, but dwell blocks a change.
    let tier = q.getTier();
    for (let i = 0; i < 50; i++) tier = q.recordFrame(60);
    expect(tier).toBe("high");
    // After 10 s total (another ~117 frames at 60 ms) it steps down exactly one tier.
    for (let i = 0; i < 120; i++) tier = q.recordFrame(60);
    expect(tier).toBe("medium");
    // Dwell resets: immediate further slow frames cannot jump to low.
    for (let i = 0; i < 20; i++) tier = q.recordFrame(60);
    expect(tier).toBe("medium");
  });
  it("manual override always wins over automatic sampling", () => {
    const q = new AdaptiveQuality({ initial: "high", windowSize: 4, cooldownFrames: 0, dwellMs: 0 });
    q.setTier("low", true);
    expect(q.isManual()).toBe(true);
    for (let i = 0; i < 100; i++) expect(q.recordFrame(8)).toBe("low");
    q.setTier("ultra", false);
    expect(q.isManual()).toBe(false);
    q.setTier("medium", true);
    expect(q.isManual()).toBe(true);
    q.clearManualOverride();
    expect(q.isManual()).toBe(false);
  });
  it("stays put at boundaries", () => {
    const low = new AdaptiveQuality({ initial: "low", windowSize: 3, cooldownFrames: 0, dwellMs: 0 });
    for (let i = 0; i < 6; i++) low.recordFrame(80);
    expect(low.getTier()).toBe("low");
    const ultra = new AdaptiveQuality({ initial: "ultra", windowSize: 3, cooldownFrames: 0, dwellMs: 0 });
    for (let i = 0; i < 6; i++) ultra.recordFrame(8);
    expect(ultra.getTier()).toBe("ultra");
  });
});
