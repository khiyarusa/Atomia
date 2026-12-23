// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createGraph } from "@atomia/chem";
import { useMoleculeStore } from "./store";

const mocks = vi.hoisted(() => ({
  options: null as null | { onHoverAtom?: (i: number | null) => void; onSnapBond?: (a: number, b: number) => void; onAtomClick?: (i: number) => void },
  shake: vi.fn(), orbit: vi.fn(), zoom: vi.fn(), resetView: vi.fn()
}));

vi.mock("@atomia/render/renderer", () => ({
  createMoleculeRenderer: (_container: HTMLElement, options: {
    onHoverAtom?: (i: number | null) => void; onSnapBond?: (a: number, b: number) => void; onAtomClick?: (i: number) => void;
  }) => {
    mocks.options = options;
    return {
      setMolecule() {}, setSelected() {}, setQuality() {}, getQuality: () => "medium",
      setOrbitals() {}, setParticles() {}, setCloud() {}, setLife() {}, setTemperature() {},
      resize() {}, dispose() {}, shake: mocks.shake, orbit: mocks.orbit, zoom: mocks.zoom, resetView() { mocks.resetView(); }
    };
  }
}));

import { MoleculeBuilder } from "./MoleculeBuilder";
import { ToastHost } from "./Feedback";

beforeEach(() => {
  localStorage.clear();
  mocks.options = null;
  mocks.shake.mockClear(); mocks.orbit.mockClear(); mocks.zoom.mockClear(); mocks.resetView.mockClear();
  useMoleculeStore.setState({ graph: createGraph(), selectedAtom: null, bondOrder: 1, history: [], future: [] });
});
afterEach(() => cleanup());

describe("v5 stage 52 interactions — pick, hover, invalid bond, charge feedback", () => {
  it("shows an element hover label when the 3D renderer reports a hovered atom", async () => {
    render(<MoleculeBuilder lang="en" />);
    await waitFor(() => expect(mocks.options?.onHoverAtom).toBeTypeOf("function"));
    fireEvent.click(screen.getByRole("button", { name: /Add Oxygen/i }));
    act(() => mocks.options!.onHoverAtom!(0));
    await waitFor(() => expect(document.querySelector(".scene-hover-badge")?.textContent).toContain("Oxygen"));
    expect(document.querySelector(".scene-hover-badge")?.textContent).toContain("O");
  });

  it("gently shakes the 3D scene and shows a human hint on an invalid bond", async () => {
    render(<><MoleculeBuilder lang="en" /><ToastHost lang="en" /></>);
    await waitFor(() => expect(mocks.options?.onSnapBond).toBeTypeOf("function"));
    act(() => mocks.options!.onSnapBond!(0, 1));
    await waitFor(() => expect(mocks.shake).toHaveBeenCalled());
    await waitFor(() => expect(document.querySelector(".toast")?.textContent).toMatch(/bond|valence|atom/i));
  });

  it("renders the charge halo legend with signs (never colour alone) and keeps palette glossy", () => {
    const { container } = render(<MoleculeBuilder lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: /Start with Oxygen/i }));
    expect(container.querySelector(".charge-legend")?.textContent).toContain("Positive charge");
    expect(container.querySelector(".charge-legend")?.textContent).toContain("Negative charge");
    expect(container.querySelectorAll(".halo-dot").length).toBe(2);
    expect(container.querySelectorAll(".atom-dot").length).toBeGreaterThan(10);
  });

  it("starts with electron shells off on the weak (Lite) tier", () => {
    localStorage.setItem("atomia.quality", "low");
    render(<MoleculeBuilder lang="en" />);
    const orbitals = screen.getByRole("button", { name: /Electron shells/i });
    expect(orbitals.getAttribute("aria-pressed")).toBe("false");
  });

  it("supports keyboard orbit, zoom and reset on the 3D scene", async () => {
    render(<MoleculeBuilder lang="en" />);
    const scene = document.querySelector(".molecule-canvas") as HTMLElement;
    await waitFor(() => expect(scene?.getAttribute("data-scene-ready")).toBe("1"));
    fireEvent.keyDown(scene, { key: "ArrowLeft" });
    fireEvent.keyDown(scene, { key: "+" });
    fireEvent.keyDown(scene, { key: "Home" });
    expect(mocks.orbit).toHaveBeenCalled();
    expect(mocks.zoom).toHaveBeenCalled();
    expect(mocks.resetView).toHaveBeenCalled();
  });
});
