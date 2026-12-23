import { describe, expect, it } from "vitest";
import { reactionVisuals } from "./reactionEffects";

describe("reaction visual model", () => {
  it("speeds up and glows more at higher temperature", () => {
    const cold = reactionVisuals({ effects: ["bubbles", "heat"], energyDirection: "exothermic", temperature: 250 });
    const hot = reactionVisuals({ effects: ["bubbles", "heat"], energyDirection: "exothermic", temperature: 950 });
    expect(hot.rate).toBeGreaterThan(cold.rate);
    expect(hot.glow).toBeGreaterThan(cold.glow);
    expect(hot.fizzCount).toBeGreaterThanOrEqual(cold.fizzCount);
    expect(hot.bubbleDuration).toBeLessThan(cold.bubbleDuration);
    expect(hot.shimmer).toBeGreaterThan(cold.shimmer);
  });
  it("only fizzes, steams and waves when the curated metadata asks for it", () => {
    const quiet = reactionVisuals({ effects: ["color"], energyDirection: "neutral", temperature: 298 });
    expect(quiet.fizzCount).toBe(0);
    expect(quiet.steam).toBe(false);
    expect(quiet.colorWave).toBe(true);
    expect(quiet.shimmer).toBe(0);
    expect(quiet.pace).toBe("steady");
    const steamy = reactionVisuals({ effects: ["smoke"], energyDirection: "exothermic", temperature: 298 });
    expect(steamy.steam).toBe(true);
    expect(steamy.glow).toBeGreaterThan(0.2);
  });
  it("clamps rate to a safe range for extreme temperatures", () => {
    const veryHot = reactionVisuals({ effects: ["flame"], energyDirection: "exothermic", temperature: 100000, category: "combustion" });
    expect(veryHot.rate).toBeLessThanOrEqual(2.3);
    expect(veryHot.pace).toBe("fast");
    const veryCold = reactionVisuals({ effects: ["precipitate"], energyDirection: "endothermic", temperature: -500 });
    expect(veryCold.rate).toBeGreaterThanOrEqual(0.45);
    expect(veryCold.pace).toBe("slow");
  });
});
