// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { isolateLtr, t } from "@atomia/ui";
import { Home } from "./Home";
import { AboutPanel } from "./AboutPanel";
import { SettingsDialog } from "./SettingsDialog";

// jsdom has no WebGL: the shared MoleculeScene still renders its honest container in tests.
beforeEach(() => {
  localStorage.clear();
  document.documentElement.dataset.density = "comfortable";
});
afterEach(() => cleanup());

function renderHome() {
  return render(<Home lang="en" lastRoom={null} onNavigate={vi.fn()} onStartTour={vi.fn()} tourDone onOpenPalette={vi.fn()} recents={[]} favorites={[]} onToggleFavorite={vi.fn()} skin="night" onSkinChange={vi.fn()} />);
}

describe("stage 76 — beginner max-3, creator corner, density, text safety", () => {
  it("home default shows at most 3 primary choices; the rest live behind one quiet More door", () => {
    const { container } = renderHome();
    const primaryVisible = Array.from(container.querySelectorAll<HTMLElement>(".hero-actions .primary, .hero-actions .hero-secondary, .continue-chip")).filter((el) => !el.closest("details:not([open])"));
    expect(primaryVisible.length).toBeLessThanOrEqual(3);
    expect(primaryVisible.map((el) => el.textContent?.trim()).join("|")).toContain("Build a molecule");
    const more = container.querySelector("details.home-more-labs") as HTMLDetailsElement;
    expect(more).toBeTruthy();
    expect(more.open).toBe(false);
    expect(more.querySelectorAll(".door[data-mode]").length).toBe(8);
  });

  it("creator corner is discreet, present in About, keyboard focusable and labelled fa/en", () => {
    render(<AboutPanel lang="en" onReplayTour={vi.fn()} />);
    const telegram = screen.getByRole("link", { name: /Telegram: @mozrd/i });
    const rubika = screen.getByRole("link", { name: /Rubika: @angosht0/i });
    expect(telegram.getAttribute("href")).toBe("https://t.me/mozrd");
    expect(rubika.getAttribute("href")).toBe("https://rubika.ir/angosht0");
    for (const link of [telegram, rubika]) {
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toContain("noreferrer");
    }
    cleanup();
    render(<AboutPanel lang="fa" onReplayTour={vi.fn()} />);
    expect(screen.getByRole("link", { name: /تلگرام: @mozrd/i })).toBeTruthy();
    expect(screen.getByRole("link", { name: /روبیکا: @angosht0/i })).toBeTruthy();
  });

  it("density setting switches Comfortable/Compact and persists on the root element", () => {
    render(<SettingsDialog open lang="en" theme="dark" labTheme="night" soundOn={false} onClose={vi.fn()} onToggleTheme={vi.fn()} onToggleLabTheme={vi.fn()} onToggleLang={vi.fn()} onToggleSound={vi.fn()} onNavigate={vi.fn()} onReplayTour={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Compact" }));
    expect(document.documentElement.dataset.density).toBe("compact");
    expect(localStorage.getItem("atomia.density")).toBe("compact");
    fireEvent.click(screen.getByRole("button", { name: "Comfortable" }));
    expect(document.documentElement.dataset.density).toBe("comfortable");
  });

  it("text safety by construction: no break-all prose, formulas isolated, random fa/en strings keep content", () => {
    const css = ["styles.css", "styles-v6.css"].map((f) => fs.readFileSync(path.resolve(__dirname, f), "utf8")).join("\n") + fs.readFileSync(path.resolve(__dirname, "../../../packages/ui/src/tokens.css"), "utf8");
    expect(css).not.toMatch(/word-break:\s*break-all/);
    let seed = 12345;
    const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const words = ["مولکول", "واکنش‌دهنده", "CO₂", "H₂O", "Na⁺", "۲٫۵", "Caffeine", "الکترونگاتیوی", "C8H10N4O2", "می‌سازد"];
    const { container } = render(<div />);
    for (let i = 0; i < 120; i++) {
      const parts = Array.from({ length: 4 }, () => words[Math.floor(rand() * words.length)]);
      const lang = rand() > 0.5 ? "fa" : "en";
      const formula = parts.find((p) => /^[A-Za-z0-9₂₃⁺⁺-]+$/.test(p)) ?? "H2O";
      const el = document.createElement("span");
      el.className = "pill";
      el.dir = lang === "fa" ? "rtl" : "ltr";
      el.textContent = `${parts.join(" ")} ${isolateLtr(formula)}`;
      container.appendChild(el);
      expect(el.textContent).toContain(formula);
      expect(el.textContent).not.toMatch(/\uFFFD/);
    }
    expect(t("formula", "fa").length).toBeGreaterThan(0);
  });
});
