import { describe, expect, it } from "vitest";
import { addSandboxParticle, createSandbox, hasBondBetweenElements, removeLastSandboxParticle, SANDBOX_MAX_PARTICLES, sandboxAverageSpeed, sandboxQualityLevel, stepSandbox } from "./sandbox";
describe("sandbox physics", () => {
  it("keeps particles inside walls and preserves finite speeds", () => {
    const state = createSandbox(320, 240, 24, 42);
    for (let i = 0; i < 60; i++) stepSandbox(state, 0.016, { heat: 0.4, gravity: 0.2 });
    for (const p of state.particles) {
      expect(p.x).toBeGreaterThanOrEqual(0); expect(p.x).toBeLessThanOrEqual(320);
      expect(p.y).toBeGreaterThanOrEqual(0); expect(p.y).toBeLessThanOrEqual(240);
      expect(Number.isFinite(p.vx) && Number.isFinite(p.vy)).toBe(true);
    }
    expect(Number.isFinite(sandboxAverageSpeed(state))).toBe(true);
  });
  it("bonds cold touching atoms and supports undo/remove helpers", () => {
    const state = createSandbox(200, 200, 0, 7);
    const a = addSandboxParticle(state, "H", 100, 100);
    const b = addSandboxParticle(state, "H", 105, 100);
    for (let i = 0; i < 5; i++) stepSandbox(state, 0.016, { heat: 0.1, gravity: 0 });
    expect(state.bonds.length).toBeGreaterThan(0);
    expect(state.particles.length).toBe(2);
    const removed = removeLastSandboxParticle(state);
    expect(removed?.id).toBe(b.id);
    expect(state.particles.length).toBe(1);
    expect(state.bonds.some((bond) => bond.a === b.id || bond.b === b.id)).toBe(false);
    expect(typeof hasBondBetweenElements(state, "H", "H")).toBe("boolean");
    expect(a.id).toBeGreaterThan(0);
  });
  it("caps particle count and degrades pair checks gracefully", () => {
    expect(SANDBOX_MAX_PARTICLES).toBe(360);
    const none = createSandbox(300, 240, 0, 11);
    expect(sandboxQualityLevel(none)).toBe("full");
    const medium = createSandbox(300, 240, 130, 11);
    expect(sandboxQualityLevel(medium)).toBe("reduced");
    const heavy = createSandbox(300, 240, SANDBOX_MAX_PARTICLES, 11);
    expect(sandboxQualityLevel(heavy)).toBe("minimal");
    for (let i = 0; i < 8; i++) stepSandbox(heavy, 0.016, { heat: 0.3, gravity: 0.1 });
    for (const p of heavy.particles) expect(Number.isFinite(p.x) && Number.isFinite(p.vx)).toBe(true);
  });
});
