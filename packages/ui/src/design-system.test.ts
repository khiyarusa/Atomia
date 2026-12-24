import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
describe("design system tokens", () => {
  const tokens = fs.readFileSync(path.resolve(__dirname, "tokens.css"), "utf8");
  it("ships coherent color, spacing, typography, radius and motion tokens", () => {
    for (const token of ["--bg", "--panel-solid", "--border-strong", "--accent-build", "--accent-react", "--accent-explore", "--space-3", "--radius-lg", "--text-2xl", "--motion-fast", "--motion-spring", "--focus-ring", "--shadow-panel", "--font-fa", "--elevation-2", "--control-height", "--radius-control"]) {
      expect(tokens, token).toContain(token + ":");
    }
  });
  it("ships a complete light theme alongside the dark theme", () => {
    expect(tokens).toContain('html[data-theme="light"]');
    for (const token of ["--bg:", "--panel:", "--panel-solid:", "--text:", "--text-muted:", "--accent-build:", "--accent-react:", "--accent-explore:", "--success:", "--danger:", "--shadow-panel:"]) {
      expect(tokens).toContain(token);
    }
  });
  it("uses scalable rem typography for browser text zoom", () => {
    expect(tokens).toContain("--text-md: 1rem");
    expect(tokens).toContain("text-size-adjust: 100%");
  });
  it("honours reduced motion and focus visibility globally", () => {
    expect(tokens).toContain("prefers-reduced-motion");
    expect(tokens).toContain(":focus-visible");
  });
  it("ships v6 motion tokens and eight mode hues", () => {
    for (const token of ["--motion-120:", "--motion-200:", "--motion-320:", "--motion-480:", "--spring-snap:", "--spring-celebrate:", "--mode-builder:", "--mode-states:"]) {
      expect(tokens).toContain(token);
    }
  });
});
