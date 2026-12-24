// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { compoundByFormula, compounds } from "@atomia/data";
import { QuizLab, captureCompound, deterministicQuizQuestion } from "./QuizLab";
import { makeFlashcard } from "./quizEngine";

/**
 * Regression for CI 51601519031: the deterministic quiz capture seeded a position in the
 * compound list, which pointed at a bond-less formula-only entry (aspirin: 21 atoms, 0 bonds).
 * A molecule with no bonds lays out as a loose cloud of spheres, which reads dark and flat
 * in the dark theme and fails the anti-paper luminance gates. The capture scene must always
 * resolve to a real bonded molecule.
 */
describe("deterministic quiz capture scene", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it("targets a curated compound that carries a bonded, multi-element graph", () => {
    const target = captureCompound();
    expect(target).not.toBeNull();
    const graph = target!.graph;
    // A single loose cloud of atoms is not a molecule scene: bonds must exist as geometry.
    expect(graph.bonds.length).toBeGreaterThanOrEqual(5);
    // Enough atoms and elements to read as a rich scene (scene census floor: 8 atoms, 3 elements).
    expect(graph.atoms.length).toBeGreaterThanOrEqual(8);
    expect(new Set(graph.atoms.map((atom) => atom.element)).size).toBeGreaterThanOrEqual(3);
  });

  it("builds a real compound flashcard for that compound, identically on every call", () => {
    for (const lang of ["en", "fa"] as const) {
      const first = deterministicQuizQuestion(lang);
      const second = deterministicQuizQuestion(lang);
      expect(first).toEqual(second);
      expect(first.kind).toBe("flashcard");
      expect(first.flashRef).toEqual({ kind: "compound", id: "caffeine" });
      expect(first.front).toBe(captureCompound()!.formula);
      // fa and en share the question identity but answer in their own language.
      expect(first.answer.length).toBeGreaterThan(0);
      expect(first.explanation[lang].length).toBeGreaterThan(0);
    }
    expect(deterministicQuizQuestion("en").id).toBe(deterministicQuizQuestion("fa").id);
  });

  it("renders a preview that resolves to a bonded molecule (the scene the gate measures)", () => {
    const question = deterministicQuizQuestion("en");
    const resolved = compoundByFormula(question.front);
    expect(resolved?.id).toBe("caffeine");
    expect(resolved!.graph.bonds.length).toBeGreaterThan(0);
  });

  it("uses the flashcard path, not a hand-built question", () => {
    const index = compounds.indexOf(captureCompound()!);
    const viaEngine = makeFlashcard("en", () => (index + 0.5) / compounds.length);
    expect(deterministicQuizQuestion("en").flashRef).toEqual(viaEngine.flashRef);
  });

  it("shows the 3D scene on mount under the deterministic flag", () => {
    (window as unknown as { __ATOMIA_DETERMINISTIC__: boolean }).__ATOMIA_DETERMINISTIC__ = true;
    try {
      const { container } = render(<QuizLab lang="en" />);
      const scene = container.querySelector(".quiz-3d .molecule-scene");
      expect(scene).toBeTruthy();
      expect(scene?.getAttribute("aria-label")).toContain("C8H10N4O2");
    } finally {
      delete (window as unknown as { __ATOMIA_DETERMINISTIC__?: boolean }).__ATOMIA_DETERMINISTIC__;
    }
  });
});
