// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createGraph } from "@atomia/chem";
import { useMoleculeStore } from "./store";
import { filterPalette, formulaTokens, loadRecentAtoms, recordRecentAtom, valencePercent } from "./builderExtras";

vi.mock("@atomia/render/renderer", () => ({
  createMoleculeRenderer: () => ({
    setMolecule() {}, setSelected() {}, setQuality() {}, getQuality: () => "medium",
    setOrbitals() {}, setParticles() {}, setCloud() {}, setLife() {}, setTemperature() {},
    resize() {}, dispose() {}, shake() {}, resetView() {}
  })
}));

import { MoleculeBuilder } from "./MoleculeBuilder";

beforeEach(() => {
  localStorage.clear();
  useMoleculeStore.setState({ graph: createGraph(), selectedAtom: null, bondOrder: 1, history: [], future: [] });
});
afterEach(() => cleanup());

describe("stage 63 builder helpers", () => {
  it("splits Hill formulas into animation tokens without inventing counts", () => {
    expect(formulaTokens("H2O").map((item) => `${item.symbol}${item.count}`)).toEqual(["H2", "O"]);
    expect(formulaTokens("C6H12O6").map((item) => `${item.symbol}${item.count}`)).toEqual(["C6", "H12", "O6"]);
    expect(formulaTokens("").length).toBe(0);
  });
  it("filters the tray by symbol, English and Persian names", () => {
    const lookup = (symbol: string) => ({
      O: { symbol: "O", name: { en: "Oxygen", fa: "اکسیژن" } },
      H: { symbol: "H", name: { en: "Hydrogen", fa: "هیدروژن" } }
    } as Record<string, { symbol: string; name: { en: string; fa: string } }>)[symbol];
    expect(filterPalette(["H", "O"], "hyd", lookup, "en")).toEqual(["H"]);
    expect(filterPalette(["H", "O"], "اکسیژن", lookup, "fa")).toEqual(["O"]);
    expect(filterPalette(["H", "O"], "oxy", lookup, "en")).toEqual(["O"]);
    expect(filterPalette(["H", "O"], "", lookup, "en")).toEqual(["H", "O"]);
  });
  it("records recently used atoms deduplicated and capped, surviving corrupt storage", () => {
    expect(loadRecentAtoms()).toEqual([]);
    recordRecentAtom("O"); recordRecentAtom("H"); recordRecentAtom("O");
    expect(loadRecentAtoms()).toEqual(["O", "H"]);
    localStorage.setItem("atomia.builder.recents.v1", "{not json");
    expect(loadRecentAtoms()).toEqual([]);
    localStorage.setItem("atomia.builder.recents.v1", JSON.stringify(["O", "longsymbol", 5]));
    expect(loadRecentAtoms()).toEqual(["O"]);
  });
  it("computes the valence meter percent from real statuses", () => {
    expect(valencePercent([])).toBe(0);
    expect(valencePercent([{ satisfied: true }, { satisfied: false }])).toBe(50);
    expect(valencePercent([{ satisfied: true }, { satisfied: true }])).toBe(100);
  });
});

describe("stage 63 builder UI — tray search, recents, drag ghost, valence meter, formula animation, clear confirm", () => {
  it("search filters palette and preserves a keyboard Add path", async () => {
    const { container } = render(<MoleculeBuilder lang="en" />);
    const search = screen.getByRole("searchbox", { name: /Search atoms/ });
    fireEvent.change(search, { target: { value: "Oxy" } });
    expect(container.querySelectorAll(".palette .atom-button").length).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: /Add Oxygen/i }));
    expect(useMoleculeStore.getState().graph.atoms[0].element).toBe("O");
    await waitFor(() => expect(localStorage.getItem("atomia.builder.recents.v1")).toContain("O"));
    fireEvent.change(search, { target: { value: "zzzz" } });
    expect(screen.getByText("No atom matches that search.")).toBeTruthy();
  });

  it("shows recent atoms with distinct accessible names so buttons stay unique", async () => {
    localStorage.setItem("atomia.builder.recents.v1", JSON.stringify(["H", "O"]));
    const { container } = render(<MoleculeBuilder lang="en" />);
    expect(container.querySelectorAll(".recent-atom").length).toBe(2);
    expect(screen.getAllByRole("button", { name: /Add Hydrogen/i }).length).toBe(1);
    expect(screen.getByRole("button", { name: /Add recent Hydrogen/i })).toBeTruthy();
  });

  it("renders valence meter progressbar and animated formula tokens", async () => {
    const { container } = render(<MoleculeBuilder lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: /Start with Oxygen/i }));
    fireEvent.click(screen.getByRole("button", { name: /Add Hydrogen/i }));
    fireEvent.click(screen.getByRole("button", { name: /Add Hydrogen/i }));
    act(() => { useMoleculeStore.getState().connect(0, 1); useMoleculeStore.getState().connect(0, 2); });
    await waitFor(() => expect(container.querySelector(".valence-meter")?.getAttribute("aria-valuenow")).toBe("100"));
    expect(container.querySelectorAll(".formula-token").length).toBeGreaterThanOrEqual(2);
    expect(container.querySelector(".celebration-banner")?.textContent).toContain("Water");
    expect(container.querySelector(".everyday-card")?.textContent).toContain("Where you see it");
    expect(container.querySelector(".explanation-block")?.textContent).toContain("Why this answer?");
  });

  it("clear asks for confirmation and restores via undo", async () => {
    render(<MoleculeBuilder lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: /Start with Oxygen/i }));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByRole("dialog", { name: "Clear this molecule?" })).toBeTruthy();
    const confirms = screen.getAllByRole("button", { name: "Clear" });
    fireEvent.click(confirms[confirms.length - 1]);
    await waitFor(() => expect(useMoleculeStore.getState().graph.atoms).toHaveLength(0));
    act(() => { useMoleculeStore.getState().undo(); });
    expect(useMoleculeStore.getState().graph.atoms).toHaveLength(1);
  });
});
