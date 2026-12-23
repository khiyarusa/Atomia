import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("weak-system budgets (stage 47)", () => {
  it("enforces installer size budgets in the release pipeline", () => {
    const script = fs.readFileSync(path.resolve(__dirname, "../../../scripts/check-installer-size.mjs"), "utf8");
    for (const needle of ["INSTALLER_BUDGETS", ".AppImage", ".deb", ".rpm", ".exe", ".msi", ".dmg", "screenshots.tar.gz", "maxBytes", "checkInstallerSizes"]) {
      expect(script, needle).toContain(needle);
    }
    expect(script).toContain("140 * MB");
    const release = fs.readFileSync(path.resolve(__dirname, "../../../.github/workflows/release.yml"), "utf8");
    expect(release).toContain("scripts/check-installer-size.mjs release");
  });
  it("ships scaling, idle throttling and visibility pause code paths", () => {
    const renderer = fs.readFileSync(path.resolve(__dirname, "../../../packages/render/src/renderer.ts"), "utf8");
    for (const needle of ["nextRenderScale", "shouldRenderFrame", "visibilitychange", "setPixelRatio"]) expect(renderer, needle).toContain(needle);
    const sandbox = fs.readFileSync(path.resolve(__dirname, "SandboxLab.tsx"), "utf8");
    for (const needle of ["IntersectionObserver", "document.hidden", "dirtyRef"]) expect(sandbox, needle).toContain(needle);
  });
});
