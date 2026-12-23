import { describe, expect, it } from "vitest";
import { actualYieldFromPercent, percentYield, rateFactor } from "./kinetics";

describe("rate and yield teaching models (stage 44)", () => {
  it("warms reactions faster and clamps extremes", () => {
    const cold = rateFactor({ temperatureK: 278 });
    const room = rateFactor({ temperatureK: 298 });
    const hot = rateFactor({ temperatureK: 338 });
    expect(cold.factor).toBeLessThan(room.factor);
    expect(hot.factor).toBeGreaterThan(room.factor);
    expect(hot.temperatureFactor).toBeCloseTo(4, 1);
    expect(rateFactor({ temperatureK: 100000 }).factor).toBeLessThanOrEqual(28.8);
    expect(rateFactor({ temperatureK: Number.NaN }).factor).toBe(1);
  });
  it("applies concentration, catalyst and surface area multipliers", () => {
    const base = rateFactor({ temperatureK: 298 });
    expect(base.factor).toBe(1);
    const boosted = rateFactor({ temperatureK: 298, concentration: 2, catalyst: true, surfaceArea: 2 });
    expect(boosted.factor).toBeCloseTo(7.2, 1);
    expect(rateFactor({ temperatureK: 298, concentration: 99 }).concentrationFactor).toBe(2);
  });
  it("computes percent yield and rejects impossible values", () => {
    expect(percentYield(8, 10)).toBe(80);
    expect(actualYieldFromPercent(10, 80)).toBeCloseTo(8);
    expect(() => percentYield(-1, 10)).toThrow();
    expect(() => percentYield(12, 10)).toThrow();
    expect(() => actualYieldFromPercent(10, 0)).toThrow();
  });
});
