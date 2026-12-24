// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createGraph } from "@atomia/chem";
import { MoleculeBuilder } from "./MoleculeBuilder";
import { ReactionsLab } from "./ReactionsLab";
import { QuestsLab } from "./QuestsLab";
import { StatesLab } from "./StatesLab";
import { PeriodicExplorer } from "./PeriodicExplorer";
import { GalleryLab } from "./GalleryLab";
import { QuizLab } from "./QuizLab";
import { App } from "./App";
import { useMoleculeStore } from "./store";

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

describe("UI interactions", () => {
  it("builder palette adds atoms and shows live count", () => {
    render(<MoleculeBuilder lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: /Start with Oxygen/ }));
    fireEvent.click(screen.getByRole("button", { name: /Add Hydrogen/i }));
    fireEvent.click(screen.getByRole("button", { name: /Add Hydrogen/i }));
    expect(screen.getByText(/Atoms:\s*3/)).toBeTruthy();
    expect(useMoleculeStore.getState().graph.atoms).toHaveLength(3);
  });

  it("reactions lab mixes H2 + O2 and a single substance H2O2", async () => {
    const { container } = render(<ReactionsLab lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Mix!" }));
    await waitFor(() => expect(container.querySelector(".equation")?.textContent).toContain("2H2 + O2 → 2H2O"));
    const selects = container.querySelectorAll("select");
    fireEvent.change(selects[0], { target: { value: "H2O2" } });
    fireEvent.change(selects[1], { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Mix!" }));
    await waitFor(() => expect(container.querySelector(".equation")?.textContent).toContain("2H2O2 → 2H2O + O2"));
  });

  it("reactions lab does not hide an unmatched pair behind a single-reactant fallback", async () => {
    const { container } = render(<ReactionsLab lang="en" />);
    const selects = container.querySelectorAll("select");
    fireEvent.change(selects[0], { target: { value: "H2O2" } });
    fireEvent.change(selects[1], { target: { value: "NaCl" } });
    fireEvent.click(screen.getByRole("button", { name: "Mix!" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "No curated reaction for these two yet." })).toBeTruthy());
    expect(container.querySelector(".equation")).toBeNull();
  });

  it("offers both glucose fermentation pathways and pH/titration tools", async () => {
    const { container } = render(<ReactionsLab lang="en" />);
    const selects = container.querySelectorAll("select");
    fireEvent.change(selects[0], { target: { value: "C6H12O6" } });
    fireEvent.change(selects[1], { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Mix!" }));
    await waitFor(() => expect(container.textContent).toContain("Possible pathways"));
    const pathwayButtons = container.querySelectorAll(".pathway-row button");
    expect(pathwayButtons.length).toBe(2);
    fireEvent.click(pathwayButtons[1]);
    await waitFor(() => expect(container.textContent).toContain("Lactic acid"));
    expect(container.textContent).toContain("pH = 2.00");
    expect(container.textContent).toContain("Stoichiometry & limiting reagent");
  });

  it("missions gate completion on steps and learning check", async () => {
    const onNavigate = vi.fn();
    const { container } = render(<QuestsLab lang="en" onNavigate={onNavigate} />);
    const checks = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    expect(checks).toHaveLength(3);
    checks.forEach((box) => fireEvent.click(box));
    const finish = screen.getByRole("button", { name: "Finish mission" }) as HTMLButtonElement;
    expect(finish.disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "H2O" }));
    expect(finish.disabled).toBe(false);
    fireEvent.click(finish);
    await waitFor(() => expect(container.querySelector(".detail-fact[role=status]")?.textContent).toContain("Mission complete"));
  });

  it("states presets update the phase and explanation", () => {
    const { container } = render(<StatesLab lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: /Boil ethanol/ }));
    expect(container.querySelector(".phase-pill")?.textContent).toBe("Gas");
    expect(screen.getByText(/Why this phase/)).toBeTruthy();
  });

  it("periodic explorer opens and closes element detail with v3 data", async () => {
    render(<PeriodicExplorer lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: /Oxygen/ }));
    expect(screen.getByRole("heading", { name: "Oxygen" })).toBeTruthy();
    expect(screen.getByText("Electron configuration")).toBeTruthy();
    expect(screen.getByText("Typical uses")).toBeTruthy();
    expect(screen.getByText("Safety notes")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Close/ }));
    expect(screen.getByPlaceholderText("Search element or symbol...")).toBeTruthy();
  });

  it("gallery search filters showcase compounds", () => {
    render(<GalleryLab lang="en" onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole("tab", { name: "Showcase" }));
    fireEvent.change(screen.getByPlaceholderText(/Search showcase/), { target: { value: "Caffeine" } });
    expect(screen.getAllByRole("heading", { name: "Caffeine" }).length).toBeGreaterThan(0);
    fireEvent.change(screen.getByPlaceholderText(/Search showcase/), { target: { value: "zzz-nothing" } });
    expect(screen.getByRole("heading", { name: "Nothing matches that search." })).toBeTruthy();
  });

  it("quiz reveal and answer updates all-time practice", async () => {
    render(<QuizLab lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Reveal answer" }));
    fireEvent.click(await screen.findByRole("button", { name: "I knew it" }));
    expect(await screen.findByText(/Answered 1/)).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Topic mastery" })).toBeTruthy();
  });

  it("settings dialog navigates to Design System and closes", async () => {
    const { container } = render(<App />);
    fireEvent.click(container.querySelector('[data-action="settings"]')!);
    const dialog = await screen.findByRole("dialog", { name: "Settings" });
    expect(dialog).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Design system" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Design System" })).toBeTruthy());
    expect(screen.queryByRole("dialog", { name: "Settings" })).toBeNull();
  });

  it("theme toggle switches to light theme and persists the choice", async () => {
    const { container } = render(<App />);
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("dark"));
    fireEvent.click(container.querySelector('[data-action="theme"]')!);
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("light"));
    expect(localStorage.getItem("atomia.theme")).toBe("light");
    fireEvent.click(container.querySelector('[data-action="theme"]')!);
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("dark"));
  });

  it("builder edits atom charge and existing bond order/removal", async () => {
    const { container } = render(<MoleculeBuilder lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: /Start with Oxygen/ }));
    fireEvent.click(screen.getByRole("button", { name: /Add Hydrogen/i }));
    fireEvent.click(screen.getByRole("button", { name: "+1" }));
    expect(useMoleculeStore.getState().graph.atoms[1].charge).toBe(1);
    act(() => { useMoleculeStore.getState().connect(0, 1); });
    await waitFor(() => expect(container.querySelector(".bond-row")).toBeTruthy());
    const orderButtons = container.querySelectorAll<HTMLButtonElement>(".bond-row .segmented button");
    fireEvent.click(orderButtons[1]);
    expect(useMoleculeStore.getState().graph.bonds[0].order).toBe(2);
    fireEvent.click(screen.getByRole("button", { name: /Remove bond O–H/ }));
    expect(useMoleculeStore.getState().graph.bonds).toHaveLength(0);
  });

  it("reactions prediction, replay and temperature effect work", async () => {
    const { container } = render(<ReactionsLab lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Yes, they react" }));
    fireEvent.click(screen.getByRole("button", { name: "Mix!" }));
    await waitFor(() => expect(container.textContent).toContain("Your prediction was right!"));
    expect(screen.getByRole("button", { name: "Replay animation" })).toBeTruthy();
    const tempSlider = screen.getByRole("slider", { name: "Temperature" });
    fireEvent.change(tempSlider, { target: { value: "500" } });
    expect(container.textContent).toContain("500");
    expect(container.textContent).toContain("Temperature effect");
  });

  it("periodic filters, heatmap and compare work", async () => {
    const { container } = render(<PeriodicExplorer lang="en" />);
    fireEvent.change(screen.getByLabelText("State"), { target: { value: "gas" } });
    expect(screen.getByRole("button", { name: /Oxygen/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Iron/ })).toBeNull();
    fireEvent.change(screen.getByLabelText("State"), { target: { value: "all" } });
    fireEvent.click(screen.getByRole("button", { name: "Electronegativity heatmap" }));
    expect(container.querySelectorAll(".tile-heat-value").length).toBeGreaterThan(100);
    fireEvent.click(screen.getByRole("button", { name: /Oxygen/ }));
    const compareSelect = screen.getByLabelText("Compare with");
    fireEvent.change(compareSelect, { target: { value: "6" } });
    expect(container.querySelector(".compare-table")?.textContent).toContain("Carbon");
    expect(screen.getByRole("heading", { name: "Compare two elements" })).toBeTruthy();
  });

  it("missions reset progress only after confirmation", async () => {
    localStorage.setItem("atomia.progress.v1", JSON.stringify({ completed: { "quest-build-1": { stars: 1, completedAt: 1 } } }));
    const { container } = render(<QuestsLab lang="en" onNavigate={vi.fn()} />);
    const resetButtons = screen.getAllByRole("button", { name: "Reset progress" });
    fireEvent.click(resetButtons[0]);
    expect(screen.getByRole("dialog")).toBeTruthy();
    const confirmButtons = screen.getAllByRole("button", { name: "Reset progress" });
    fireEvent.click(confirmButtons[confirmButtons.length - 1]);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(JSON.parse(localStorage.getItem("atomia.progress.v1") ?? '{"completed":{}}').completed).toEqual({});
    expect((container.querySelector(".quest-detail .builder-actions .primary") as HTMLButtonElement | null)?.disabled ?? true).toBe(true);
  });

  it("gallery supports thumbnails, rename and filters", async () => {
    localStorage.setItem("atomia.gallery.v1", JSON.stringify([
      { id: "m1", graph: { atoms: [{ element: "O" }, { element: "H" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 }, { a: 0, b: 2, order: 1 }] }, formula: "H2O", name: { en: "Water", fa: "آب" }, savedAt: 1 },
      { id: "m2", graph: { atoms: [{ element: "H" }, { element: "H" }], bonds: [{ a: 0, b: 1, order: 1 }] }, formula: "H2", name: { en: "H2", fa: "H2" }, savedAt: 2 }
    ]));
    render(<GalleryLab lang="en" onNavigate={vi.fn()} />);
    expect(document.querySelectorAll(".molecule-thumb-wrap").length).toBe(2);
    fireEvent.click(screen.getAllByRole("button", { name: "Rename" })[0]);
    fireEvent.change(screen.getByLabelText("Rename"), { target: { value: "My water" } });
    fireEvent.click(screen.getByRole("button", { name: "Save name" }));
    expect(screen.getByRole("heading", { name: "My water" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Custom builds" }));
    expect(screen.queryByRole("heading", { name: "My water" })).toBeNull();
    expect(screen.getByRole("heading", { name: "H2" })).toBeTruthy();
  });

  it("gallery delete asks for confirmation in a dialog before removing", async () => {
    localStorage.setItem("atomia.gallery.v1", JSON.stringify([{ id: "m1", graph: { atoms: [{ element: "O" }], bonds: [] }, formula: "O", name: { en: "Test oxygen", fa: "اکسیژن آزمایشی" }, savedAt: 1 }]));
    render(<GalleryLab lang="en" onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const buttons = screen.getAllByRole("button", { name: "Delete" });
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(JSON.parse(localStorage.getItem("atomia.gallery.v1") ?? "[]")).toHaveLength(0);
  });
});
