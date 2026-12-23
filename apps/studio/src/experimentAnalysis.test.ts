import { describe, expect, it } from "vitest";
import { createSandbox, addSandboxParticle, snapshotSandbox } from "@atomia/render";
import { analyzeSandboxSnapshot, formulaFromCounts, toyPhEstimate } from "./experimentAnalysis";
import { makeSlot, parseExperimentFile, sanitizePayload, sanitizeSnapshot, serializeExperimentFile } from "./experimentFile";

function waterSnapshot() {
  const state = createSandbox(300, 240, 0, 7);
  const o = addSandboxParticle(state, "O", 100, 100);
  const h1 = addSandboxParticle(state, "H", 116, 100);
  const h2 = addSandboxParticle(state, "H", 100, 116);
  state.bonds.push({ a: o.id, b: h1.id }, { a: o.id, b: h2.id });
  return snapshotSandbox(state);
}

describe("sandbox experiment analysis (stage 43)", () => {
  it("recognises water by structure and checks valence", () => {
    const info = analyzeSandboxSnapshot(waterSnapshot());
    expect(info.formula).toBe("H2O");
    expect(info.atomCount).toBe(3);
    expect(info.bondCount).toBe(2);
    expect(info.valenceOk).toBe(true);
    expect(info.recognition?.en).toBe("Water");
    expect(info.recognition?.match).toBe("structure");
    expect(info.molarMass).toBeGreaterThan(17);
  });
  it("explains unknown mixtures honestly without inventing names", () => {
    const state = createSandbox(300, 240, 0, 8);
    addSandboxParticle(state, "C", 50, 50);
    addSandboxParticle(state, "O", 90, 50);
    const noBonds = analyzeSandboxSnapshot(snapshotSandbox(state));
    expect(noBonds.recognition).toBeNull();
    expect(noBonds.whyUnknown).toBe("no-bonds");
    expect(noBonds.valenceOk).toBe(false);
    expect(noBonds.issues.length).toBeGreaterThan(0);
    const empty = analyzeSandboxSnapshot(snapshotSandbox(createSandbox(200, 200, 0, 1)));
    expect(empty.whyUnknown).toBe("empty");
    expect(empty.formula).toBe("");
  });
  it("gives toy pH and formula helpers", () => {
    expect(toyPhEstimate({ H: 1, Cl: 1 }).kind).toBe("acidic");
    expect(toyPhEstimate({ Na: 1, O: 1 }).kind).toBe("basic");
    expect(toyPhEstimate({ H: 2, O: 1 }).kind).toBe("neutral");
    expect(formulaFromCounts({ C: 1, O: 2 })).toBe("CO2");
  });
});

describe("experiment files and slots (stage 43)", () => {
  it("round-trips a valid experiment file", () => {
    const payload = { name: "My water", savedAt: 123, snapshot: waterSnapshot(), heat: 0.4, gravity: 0.2 };
    const parsed = parseExperimentFile(serializeExperimentFile(payload));
    expect(parsed.name).toBe("My water");
    expect(parsed.snapshot.particles).toHaveLength(3);
    expect(parsed.heat).toBeCloseTo(0.4);
    const slot = makeSlot("Saved", payload);
    expect(slot.name).toBe("Saved");
    expect(slot.id.startsWith("slot-")).toBe(true);
  });
  it("rejects malformed, dangerous or unknown-atom files without crashing", () => {
    expect(() => parseExperimentFile("not-json")).toThrow(/JSON/);
    expect(() => parseExperimentFile(JSON.stringify({ kind: "experiment", snapshot: { particles: [{ element: "Unobtainium", id: 1, x: 0, y: 0, vx: 0, vy: 0 }], bonds: [] } }))).toThrow();
    expect(() => parseExperimentFile(JSON.stringify({ hello: "world" }))).toThrow();
    expect(sanitizeSnapshot({ particles: "bad", bonds: [] })).toBeNull();
    expect(sanitizeSnapshot({ particles: [{ element: "H", id: 1, x: 0, y: 0, vx: 0, vy: 0 }], bonds: [{ a: 1, b: 1 }], container: "bogus", pressure: 99 })).toBeNull();
    expect(sanitizePayload({ name: "x", snapshot: { particles: [], bonds: [] }, heat: 99, gravity: -5 })?.heat).toBe(1);
  });
  it("fuzzes random payloads safely", () => {
    let seed = 42;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const base = waterSnapshot();
    for (let i = 0; i < 120; i++) {
      const mutated = JSON.parse(JSON.stringify(base));
      if (rand() > 0.5) mutated.particles[0].element = ["Xx", "", "H", 7][Math.floor(rand() * 4)];
      if (rand() > 0.6) mutated.bonds[0] = { a: rand() > 0.5 ? 999 : 0, b: 1 };
      if (rand() > 0.7) mutated.pressure = rand() * 100;
      if (rand() > 0.8) mutated.container = "unknown";
      const result = sanitizeSnapshot(mutated);
      expect(result === null || result.particles.length <= 3).toBe(true);
    }
  });
});
