// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { addAtom, addBond, checkValence, createGraph, formulaOfGraph, molarMassOfGraph } from "@atomia/chem";
import { layoutMolecule } from "@atomia/render";
import { parseGalleryJson } from "./share";
import { parseExperimentFile } from "./experimentFile";
import { ReactionsLab } from "./ReactionsLab";
import { App } from "./App";
import { useMoleculeStore } from "./store";

beforeEach(() => {
  localStorage.clear();
  useMoleculeStore.setState({ graph: createGraph(), selectedAtom: null, bondOrder: 1, history: [], future: [] });
});
afterEach(() => cleanup());

describe("stage 48 hostile pass", () => {
  it("survives language and theme switching mid-reaction", async () => {
    const { container, rerender } = render(<ReactionsLab lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Mix!" }));
    expect(container.querySelector(".equation")?.textContent).toContain("2H2 + O2 → 2H2O");
    rerender(<ReactionsLab lang="fa" />);
    expect(container.querySelector(".equation")?.textContent).toContain("2H2 + O2 → 2H2O");
    expect(container.textContent).toContain("چرا این اتفاق افتاد");
    document.documentElement.dataset.theme = "light";
    rerender(<ReactionsLab lang="en" />);
    expect(container.querySelector(".equation")?.textContent).toContain("2H2 + O2 → 2H2O");
  });
  it("survives resize storms and rapid undo/redo clicks", () => {
    render(<ReactionsLab lang="en" />);
    for (let i = 0; i < 60; i++) window.dispatchEvent(new Event("resize"));
    const store = useMoleculeStore.getState();
    for (let i = 0; i < 120; i++) store.addAtom(i % 2 ? "H" : "O");
    for (let i = 0; i < 100; i++) useMoleculeStore.getState().undo();
    for (let i = 0; i < 100; i++) useMoleculeStore.getState().redo();
    expect(useMoleculeStore.getState().graph.atoms).toHaveLength(120);
  });
  it("handles huge molecules without NaN or crashes", () => {
    let graph = createGraph();
    for (let i = 0; i < 160; i++) graph = addAtom(graph, i % 2 ? "C" : "H").graph;
    for (let i = 1; i < 160; i++) { try { graph = addBond(graph, i - 1, i); } catch { /* valence guarded */ } }
    const layout = layoutMolecule(graph);
    expect(layout.positions).toHaveLength(160);
    expect(layout.positions.every((pos) => pos.every((value) => Number.isFinite(value)))).toBe(true);
    expect(Number.isFinite(molarMassOfGraph(graph))).toBe(true);
    expect(formulaOfGraph(graph).length).toBeGreaterThan(1);
    expect(checkValence(graph)).toHaveLength(160);
  });
  it("rejects hostile import payloads without crashing", () => {
    expect(() => parseGalleryJson(JSON.stringify({ items: Array.from({ length: 300 }, (_, i) => ({ id: `x${i}`, graph: { atoms: [{ element: "H" }], bonds: [] }, name: { en: "H", fa: "H" } })) }))).not.toThrow();
    expect(parseGalleryJson(JSON.stringify({ items: Array.from({ length: 300 }, (_, i) => ({ id: `x${i}`, graph: { atoms: [{ element: "H" }], bonds: [] }, name: { en: "H", fa: "H" } })) }))).toHaveLength(300);
    expect(() => parseExperimentFile(JSON.stringify({ kind: "experiment", snapshot: { particles: Array.from({ length: 999 }, (_, i) => ({ id: i, element: "H", x: 0, y: 0, vx: 0, vy: 0 })), bonds: [] } }))).toThrow();
    expect(() => parseExperimentFile("null")).toThrow();
  });
  it("shows offline banner and recovers online without losing the page", async () => {
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    render(<App />);
    act(() => { window.dispatchEvent(new Event("offline")); });
    expect(await screen.findByText(/You are offline/)).toBeTruthy();
    Object.defineProperty(navigator, "onLine", { value: true, configurable: true });
    act(() => { window.dispatchEvent(new Event("online")); });
    expect(await screen.findByText("Back online.")).toBeTruthy();
  });
});
