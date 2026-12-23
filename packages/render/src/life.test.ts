import { describe, expect, it } from "vitest";
import { atomLifeTransform, popEnvelope } from "./life";

describe("living atom motion", () => {
  it("stays still under reduced motion", () => {
    expect(atomLifeTransform(2, 5.3, 0.9, true)).toEqual({ dx: 0, dy: 0, dz: 0, scale: 1 });
  });
  it("wobbles more at higher temperature", () => {
    const cold = atomLifeTransform(1, 1.2, 0.05, false);
    const hot = atomLifeTransform(1, 1.2, 0.95, false);
    expect(Math.abs(hot.dx) + Math.abs(hot.dy)).toBeGreaterThan(Math.abs(cold.dx) + Math.abs(cold.dy));
    expect(Math.abs(hot.scale - 1)).toBeGreaterThan(Math.abs(cold.scale - 1));
  });
  it("pop envelope rises then settles to zero", () => {
    expect(popEnvelope(-1)).toBe(0);
    expect(popEnvelope(0)).toBe(0);
    expect(popEnvelope(0.1)).toBeGreaterThan(0);
    expect(popEnvelope(1)).toBe(0);
  });
});
