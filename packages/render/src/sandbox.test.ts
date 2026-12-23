import { describe, expect, it } from "vitest";
import { addSandboxParticle, bondCount, createSandbox, hasBond, maxBondsFor, resetSandboxState, sandboxAverageSpeed, stepSandbox } from "./sandbox";
describe("sandbox physics", () => {
  it("evolves deterministically and keeps particles in bounds", () => {
    const a = createSandbox(320, 240, 20, 7);
    const b = createSandbox(320, 240, 20, 7);
    for (let i = 0; i < 60; i++) { stepSandbox(a, 0.016, { heat: 0.3, gravity: 0.4 }); stepSandbox(b, 0.016, { heat: 0.3, gravity: 0.4 }); }
    expect(a.particles.map((p) => [Math.round(p.x), Math.round(p.y)])).toEqual(b.particles.map((p) => [Math.round(p.x), Math.round(p.y)]));
    for (const p of a.particles) {
      expect(p.x).toBeGreaterThanOrEqual(0); expect(p.x).toBeLessThanOrEqual(320);
      expect(p.y).toBeGreaterThanOrEqual(0); expect(p.y).toBeLessThanOrEqual(240);
      expect(Number.isFinite(p.vx)).toBe(true);
    }
    expect(sandboxAverageSpeed(a)).toBeGreaterThan(0);
    expect(stepSandbox(a, 0, { heat: 1, gravity: 1 })).toBe(a);
  });
  it("forms bonds between compatible close atoms", () => {
    const state = createSandbox(200, 200, 0, 11);
    const h1 = addSandboxParticle(state, "H", 50, 50);
    const h2 = addSandboxParticle(state, "H", 70, 50);
    const ox = addSandboxParticle(state, "O", 120, 50);
    stepSandbox(state, 0.016, { heat: 0, gravity: 0 });
    expect(hasBond(state, h1.id, h2.id)).toBe(true);
    expect(bondCount(state, h1.id)).toBe(1);
    expect(maxBondsFor("O")).toBe(2);
    expect(hasBond(state, h1.id, ox.id)).toBe(false);
  });
  it("breaks over-stretched bonds and resets cleanly", () => {
    const state = createSandbox(400, 200, 0, 5);
    const a = addSandboxParticle(state, "H", 20, 50);
    const b = addSandboxParticle(state, "H", 30, 50);
    stepSandbox(state, 0.016, { heat: 0, gravity: 0 });
    expect(state.bonds.length).toBe(1);
    a.x = 20; b.x = 380;
    stepSandbox(state, 0.016, { heat: 0, gravity: 0 });
    expect(state.bonds.length).toBe(0);
    resetSandboxState(state, 10);
    expect(state.particles).toHaveLength(10);
    expect(state.bonds).toHaveLength(0);
  });
});
