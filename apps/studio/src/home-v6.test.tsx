// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createGraph } from "@atomia/chem";
import { App } from "./App";
import { Home } from "./Home";
import { useMoleculeStore } from "./store";
import { fuzzyScore } from "./CommandPalette";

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

describe("v6 stage 62 home + simplified entry", () => {
  it("home shows one primary CTA, two secondary paths and all 8 mode cards", () => {
    const { container } = render(<Home lang="en" lastRoom={null} onNavigate={vi.fn()} onStartTour={vi.fn()} tourDone={false} />);
    expect(screen.getByRole("heading", { level: 1, name: /Chemistry you can touch/ })).toBeTruthy();
    const heroCta = container.querySelector(".hero-cta");
    expect(heroCta?.getAttribute("data-mode")).toBe("builder");
    expect(container.querySelectorAll(".hero-secondary").length).toBe(2);
    const cards = container.querySelectorAll(".mode-grid .door[data-mode]");
    expect(cards.length).toBe(8);
    for (const card of Array.from(cards)) expect((card as HTMLElement).querySelector(".mini-visual")).toBeTruthy();
    expect(container.querySelectorAll(".ambient-orbs span").length).toBe(5);
  });

  it("home primary and mode cards navigate; no competing favorites wall", () => {
    const nav = vi.fn();
    const { container } = render(<Home lang="en" lastRoom="quiz" onNavigate={nav} onStartTour={vi.fn()} tourDone={false} />);
    fireEvent.click(container.querySelector(".hero-cta")!);
    expect(nav).toHaveBeenCalledWith("builder");
    fireEvent.click(container.querySelector('.mode-grid .door[data-mode="states"]')!);
    expect(nav).toHaveBeenCalledWith("states");
    expect(container.querySelector(".home-favorites")).toBeNull();
    expect(container.querySelector('[data-action="continue"]')).toBeTruthy();
  });

  it("shows the daily molecule card and the first cross-mode quest ring", async () => {
    const { container } = render(<Home lang="en" lastRoom={null} onNavigate={vi.fn()} onStartTour={vi.fn()} tourDone={false} />);
    expect(screen.getByRole("heading", { name: /Today’s molecule/ })).toBeTruthy();
    await waitFor(() => expect(container.querySelector(".daily-row")?.textContent?.length ?? 0).toBeGreaterThan(4));
    expect(container.querySelector(".progress-ring")?.textContent).toContain("0%");
    expect(container.querySelector(".cross-steps")?.textContent).toContain("Explore 1 element");
    expect(container.querySelectorAll(".cross-steps li").length).toBe(4);
  });

  it("topbar is slim: brand, palette, help, theme, language, settings; no More menu", () => {
    const { container } = render(<App />);
    expect(container.querySelector("details.more-menu")).toBeNull();
    for (const action of ["palette", "help", "theme", "lang", "settings"]) {
      expect(container.querySelector(`[data-action="${action}"]`), action).toBeTruthy();
    }
    fireEvent.click(container.querySelector('[data-action="help"]')!);
    expect(screen.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeTruthy();
    expect(screen.getByText(/Esc — close dialogs/)).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Keyboard shortcuts" })).toBeNull();
  });

  it("settings changes quality, sound and language, and resets preferences without touching gallery", async () => {
    localStorage.setItem("atomia.gallery.v1", JSON.stringify([{ id: "keep", graph: { atoms: [{ element: "O" }], bonds: [] }, formula: "O", name: { en: "Keep me", fa: "نگه دار" }, savedAt: 1 }]));
    localStorage.setItem("atomia.quality", "high");
    const { container } = render(<App />);
    fireEvent.click(container.querySelector('[data-action="settings"]')!);
    const dialog = await screen.findByRole("dialog", { name: "Settings" });
    expect(dialog).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Lite" }));
    expect(localStorage.getItem("atomia.quality")).toBe("low");
    expect(document.documentElement.dataset.weak).toBe("1");
    const sound = container.querySelector('[data-action="sound"]') as HTMLButtonElement;
    fireEvent.click(sound);
    expect(localStorage.getItem("atomia.sound")).toBe("on");
    fireEvent.click(sound);
    expect(localStorage.getItem("atomia.sound")).toBe("off");
    fireEvent.click(screen.getByRole("button", { name: "Reset preferences" }));
    expect(screen.getByRole("dialog", { name: "Reset preferences to defaults?" })).toBeTruthy();
    const confirms = screen.getAllByRole("button", { name: "Reset preferences" });
    fireEvent.click(confirms[confirms.length - 1]);
    await waitFor(() => expect(localStorage.getItem("atomia.quality")).toBeNull());
    expect(JSON.parse(localStorage.getItem("atomia.gallery.v1") ?? "[]")).toHaveLength(1);
    expect(screen.getByText("Preferences reset. Your saved work is untouched.")).toBeTruthy();
  });

  it("battery saver forces the Lite profile and weak-tier flag without changing lessons", async () => {
    const { container } = render(<App />);
    fireEvent.click(container.querySelector('[data-action="settings"]')!);
    const battery = screen.getByRole("switch", { name: /Battery saver/ });
    fireEvent.click(battery);
    expect(localStorage.getItem("atomia.batterySaver")).toBe("on");
    await waitFor(() => expect(document.documentElement.dataset.weak).toBe("1"));
    expect(screen.getByRole("dialog", { name: "Settings" })).toBeTruthy();
    fireEvent.click(battery);
    expect(localStorage.getItem("atomia.batterySaver")).toBeNull();
  });

  it("command palette fuzzy search finds rooms, opens settings and filters elements", async () => {
    expect(fuzzyScore("Periodic Table", "prdc")).toBeGreaterThan(0);
    expect(fuzzyScore("Periodic Table", "zzz")).toBe(-1);
    const { container } = render(<App />);
    fireEvent.click(container.querySelector('[data-action="palette"]')!);
    const dialog = await screen.findByRole("dialog", { name: "Search the lab" });
    const input = screen.getByRole("searchbox", { name: "Search rooms, elements and compounds" });
    fireEvent.change(input, { target: { value: "prdc" } });
    expect(await within(dialog).findByRole("button", { name: /Periodic Table/ })).toBeTruthy();
    fireEvent.change(input, { target: { value: "open settings" } });
    fireEvent.click(await within(dialog).findByRole("button", { name: /Open settings/ }));
    expect(await screen.findByRole("dialog", { name: "Settings" })).toBeTruthy();
  });

  it("command palette searches curated reactions and deep-links them into the Reactions Lab", async () => {
    const { container } = render(<App />);
    fireEvent.click(container.querySelector('[data-action="palette"]')!);
    const dialog = await screen.findByRole("dialog", { name: "Search the lab" });
    const input = screen.getByRole("searchbox", { name: "Search rooms, elements and compounds" });
    fireEvent.change(input, { target: { value: "Haber process" } });
    const reactionButton = await within(dialog).findByRole("button", { name: /Haber process/ });
    fireEvent.click(reactionButton);
    expect(await screen.findByRole("heading", { name: "Reactions Lab" })).toBeTruthy();
    await waitFor(() => expect(container.querySelector(".equation")?.textContent).toContain("NH3"));
  });

  it("styles define the mode grid, mini visuals and weak/reduced-motion stops", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "styles-v6.css"), "utf8");
    for (const token of [".mode-grid", ".mini-builder", ".mini-reactions", ".mini-periodic", ".mini-quests", ".mini-quiz", ".mini-gallery", ".mini-sandbox", ".mini-states", ".settings-dialog", ".help-list"]) {
      expect(css, token).toContain(token);
    }
    expect(css).toContain('html[data-weak="1"]');
    expect(css).toContain("prefers-reduced-motion");
  });
});
