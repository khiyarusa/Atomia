// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createGraph } from "@atomia/chem";
import { MoleculeBuilder } from "./MoleculeBuilder";
import { QuestsLab } from "./QuestsLab";
import { GalleryLab } from "./GalleryLab";
import { useMoleculeStore } from "./store";

vi.mock("@atomia/render/renderer", () => ({
  createMoleculeRenderer: () => ({
    setMolecule() {}, setSelected() {}, setQuality() {}, getQuality: () => "low",
    setOrbitals() {}, setParticles() {}, setCloud() {}, setLife() {}, setTemperature() {}, resetView() {}, resize() {}, dispose() {}
  })
}));

beforeEach(() => {
  localStorage.clear();
  useMoleculeStore.setState({ graph: createGraph(), selectedAtom: null, bondOrder: 1, history: [], future: [] });
});
afterEach(() => cleanup());

describe("v4 mode depth capabilities (stage 45)", () => {
  it("builder shows geometry insight for built molecules", async () => {
    const { container } = render(<MoleculeBuilder lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: /Start with Oxygen/ }));
    fireEvent.click(screen.getByRole("button", { name: /Add Hydrogen/i }));
    fireEvent.click(screen.getByRole("button", { name: /Add Hydrogen/i }));
    act(() => { useMoleculeStore.getState().connect(0, 1); useMoleculeStore.getState().connect(0, 2); });
    await waitFor(() => expect(container.textContent).toContain("Bent"));
    expect(container.textContent).toContain("Shape around busiest atom");
  });

  it("quests show story arcs and continue the next mission", () => {
    const { container } = render(<QuestsLab lang="en" onNavigate={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Story arcs" })).toBeTruthy();
    const continueButtons = screen.getAllByRole("button", { name: /Continue arc/ });
    expect(continueButtons.length).toBe(6);
    fireEvent.click(continueButtons[2]);
    expect(container.querySelector(".quest-detail h2")?.textContent ?? "").toMatch(/hydrogen|iron|gold/i);
  });

  it("gallery collections and side-by-side compare work", async () => {
    localStorage.setItem("atomia.gallery.v1", JSON.stringify([
      { id: "m1", graph: { atoms: [{ element: "O" }, { element: "H" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }] }, formula: "H2O", name: { en: "Water", fa: "آب" }, savedAt: 1 },
      { id: "m2", graph: { atoms: [{ element: "C" }, { element: "O" }, { element: "O" }], bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 2 }] }, formula: "CO2", name: { en: "Carbon dioxide", fa: "کربن دی‌اکسید" }, savedAt: 2 }
    ]));
    render(<GalleryLab lang="en" onNavigate={vi.fn()} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Collection" })[0]);
    fireEvent.change(screen.getByLabelText("Collection"), { target: { value: "Drinks" } });
    fireEvent.click(screen.getByRole("button", { name: "Save collection" }));
    expect(screen.getByRole("button", { name: "Drinks" })).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: "Compare" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "Compare" })[1]);
    await waitFor(() => expect(screen.getByRole("heading", { name: "Side-by-side compare" })).toBeTruthy());
    expect(document.querySelectorAll(".molecule-compare .gallery-card").length).toBe(2);
  });
});
