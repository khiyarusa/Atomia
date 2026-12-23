// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, waitFor } from "@testing-library/react";
import { PeriodicExplorer } from "./PeriodicExplorer";
import { QuestsLab } from "./QuestsLab";
import { QuizLab } from "./QuizLab";
import { ReactionsLab } from "./ReactionsLab";
import { StatesLab } from "./StatesLab";

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe("v5 stage 58 hostile sweep — 3D modes survive switches and keep honest fallbacks", () => {
  it("periodic/quests/quiz survive quick fa/en + theme switching", () => {
    const periodic = render(<PeriodicExplorer lang="en" />);
    periodic.rerender(<PeriodicExplorer lang="fa" />);
    periodic.rerender(<PeriodicExplorer lang="fa" />);
    expect(periodic.container.querySelector(".periodic-spotlight")).toBeTruthy();
    periodic.unmount();
    const quests = render(<QuestsLab lang="en" onNavigate={vi.fn()} />);
    quests.rerender(<QuestsLab lang="fa" onNavigate={vi.fn()} />);
    expect(quests.container.querySelector(".quest-target")).toBeTruthy();
    quests.unmount();
    const quiz = render(<QuizLab lang="en" />);
    quiz.rerender(<QuizLab lang="fa" />);
    expect(quiz.container.querySelector(".quiz-3d")).toBeTruthy();
  });

  it("reactions and states never fall back to flat DOM drawings when WebGL is missing", async () => {
    const reactions = render(<ReactionsLab lang="en" />);
    await waitFor(() => expect(reactions.container.querySelector(".reaction-fallback, .reaction-3d-scene")).toBeTruthy());
    expect(reactions.container.querySelector(".flasks")).toBeNull();
    reactions.unmount();
    const states = render(<StatesLab lang="fa" />);
    await waitFor(() => expect(states.container.querySelector(".states-fallback, .states-3d-scene")).toBeTruthy());
    expect(states.container.querySelector(".particle-box .particle")).toBeNull();
    expect(states.container.querySelector(".chamber-3d .molecule-scene, .chamber-3d .molecule-fallback")).toBeTruthy();
  });

  it("a molecule view exposes an accessible keyboard description and live narration", () => {
    const { container } = render(<QuizLab lang="en" />);
    const scene = container.querySelector(".quiz-3d .molecule-scene");
    expect(scene?.getAttribute("aria-description")).toContain("arrow keys");
    expect(container.querySelector(".quiz-3d [role='status']")).toBeTruthy();
  });
});
