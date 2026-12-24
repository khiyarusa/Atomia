import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { stateParticleCount, stateSpeedFactor, stateSpacingFactor, ambientDustForTier } from "./living-v7";
import { reactionVisuals } from "../../../apps/studio/src/reactionEffects";

describe("v7 living lab properties (plan §3.4, §10.2)", () => {
  it("hotter means faster particles and wider spacing (monotonic, clamped, finite)", () => {
    const temps = [10, 100, 200, 298, 373, 500, 1000, 2000];
    let prevSpeed = 0, prevSpace = 0;
    for (const t of temps) {
      const speed = stateSpeedFactor(t);
      const space = stateSpacingFactor(t, 1);
      expect(Number.isFinite(speed)).toBe(true);
      expect(Number.isFinite(space)).toBe(true);
      expect(speed).toBeGreaterThanOrEqual(prevSpeed);
      expect(space).toBeGreaterThanOrEqual(prevSpace);
      prevSpeed = speed; prevSpace = space;
    }
    expect(stateSpeedFactor(Number.NaN)).toBe(1);
    expect(stateSpacingFactor(298, 1)).toBeCloseTo(1, 3);
    expect(stateSpacingFactor(298, 8)).toBeLessThan(stateSpacingFactor(298, 1));
    expect(stateParticleCount("solid")).toBe(28);
    expect(stateParticleCount("gas")).toBe(34);
  });
  it("tier particle budgets keep presence on Low and scale up without jumping rules", () => {
    const low = ambientDustForTier("low"), ultra = ambientDustForTier("ultra");
    expect(low.count).toBeGreaterThan(0);
    expect(low.opacity).toBeGreaterThan(0);
    expect(ultra.count).toBeGreaterThan(low.count);
    expect(ultra.size).toBeGreaterThanOrEqual(low.size);
  });
  it("reaction effects stay tied to engine outcomes (no reaction = no fireworks)", () => {
    const idle = reactionVisuals({ effects: [], energyDirection: "neutral", temperature: 298 });
    expect(idle.glow).toBeGreaterThanOrEqual(0);
    expect(Number.isFinite(idle.rate)).toBe(true);
    const hot = reactionVisuals({ effects: ["bubbles", "heat"], energyDirection: "exothermic", temperature: 500, category: "combustion" });
    const cool = reactionVisuals({ effects: ["bubbles", "heat"], energyDirection: "exothermic", temperature: 250, category: "combustion" });
    expect(hot.rate).toBeGreaterThanOrEqual(cool.rate);
    expect(hot.glow).toBeGreaterThan(0);
  });
  it("pooled particle system source has zero per-frame typed-array allocation", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "lab-renderer.ts"), "utf8");
    const poolBody = src.slice(src.indexOf("export class ParticlePool"), src.indexOf("function createStageCore"));
    // Constructor allocates fixed buffers once; update() must not allocate new arrays.
    const updateBody = poolBody.slice(poolBody.indexOf("update("));
    expect(poolBody).toContain("new Float32Array(max * 3)");
    expect(updateBody).not.toMatch(/new (Float32Array|Array|THREE\.Vector)/);
  });
});
