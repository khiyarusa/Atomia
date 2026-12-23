// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ReactionsLab } from "./ReactionsLab";
import { PeriodicExplorer } from "./PeriodicExplorer";
import { StatesLab } from "./StatesLab";

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe("chemistry depth UI (stage 44)", () => {
  it("reaction rate model, yield control and indicator reading work", async () => {
    const { container } = render(<ReactionsLab lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Mix!" }));
    await waitFor(() => expect(container.querySelector(".equation")?.textContent).toContain("2H2 + O2 → 2H2O"));
    expect(screen.getByRole("heading", { name: /Rate factors/ })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Chemistry corner/ })).toBeTruthy();
    const catalyst = screen.getByRole("button", { name: "Catalyst present" });
    fireEvent.click(catalyst);
    expect(catalyst.getAttribute("aria-pressed")).toBe("true");
    const yieldSlider = screen.getByRole("slider", { name: "Yield (%)" });
    fireEvent.change(yieldSlider, { target: { value: "50" } });
    expect(container.textContent).toContain("50%");
    const indicator = screen.getByLabelText("Indicator");
    fireEvent.change(indicator, { target: { value: "phenolphthalein" } });
    expect(container.querySelector(".indicator-swatch")).toBeTruthy();
  });
  it("periodic explorer exposes ionization heatmap and trend explanations", () => {
    const { container } = render(<PeriodicExplorer lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Ionization energy heatmap" }));
    expect(container.querySelectorAll(".tile-heat-value").length).toBeGreaterThan(100);
    expect(container.textContent).toContain("Periodic trends explained");
    expect(container.querySelector(".trend-chart")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Hydrogen/ }));
    expect(screen.getByText("First ionization energy (kJ/mol)")).toBeTruthy();
    expect(container.textContent).toContain("1,312");
  });
  it("states lab explains Boyle and Charles laws beside the gas law", () => {
    const { container } = render(<StatesLab lang="en" />);
    expect(container.textContent).toContain("Boyle's law");
    expect(container.textContent).toContain("Charles's law");
    expect(container.querySelector(".gas-chart")).toBeTruthy();
  });
});
