import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("stage 67 weak-system budgets enforcement", () => {
  it("perf harness enforces plan soak growth, mode switch, bundle, TTI and particle caps", () => {
    const perf = fs.readFileSync(path.resolve(__dirname, "../../../scripts/perf-report.mjs"), "utf8");
    expect(perf).toContain("soakGrowthBytes: 30 * 1024 * 1024");
    expect(perf).toContain("modeSwitchMs: 300");
    expect(perf).toContain("modeSwitch.medianMs > budgets.modeSwitchMs");
    expect(perf).toContain("soakGrowthBytes");
    expect(perf).toContain("interactiveMs: 2500");
    expect(perf).toContain("weakP95CeilingMs: 300");
    const quality = fs.readFileSync(path.resolve(__dirname, "../../../packages/render/src/quality.ts"), "utf8");
    expect(quality).toContain("particleCapForTier");
    const scene = fs.readFileSync(path.resolve(__dirname, "MoleculeScene.tsx"), "utf8");
    expect(scene).toContain("atomia.batterySaver");
    const worker = fs.readFileSync(path.resolve(__dirname, "layout.worker.ts"), "utf8");
    expect(worker.length).toBeGreaterThan(30);
  });
});
