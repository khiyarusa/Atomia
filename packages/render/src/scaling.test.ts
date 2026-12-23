import { describe, expect, it } from "vitest";
import { nextRenderScale, nextRenderScaleForSample, shouldRenderFrame } from "./scaling";

describe("weak-system scaling (stage 47)", () => {
  it("scales pixel ratio down under slow frames and recovers when fast", () => {
    expect(nextRenderScale(1, 40, 16.6)).toBe(0.95);
    expect(nextRenderScale(0.7, 40, 16.6)).toBe(0.65);
    expect(nextRenderScale(0.8, 10, 16.6)).toBe(0.82);
    expect(nextRenderScale(0.8, 16, 16.6)).toBe(0.8);
    expect(nextRenderScale(Number.NaN, 10, 16.6)).toBe(1);
    expect(nextRenderScale(0.8, Number.NaN, 16.6)).toBe(0.8);
    const sample = nextRenderScaleForSample({ frames: 30, slowBudgetMs: 30 * 24 }, 16.6);
    expect(sample).toBeLessThan(1);
    expect(nextRenderScaleForSample({ frames: 0, slowBudgetMs: 0 }, 16.6)).toBe(1);
  });
  it("throttles idle rendering but responds immediately to interaction", () => {
    expect(shouldRenderFrame(1000, 990, 990)).toBe(true);
    expect(shouldRenderFrame(3000, 2990, 500)).toBe(false);
    expect(shouldRenderFrame(3010, 3000, 500)).toBe(false);
    expect(shouldRenderFrame(3040, 3000, 500)).toBe(true);
    expect(shouldRenderFrame(1500, 1490, 1490)).toBe(true);
    expect(shouldRenderFrame(1000, 995, 1000, 1800, 40)).toBe(true);
  });
});
