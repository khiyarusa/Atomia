// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PeriodicExplorer } from "./PeriodicExplorer";
import { QuestsLab } from "./QuestsLab";
import { QuizLab } from "./QuizLab";
import { GalleryLab } from "./GalleryLab";
import { ReactionsLab } from "./ReactionsLab";
import { StatesLab } from "./StatesLab";

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe("v5 stage 55 — every mode uses a real 3D scene (or honest fallback), never a flat diagram", () => {
  it("periodic main screen shows a 3D element spotlight that follows hovered tiles", () => {
    const { container } = render(<PeriodicExplorer lang="en" />);
    expect(container.querySelector(".periodic-spotlight")).toBeTruthy();
    expect(container.querySelector(".periodic-spotlight-stage .molecule-scene, .periodic-spotlight-stage .molecule-fallback")).toBeTruthy();
    const hydrogen = screen.getByRole("button", { name: /Hydrogen/ });
    fireEvent.mouseEnter(hydrogen);
    expect(container.querySelector(".spotlight-name")?.textContent).toContain("Hydrogen");
  });

  it("missions show a 3D target ghost for the selected quest", () => {
    const { container } = render(<QuestsLab lang="en" onNavigate={vi.fn()} />);
    expect(container.querySelector(".quest-target")).toBeTruthy();
    expect(container.querySelector(".quest-target")?.textContent).toContain("3D mission target ghost");
    expect(container.querySelector(".quest-target")?.textContent).toContain("H2O");
  });

  it("quiz renders a 3D flashcard/quiz clue surface", () => {
    const { container } = render(<QuizLab lang="en" />);
    expect(container.querySelector(".quiz-3d")).toBeTruthy();
  });

  it("gallery featured turntable is a real WebGL MoleculeScene", () => {
    const { container } = render(<GalleryLab lang="en" onNavigate={vi.fn()} />);
    expect(container.querySelector(".gallery-featured")).toBeTruthy();
    expect(container.querySelector(".gallery-featured-stage .molecule-scene, .gallery-featured-stage .molecule-fallback")).toBeTruthy();
  });

  it("reactions and states scenes mount 3D canvases (or honest fallback if WebGL is missing)", async () => {
    const reactions = render(<ReactionsLab lang="en" />);
    await waitFor(() => expect(reactions.container.querySelector(".reaction-3d-scene, .reaction-fallback")).toBeTruthy());
    const states = render(<StatesLab lang="en" />);
    await waitFor(() => expect(states.container.querySelector(".states-3d-scene, .states-fallback")).toBeTruthy());
  });
});
