// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import {
  bumpDailyStreak, clearProgressionPrefsForTests, computeXp, dailyMoleculeFor, dailySuggestionFor, evaluateAchievements,
  evaluateCrossModeQuests, evaluateSkins, levelFromXp, loadDailyStreak, loadLabSkin, localDayKey, saveLabSkin, type LabStats
} from "./progression";

const emptyStats: LabStats = { builder: 0, reactions: 0, periodic: 0, states: 0, sandbox: 0, stars: 0, quizAnswered: 0, quizCorrect: 0 };
beforeEach(() => { localStorage.clear(); clearProgressionPrefsForTests(); });

describe("v4 progression (stage 45)", () => {
  it("computes XP and levels with bounded progress", () => {
    expect(computeXp(emptyStats)).toBe(0);
    const rich = { ...emptyStats, builder: 4, reactions: 4, stars: 6, quizCorrect: 10, quizAnswered: 12 };
    expect(computeXp(rich)).toBeGreaterThan(200);
    expect(levelFromXp(0)).toMatchObject({ level: 1, progressPercent: 0, nextAt: 40 });
    expect(levelFromXp(160).level).toBe(3);
    expect(levelFromXp(160).progressPercent).toBe(0);
    const mid = levelFromXp(100);
    expect(mid.progressPercent).toBeGreaterThan(0);
    expect(mid.progressPercent).toBeLessThan(100);
    expect(levelFromXp(Number.NaN).level).toBe(1);
  });
  it("unlocks achievements from real curiosity stats", () => {
    expect(evaluateAchievements(emptyStats).every((item) => !item.unlocked)).toBe(true);
    const stats = { ...emptyStats, builder: 1, reactions: 3, periodic: 10, states: 2, sandbox: 1, stars: 5, quizAnswered: 10, quizCorrect: 10 };
    const achievements = evaluateAchievements(stats);
    expect(achievements).toHaveLength(9);
    expect(achievements.every((item) => item.unlocked)).toBe(true);
    expect(achievements.every((item) => item.title.fa.length > 2 && item.hint.fa.length > 4)).toBe(true);
  });
  it("unlocks cosmetic skins by level and persists only unlocked choices", () => {
    expect(evaluateSkins(1).filter((skin) => skin.unlocked).map((skin) => skin.id)).toEqual(["night"]);
    expect(evaluateSkins(4).filter((skin) => skin.unlocked).map((skin) => skin.id)).toEqual(["night", "sunrise", "ocean"]);
    expect(evaluateSkins(5).every((skin) => skin.unlocked)).toBe(true);
    expect(saveLabSkin("ocean", 2)).toBe("night");
    expect(loadLabSkin()).toBe("night");
    expect(saveLabSkin("ocean", 4)).toBe("ocean");
    expect(loadLabSkin()).toBe("ocean");
  });
  it("tracks daily streak across consecutive days and resets after gaps", () => {
    expect(bumpDailyStreak("2026-12-20").streak).toBe(1);
    expect(bumpDailyStreak("2026-12-20").streak).toBe(1);
    const second = bumpDailyStreak("2026-12-21");
    expect(second.streak).toBe(2);
    expect(second.best).toBe(2);
    const gap = bumpDailyStreak("2026-12-24");
    expect(gap.streak).toBe(1);
    expect(gap.best).toBe(2);
    expect(loadDailyStreak().lastDay).toBe("2026-12-24");
    expect(localDayKey(new Date(2026, 11, 23))).toBe("2026-12-23");
  });
  it("picks a deterministic daily suggestion with fa/en copy", () => {
    const first = dailySuggestionFor("2026-12-23");
    expect(first.id).toBe(dailySuggestionFor("2026-12-23").id);
    expect(first.title.en.length).toBeGreaterThan(5);
    expect(first.title.fa.length).toBeGreaterThan(3);
    expect(first.body.fa.length).toBeGreaterThan(5);
    const rooms = new Set(Array.from({ length: 20 }, (_, i) => dailySuggestionFor(`2026-12-${String(i + 1).padStart(2, "0")}`).room));
    expect(rooms.size).toBeGreaterThan(1);
  });
});

describe("v6 daily molecule and cross-mode quests", () => {
  it("picks a deterministic daily molecule from a pool and rotates over days", () => {
    const pool = [{ id: "water", formula: "H2O", name: { en: "Water", fa: "آب" } }, { id: "methane", formula: "CH4", name: { en: "Methane", fa: "متان" } }, { id: "co2", formula: "CO2", name: { en: "Carbon dioxide", fa: "کربن دی‌اکسید" } }];
    expect(dailyMoleculeFor("2026-12-24", pool)?.id).toBe(dailyMoleculeFor("2026-12-24", pool)?.id);
    const rooms = new Set(Array.from({ length: 20 }, (_, i) => dailyMoleculeFor(`2026-12-${String(i + 1).padStart(2, "0")}`, pool)?.id));
    expect(rooms.size).toBeGreaterThan(1);
    expect(dailyMoleculeFor("2026-12-24", [])).toBeNull();
  });
  it("tracks cross-mode quests from real stats only", () => {
    const empty = { builder: 0, reactions: 0, periodic: 0, states: 0, sandbox: 0, stars: 0, quizAnswered: 0, quizCorrect: 0 };
    expect(evaluateCrossModeQuests(empty).every((quest) => quest.percent === 0 && !quest.complete)).toBe(true);
    const partial = evaluateCrossModeQuests({ ...empty, builder: 1, periodic: 2 });
    expect(partial[0].percent).toBe(50);
    expect(partial[0].steps[0].done).toBe(true);
    const done = evaluateCrossModeQuests({ ...empty, builder: 3, reactions: 3, periodic: 10, quizAnswered: 5, quizCorrect: 5, states: 1, sandbox: 1, stars: 1 });
    expect(done.every((quest) => quest.complete)).toBe(true);
  });
});
