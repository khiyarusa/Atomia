// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Slider, Tabs, Toggle } from "./uiPrimitives";

afterEach(() => cleanup());

describe("v6 design system 3.0 tokens", () => {
  const tokens = fs.readFileSync(path.resolve(__dirname, "../../../packages/ui/src/tokens.css"), "utf8");
  const v6 = fs.readFileSync(path.resolve(__dirname, "styles-v6.css"), "utf8");
  it("defines the roomy spacing scale, 8 mode hues and semantic colors in both themes", () => {
    for (const token of ["--space-0: 4px", "--space-1: 8px", "--space-1-5: 12px", "--space-2: 16px", "--space-3: 24px", "--space-4: 32px", "--space-6: 48px", "--info:"]) {
      expect(tokens, token).toContain(token);
    }
    for (const mode of ["builder", "reactions", "periodic", "quests", "quiz", "gallery", "sandbox", "states"]) {
      expect(tokens, mode).toContain(`--mode-${mode}:`);
      expect(tokens, mode).toContain(`--mode-${mode}-soft:`);
    }
    expect(tokens).toContain('html[data-theme="light"]');
  });
  it("defines the 120/200/320/480 motion tokens, springs and reduced/weak variants", () => {
    for (const token of ["--motion-120: 120ms", "--motion-200: 200ms", "--motion-320: 320ms", "--motion-480: 480ms", "--spring-snap:", "--spring-celebrate:", "--ease-enter:", "--ease-exit:", "--stagger-step:"]) {
      expect(tokens, token).toContain(token);
    }
    expect(tokens).toContain('html[data-weak="1"]');
    expect(tokens).toContain("prefers-reduced-motion");
    expect(v6).toContain("stagger-in");
    expect(v6).toContain("prefers-reduced-motion");
    expect(v6).toContain("data-weak");
  });
  it("styles animated toggle, slider, tabs, skeleton and tooltip primitives", () => {
    for (const cls of [".toggle-track", ".toggle-thumb", ".slider-bubble", ".sliding-tab", ".skeleton", ".tooltip-bubble", ".room-skeleton"]) {
      expect(v6, cls).toContain(cls);
    }
  });
});

describe("v6 animated primitive components", () => {
  it("toggle exposes role=switch and changes aria-checked", () => {
    let value = false;
    const { rerender } = render(<Toggle checked={value} onChange={(next) => { value = next; }} label="Living atoms" hint="Gentle motion" />);
    const sw = screen.getByRole("switch", { name: /Living atoms/ });
    expect(sw.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(sw);
    expect(value).toBe(true);
    rerender(<Toggle checked={true} onChange={(next) => { value = next; }} label="Living atoms" hint="Gentle motion" />);
    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("true");
  });
  it("slider reports changes and updates its value bubble", () => {
    let last = 0;
    const { container } = render(<Slider label="Temperature" value={298} min={200} max={400} onChange={(v) => { last = v; }} format={(v) => `${v} K`} />);
    const range = screen.getByRole("slider", { name: "Temperature" });
    fireEvent.change(range, { target: { value: "350" } });
    expect(last).toBe(350);
    expect(container.querySelector(".slider-bubble")?.textContent).toBe("298 K");
  });
  it("tabs render role=tablist and call onChange", () => {
    let active = "one";
    render(<Tabs label="Modes" active={active} onChange={(id) => { active = id; }}
      tabs={[{ id: "one", label: "One" }, { id: "two", label: "Two" }]} />);
    const list = screen.getByRole("tablist", { name: "Modes" });
    expect(list).toBeTruthy();
    fireEvent.click(screen.getByRole("tab", { name: "Two" }));
    expect(active).toBe("two");
  });
});
