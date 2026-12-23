// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createGraph } from "@atomia/chem";
import { useMoleculeStore } from "./store";

const mocks = vi.hoisted(() => ({
  options: null as { onContextLost?: () => void } | null,
  shouldThrow: false
}));

vi.mock("@atomia/render/renderer", () => ({
  createMoleculeRenderer: (_container: HTMLElement, options: { onContextLost?: () => void }) => {
    if (mocks.shouldThrow) throw new Error("WebGL unavailable");
    mocks.options = options;
    return {
      setMolecule() {}, setSelected() {}, setQuality() {}, getQuality: () => "medium",
      setOrbitals() {}, setParticles() {}, setCloud() {}, resize() {}, dispose() {}
    };
  }
}));

import { MoleculeBuilder } from "./MoleculeBuilder";
import { ErrorBoundary } from "./ErrorBoundary";

beforeEach(() => {
  localStorage.clear();
  mocks.options = null;
  mocks.shouldThrow = false;
  useMoleculeStore.setState({ graph: createGraph(), selectedAtom: null, bondOrder: 1, history: [], future: [] });
});
afterEach(() => cleanup());

describe("WebGL robustness", () => {
  it("shows an honest message + text description on context loss and can retry 3D", async () => {
    const { container } = render(<MoleculeBuilder lang="en" />);
    await waitFor(() => expect(mocks.options?.onContextLost).toBeTypeOf("function"));
    mocks.options!.onContextLost!();
    await waitFor(() => expect(screen.getByText("3D view paused. Try again to restart the lab.")).toBeTruthy());
    expect(container.querySelector(".schematic-svg")).toBeNull();
    expect(container.querySelector(".molecule-text-desc")?.textContent).toContain("Text description");
    fireEvent.click(screen.getByRole("button", { name: "Try 3D again" }));
    await waitFor(() => expect(container.querySelector(".molecule-scene")).toBeTruthy());
  });

  it("shows a plain-language text description (never a flat 2D drawing) when WebGL is unavailable", async () => {
    mocks.shouldThrow = true;
    const { container } = render(<MoleculeBuilder lang="en" />);
    await waitFor(() => expect(screen.getByText("3D view is not available here")).toBeTruthy());
    expect(container.querySelector(".schematic-svg")).toBeNull();
    expect(container.querySelector(".molecule-text-desc")?.textContent).toContain("Text description");
    expect(screen.getByText(/A plain text description/)).toBeTruthy();
  });

  it("error boundary shows a human message instead of a white screen", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    function Broken(): JSX.Element { throw new Error("boom"); }
    render(<ErrorBoundary lang="en"><Broken /></ErrorBoundary>);
    expect(screen.getByText("Something went wrong.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reload app" })).toBeTruthy();
    spy.mockRestore();
  });
});
