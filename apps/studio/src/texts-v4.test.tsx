// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { allStrings } from "@atomia/ui";
import { GuidedHint, clearHintsForTests, isHintDismissed } from "./GuidedHint";

beforeEach(() => { localStorage.clear(); clearHintsForTests(); });
afterEach(() => cleanup());

describe("v4 friendly texts and guided hints (stage 46)", () => {
  it("dismisses a hint and remembers it for next time", () => {
    const { unmount } = render(<GuidedHint id="builder" lang="en" messageKey="hintBuilder" />);
    expect(screen.getByText(/Tip: tap an atom/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(screen.queryByText(/Tip: tap an atom/)).toBeNull();
    expect(isHintDismissed("builder")).toBe(true);
    unmount();
    render(<GuidedHint id="builder" lang="en" messageKey="hintBuilder" />);
    expect(screen.queryByText(/Tip: tap an atom/)).toBeNull();
    render(<GuidedHint id="quiz" lang="en" messageKey="hintQuiz" />);
    expect(screen.getByText(/wrong answer is useful/)).toBeTruthy();
  });
  it("keeps fa/en strings warm, complete and free of dead placeholder words", () => {
    const entries = allStrings();
    expect(entries.length).toBeGreaterThan(530);
    for (const entry of entries) {
      for (const text of [entry.en, entry.fa]) {
        expect(text.toLowerCase(), entry.key).not.toContain("coming soon");
        expect(text.toLowerCase(), entry.key).not.toContain("lorem ipsum");
        expect(text, entry.key).not.toContain("TODO");
        expect(text.trim().length, entry.key).toBeGreaterThan(0);
      }
    }
    const byKey = new Map(entries.map((entry) => [entry.key, entry]));
    expect(byKey.get("gotItDismiss")?.fa).toBe("فهمیدم");
    expect(byKey.get("schematicLabel")?.en).toBe("Simple 2D model");
    expect(byKey.get("stoichiometry")?.en).toContain("how much forms");
    expect(byKey.get("molarMass")?.en).toContain("grams per mole");
    expect(byKey.get("errorBody")?.fa).toMatch(/[\u0600-\u06FF]/);
  });
});
