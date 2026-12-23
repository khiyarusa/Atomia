import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
describe("design system tokens", () => {
  const tokens = fs.readFileSync(path.resolve(__dirname, "tokens.css"), "utf8");
  it("ships coherent color, spacing, typography, radius and motion tokens", () => {
    for (const token of ["--bg", "--panel-solid", "--border-strong", "--accent-build", "--accent-react", "--accent-explore", "--space-3", "--radius-lg", "--text-2xl", "--motion-fast", "--motion-spring", "--focus-ring", "--shadow-panel", "--font-fa"]) {
      expect(tokens, token).toContain(token + ":");
    }
  });
  it("honours reduced motion and focus visibility globally", () => {
    expect(tokens).toContain("prefers-reduced-motion");
    expect(tokens).toContain(":focus-visible");
  });
});
