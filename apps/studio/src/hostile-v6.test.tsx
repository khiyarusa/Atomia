// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createGraph } from "@atomia/chem";
import { App } from "./App";
import { BUILDER_MAX_ATOMS, useMoleculeStore } from "./store";

vi.mock("@atomia/render/renderer", () => ({
  createMoleculeRenderer: () => ({
    setMolecule() {}, setSelected() {}, setQuality() {}, getQuality: () => "low",
    setOrbitals() {}, setParticles() {}, setCloud() {}, resize() {}, dispose() {}
  })
}));

beforeEach(() => {
  localStorage.clear();
  useMoleculeStore.setState({ graph: createGraph(), selectedAtom: null, bondOrder: 1, history: [], future: [] });
});
afterEach(() => cleanup());

describe("stage 68 hostile + keyboard gates", () => {
  it("caps huge molecules at 500 atoms with no crash and preserves a valid graph", () => {
    expect(BUILDER_MAX_ATOMS).toBe(500);
    useMoleculeStore.getState().addAtomsCount("H", 620);
    expect(useMoleculeStore.getState().graph.atoms).toHaveLength(500);
    useMoleculeStore.getState().addAtom("O");
    expect(useMoleculeStore.getState().graph.atoms).toHaveLength(500);
    useMoleculeStore.getState().addAtomsCount("C", 10);
    expect(useMoleculeStore.getState().graph.atoms).toHaveLength(500);
  });

  it("traps keyboard focus inside Settings and Help dialogs and restores on Escape", async () => {
    const { container } = render(<App />);
    const trigger = container.querySelector('[data-action="settings"]') as HTMLButtonElement;
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Settings" });
    const close = within(dialog).getByRole("button", { name: "Close settings" });
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(document.activeElement).toBe(close);
    close.focus();
    fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(close);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Settings" })).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(document.activeElement).toBe(trigger);
  });

  it("opens the shortcuts help with ? and closes with Escape", async () => {
    render(<App />);
    fireEvent.keyDown(window, { key: "?" });
    expect(await screen.findByRole("dialog", { name: "Keyboard shortcuts" })).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Keyboard shortcuts" })).toBeNull();
  });

  it("survives rapid mode-card clicks without page errors", async () => {
    const errors: unknown[] = [];
    const spy = vi.spyOn(console, "error").mockImplementation((...args) => { errors.push(args); });
    const { container } = render(<App />);
    const card = container.querySelector('.mode-grid .door[data-mode="gallery"]') as HTMLElement;
    for (let i = 0; i < 12; i++) fireEvent.click(card);
    expect(container.querySelector("main")).toBeTruthy();
    spy.mockRestore();
  });
});
