import { describe, expect, it } from "vitest";
import {
  addSandboxParticle, crystallizeSandbox, electrolyzeSandbox, evaporateSandbox, exciteSandbox,
  filterSandbox, pourSandbox, restoreSandboxSnapshot, SANDBOX_MAX_PARTICLES, sandboxBounds,
  sandboxComposition, setSandboxContainer, shakeSandbox, snapshotSandbox, stirSandbox, createSandbox
} from "./sandbox";

describe("open sandbox tools (stage 43)", () => {
  it("containers squeeze the walls and pressure moves bounds inward", () => {
    const state = createSandbox(400, 300, 12, 5);
    const beaker = sandboxBounds(state);
    setSandboxContainer(state, "tube");
    const tube = sandboxBounds(state);
    expect(tube.right - tube.left).toBeLessThan(beaker.right - beaker.left);
    state.pressure = 2;
    const squeezed = sandboxBounds(state);
    expect(squeezed.right - squeezed.left).toBeLessThan(tube.right - tube.left);
  });
  it("stir, shake, excite and crystallize change motion without breaking finiteness", () => {
    const state = createSandbox(300, 240, 10, 9);
    const before = state.particles.map((p) => Math.hypot(p.vx, p.vy));
    stirSandbox(state); shakeSandbox(state); exciteSandbox(state);
    expect(state.particles.every((p) => Number.isFinite(p.vx) && Number.isFinite(p.vy))).toBe(true);
    expect(state.particles.some((p, i) => Math.hypot(p.vx, p.vy) !== before[i])).toBe(true);
    crystallizeSandbox(state);
    expect(Math.max(...state.particles.map((p) => Math.hypot(p.vx, p.vy)))).toBeLessThan(30);
  });
  it("filter and evaporate remove particles and their bonds cleanly", () => {
    const state = createSandbox(300, 240, 0, 3);
    const a = addSandboxParticle(state, "O", 100, 100);
    const b = addSandboxParticle(state, "O", 105, 100);
    addSandboxParticle(state, "H", 150, 150);
    state.bonds.push({ a: a.id, b: b.id });
    expect(filterSandbox(state, "O")).toBe(2);
    expect(state.particles).toHaveLength(1);
    expect(state.bonds).toHaveLength(0);
    pourSandbox(state, "H", 10);
    expect(evaporateSandbox(state)).toBeGreaterThanOrEqual(1);
    expect(evaporateSandbox(createSandbox(200, 200, 0, 1))).toBe(0);
  });
  it("pour respects the cap and electrolysis releases at most two bonds", () => {
    const state = createSandbox(300, 240, 0, 4);
    const n1 = addSandboxParticle(state, "Na", 50, 50);
    const c1 = addSandboxParticle(state, "Cl", 56, 50);
    state.bonds.push({ a: n1.id, b: c1.id }, { a: n1.id, b: c1.id }, { a: n1.id, b: c1.id });
    expect(electrolyzeSandbox(state)).toBe(2);
    expect(state.bonds).toHaveLength(1);
    expect(pourSandbox(state, "H", SANDBOX_MAX_PARTICLES + 20)).toBeLessThanOrEqual(SANDBOX_MAX_PARTICLES);
    expect(sandboxComposition(state).H).toBeGreaterThan(0);
  });
  it("snapshots round-trip and restore sanitizes bad container/pressure values", () => {
    const state = createSandbox(320, 240, 8, 21);
    setSandboxContainer(state, "flask"); state.catalyst = true; state.pressure = 1.6;
    const snapshot = snapshotSandbox(state);
    const fresh = createSandbox(320, 240, 0, 1);
    restoreSandboxSnapshot(fresh, { ...snapshot, container: "bogus" as never, pressure: 99 });
    expect(fresh.particles).toHaveLength(8);
    expect(fresh.container).toBe("beaker");
    expect(fresh.pressure).toBe(2.5);
    expect(fresh.catalyst).toBe(true);
  });
});
