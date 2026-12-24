// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ReactionsLab } from "./ReactionsLab";
import { StatesLab } from "./StatesLab";

vi.mock("@atomia/render/lab-renderer", () => ({
  createReactionRenderer: () => ({ setReaction() {}, setQuality() {}, resize() {}, dispose() {}, captureImage: () => "", getStats: () => ({}) }),
  createStatesRenderer: () => ({ setState() {}, setQuality() {}, resize() {}, dispose() {}, captureImage: () => "", getStats: () => ({}) }),
  createSandboxRenderer: () => ({ render() {}, setQuality() {}, getQuality: () => "medium", resize() {}, setTrails() {}, dispose() {}, captureImage: () => "", getStats: () => ({}) })
}));

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe("stage 64 reactions, states and sandbox living cues", () => {
  it("marks exothermic reactions with a warm visual cue and labels it as a visual cue only", async () => {
    const { container } = render(<ReactionsLab lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Mix!" }));
    await waitFor(() => expect(container.querySelector(".reaction-stage")?.className).toContain("energy-exothermic"));
    expect(screen.getByText(/Visual cue only/)).toBeTruthy();
    expect(container.querySelector(".reaction-stage")?.className).toContain("phase-");
  });

  it("reaction teaching timeline pauses and steps through the reaction (stage 73)", async () => {
    render(<ReactionsLab lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Mix!" }));
    const slider = await screen.findByRole("slider", { name: "Scrub reaction steps" });
    const pause = screen.getByRole("button", { name: "Pause" });
    expect(slider).toBeTruthy();
    fireEvent.click(pause);
    expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Step +10%" }));
    expect((slider as HTMLInputElement).value).toBe("60");
  });

  it("deep-linked reaction pair mixes automatically", async () => {
    const { container } = render(<ReactionsLab lang="en" initialPair={["H2", "O2"]} />);
    await waitFor(() => expect(container.querySelector(".equation")?.textContent).toContain("2H2 + O2 → 2H2O"));
  });

  it("states lab shows animated numeric gauges and announces a real phase change", async () => {
    const { container } = render(<StatesLab lang="en" />);
    expect(container.querySelectorAll(".state-gauge").length).toBe(3);
    expect(container.querySelector(".gauge-bar")).toBeTruthy();
    const temp = screen.getByRole("slider", { name: "Temperature" });
    fireEvent.change(temp, { target: { value: "420" } });
    await waitFor(() => expect(container.querySelector(".phase-pill")?.textContent).toBe("Gas"));
    expect(container.querySelector(".phase-change-note")?.textContent).toContain("Phase changed: Gas");
    const gaugeValues = Array.from(container.querySelectorAll(".gauge-value")).map((el) => el.textContent);
    expect(gaugeValues.some((text) => text?.includes("420"))).toBe(true);
  });

  it("uses the tier particle caps in all pooled lab scenes and exposes sandbox trails + honest cap counter", () => {
    const renderer = fs.readFileSync(path.resolve(__dirname, "../../../packages/render/src/lab-renderer.ts"), "utf8");
    expect(renderer.match(/new ParticlePool\(particleCapForTier\(stage\.getTier\(\)\)\)/g)?.length).toBe(3);
    expect(renderer).toContain("setTrails(enabled: boolean)");
    expect(renderer).toContain("trailsEnabled");
    expect(renderer).toContain("energyDirection");
    const sandbox = fs.readFileSync(path.resolve(__dirname, "SandboxLab.tsx"), "utf8");
    expect(sandbox).toContain("trailsToggle");
    expect(sandbox).toContain("setTrails");
    expect(sandbox).toContain("SANDBOX_MAX_PARTICLES");
    const quality = fs.readFileSync(path.resolve(__dirname, "../../../packages/render/src/quality.ts"), "utf8");
    expect(quality).toContain("fxParticleCap: 500");
    expect(quality).toContain("fxParticleCap: 2000");
    expect(quality).toContain("fxParticleCap: 6000");
  });
});
