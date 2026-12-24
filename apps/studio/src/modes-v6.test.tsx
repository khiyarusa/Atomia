// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createGraph } from "@atomia/chem";
import { useMoleculeStore } from "./store";
import { PeriodicExplorer } from "./PeriodicExplorer";
import { QuestsLab } from "./QuestsLab";
import { QuizLab } from "./QuizLab";
import { GalleryLab } from "./GalleryLab";
import { MoleculeBuilder } from "./MoleculeBuilder";

vi.mock("@atomia/render/renderer", () => ({
  createMoleculeRenderer: () => ({
    setMolecule() {}, setSelected() {}, setQuality() {}, getQuality: () => "medium",
    setOrbitals() {}, setParticles() {}, setCloud() {}, setLife() {}, setTemperature() {},
    resize() {}, dispose() {}, resetView() {}
  })
}));

beforeEach(() => {
  localStorage.clear();
  useMoleculeStore.setState({ graph: createGraph(), selectedAtom: null, bondOrder: 1, history: [], future: [] });
});
afterEach(() => cleanup());

describe("stage 66 periodic, missions, quiz, gallery and builder depth", () => {
  it("periodic quick filters, add-to-builder and quiz-me actions work", () => {
    const navigate = vi.fn();
    const { container } = render(<PeriodicExplorer lang="en" onNavigate={navigate} />);
    const allTiles = container.querySelectorAll(".element-tile").length;
    fireEvent.click(screen.getByRole("button", { name: "Metals" }));
    expect(container.querySelectorAll(".element-tile").length).toBeLessThan(allTiles);
    fireEvent.click(screen.getByRole("button", { name: "Gases" }));
    expect(container.querySelectorAll(".element-tile").length).toBeLessThan(allTiles);
    fireEvent.click(container.querySelector('.quick-filters .pill')!);
    fireEvent.click(container.querySelector('.element-tile[data-z="8"]')!);
    fireEvent.click(screen.getByRole("button", { name: "Add to builder" }));
    expect(navigate).toHaveBeenCalledWith("builder");
    expect(useMoleculeStore.getState().graph.atoms[0].element).toBe("O");
    fireEvent.click(screen.getByRole("button", { name: "Quiz me" }));
    expect(navigate).toHaveBeenCalledWith("quiz");
    expect(container.querySelector(".element-detail")).toBeTruthy();
  });

  it("missions show an animated path map and a 3-level hint ladder", () => {
    const { container } = render(<QuestsLab lang="en" onNavigate={vi.fn()} />);
    expect(container.querySelectorAll(".mission-node").length).toBeGreaterThan(1);
    const hintButton = screen.getByRole("button", { name: /Show next hint/ });
    fireEvent.click(hintButton);
    expect(container.querySelectorAll(".hint-ladder li").length).toBe(1);
    fireEvent.click(hintButton);
    expect(container.querySelectorAll(".hint-ladder li").length).toBe(2);
    fireEvent.click(hintButton);
    expect(container.querySelectorAll(".hint-ladder li").length).toBe(3);
    expect(screen.getByRole("button", { name: /Show next hint/ }).hasAttribute("disabled")).toBe(true);
  });

  it("quiz has reaction/state focus, optional timer and a session summary", async () => {
    const { container } = render(<QuizLab lang="en" />);
    fireEvent.click(screen.getByRole("tab", { name: "Quiz" }));
    fireEvent.click(screen.getByRole("button", { name: "Reactions" }));
    expect(container.querySelector(".quiz-prompt")?.textContent).toContain("→ ?");
    const timer = screen.getByRole("button", { name: /Timer/ });
    fireEvent.click(timer);
    expect(timer.getAttribute("aria-pressed")).toBe("true");
    const options = container.querySelectorAll<HTMLButtonElement>(".quiz-option");
    fireEvent.click(options[0]);
    expect(await screen.findByRole("heading", { name: "Session summary" })).toBeTruthy();
    expect(container.querySelector(".session-summary")?.textContent).toContain("of 1 correct");
  });

  it("gallery duplicates a saved molecule with a clear copy name", async () => {
    localStorage.setItem("atomia.gallery.v1", JSON.stringify([{ id: "m1", graph: { atoms: [{ element: "O" }, { element: "H" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }] }, formula: "H2O", name: { en: "Water", fa: "آب" }, savedAt: 1 }]));
    render(<GalleryLab lang="en" onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Duplicate" }));
    await waitFor(() => expect(JSON.parse(localStorage.getItem("atomia.gallery.v1") ?? "[]")).toHaveLength(2));
    expect(screen.getByRole("heading", { name: "Water (copy)" })).toBeTruthy();
  });

  it("builder loads quick templates, resets layout and shows approximate measurements", () => {
    const { container } = render(<MoleculeBuilder lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: /Water/ }));
    expect(useMoleculeStore.getState().graph.atoms.length).toBe(3);
    expect(screen.getByRole("heading", { name: "Water" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Measure" }));
    expect(container.querySelector(".measure-panel")?.textContent).toContain("Bond lengths (approx.)");
    expect(container.querySelector(".measure-panel")?.textContent).toContain("not lab-measured geometry");
    const beforeHistory = useMoleculeStore.getState().history.length;
    fireEvent.click(screen.getByRole("button", { name: "Tidy layout" }));
    expect(useMoleculeStore.getState().history.length).toBe(beforeHistory + 1);
    expect(useMoleculeStore.getState().graph.atoms.length).toBe(3);
    act(() => { /* history push is the undoable tidy step */ });
  });
});
