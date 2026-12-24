// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createGraph } from "@atomia/chem";
import { App } from "./App";
import { GalleryLab } from "./GalleryLab";
import { useMoleculeStore } from "./store";
import { loadFavorites, loadRecents, recordRecent, toggleFavorite } from "./labPrefs";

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

describe("v4 first-run, command palette and favorites", () => {
  it("first-run path can be skipped and resumed and persists", async () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "Your first 5 minutes" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Skip for now" }));
    expect(JSON.parse(localStorage.getItem("atomia.firstRun.v1") ?? "{}").status).toBe("skipped");
    fireEvent.click(screen.getByRole("button", { name: "Resume the tour" }));
    expect(JSON.parse(localStorage.getItem("atomia.firstRun.v1") ?? "{}").status).toBe("active");
  });

  it("command palette opens from the topbar, filters rooms, and closes with Escape", async () => {
    render(<App />);
    expect(screen.queryByRole("dialog", { name: "Search the lab" })).toBeNull();
    fireEvent.click(document.querySelector('[data-action="palette"]')!);
    const dialog = await screen.findByRole("dialog", { name: "Search the lab" });
    expect(dialog).toBeTruthy();
    const input = screen.getByRole("searchbox", { name: "Search rooms, elements and compounds" });
    fireEvent.change(input, { target: { value: "Periodic" } });
    expect(await within(dialog).findByRole("button", { name: /Periodic Table/ })).toBeTruthy();
    expect(within(dialog).queryByRole("button", { name: /Molecule Builder/ })).toBeNull();
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Search the lab" })).toBeNull());
  });

  it("Ctrl+K toggles the palette", async () => {
    render(<App />);
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(await screen.findByRole("dialog", { name: "Search the lab" })).toBeTruthy();
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Search the lab" })).toBeNull());
  });

  it("day/night lab theme toggles from settings and persists", async () => {
    const { container } = render(<App />);
    await waitFor(() => expect(document.documentElement.dataset.labTheme).toBe("night"));
    fireEvent.click(container.querySelector('[data-action="settings"]')!);
    fireEvent.click(container.querySelector('[data-action="labTheme"]')!);
    await waitFor(() => expect(document.documentElement.dataset.labTheme).toBe("day"));
    expect(localStorage.getItem("atomia.labTheme")).toBe("day");
  });

  it("gallery delete can be undone within the session", async () => {
    localStorage.setItem("atomia.gallery.v1", JSON.stringify([{ id: "m1", graph: { atoms: [{ element: "O" }], bonds: [] }, formula: "O", name: { en: "Test oxygen", fa: "اکسیژن آزمایشی" }, savedAt: 1 }]));
    render(<GalleryLab lang="en" onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const deleteButtons = screen.getAllByRole("button", { name: "Delete" });
    fireEvent.click(deleteButtons[deleteButtons.length - 1]);
    await waitFor(() => expect(JSON.parse(localStorage.getItem("atomia.gallery.v1") ?? "[]")).toHaveLength(0));
    fireEvent.click(screen.getByRole("button", { name: /Undo delete/ }));
    await waitFor(() => expect(JSON.parse(localStorage.getItem("atomia.gallery.v1") ?? "[]")).toHaveLength(1));
  });

  it("recents and favorites persist and stay deduplicated", () => {
    expect(loadRecents()).toEqual([]);
    recordRecent("periodic"); recordRecent("quiz"); recordRecent("periodic");
    expect(loadRecents()).toEqual(["periodic", "quiz"]);
    expect(toggleFavorite("builder")).toEqual(["builder"]);
    expect(toggleFavorite("builder")).toEqual([]);
    expect(toggleFavorite("gallery")).toEqual(["gallery"]);
    expect(loadFavorites()).toEqual(["gallery"]);
  });
});
