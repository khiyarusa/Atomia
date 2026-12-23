import { describe, expect, it } from "vitest";
import { addSandboxParticle, createSandbox, stepSandbox } from "./sandbox";
import { layoutMolecule } from "./layout";

function now() { return performance.now(); }

describe("stage 56 hot-loop benchmark (TS baseline, measured)", () => {
  it("steps a 300-particle sandbox and layouts molecules within weak-system budgets", () => {
    const state = createSandbox(960, 600, 0, 2024);
    for (let i = 0; i < 300; i++) addSandboxParticle(state, i % 3 === 0 ? "O" : i % 3 === 1 ? "H" : "C");
    for (let i = 0; i < 20; i++) stepSandbox(state, 1 / 60, { heat: 0.4, gravity: 0.2 });
    const sandboxStart = now();
    const steps = 600;
    for (let i = 0; i < steps; i++) stepSandbox(state, 1 / 60, { heat: 0.4, gravity: 0.2 });
    const sandboxMsPerStep = (now() - sandboxStart) / steps;

    const atoms = Array.from({ length: 200 }, (_, i) => ({ element: i % 2 === 0 ? "C" : "H" }));
    const bonds = Array.from({ length: 199 }, (_, i) => ({ a: i, b: i + 1, order: 1 as const }));
    const graph = { atoms, bonds };
    for (let i = 0; i < 10; i++) layoutMolecule(graph);
    const layoutStart = now();
    const runs = 100;
    for (let i = 0; i < runs; i++) layoutMolecule(graph);
    const layoutMs = (now() - layoutStart) / runs;

    const result = {
      sandbox300MsPerStep: Math.round(sandboxMsPerStep * 1000) / 1000,
      layout200MsPerCall: Math.round(layoutMs * 1000) / 1000,
      budgetSandboxMsPerStep: 8,
      budgetLayoutMsPerCall: 8
    };
    console.log("[bench-hotloops]", JSON.stringify(result));
    expect(result.sandbox300MsPerStep).toBeLessThan(result.budgetSandboxMsPerStep);
    expect(result.layout200MsPerCall).toBeLessThan(result.budgetLayoutMsPerCall);
  });
});
