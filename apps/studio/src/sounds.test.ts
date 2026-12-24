import { describe, expect, it } from "vitest";
import { loadSoundEnabled, playSound, saveSoundEnabled } from "./sounds";
describe("sound manager", () => {
  it("is safe without browser storage or audio and muted by default", () => {
    expect(loadSoundEnabled()).toBe(false);
    expect(() => saveSoundEnabled(false)).not.toThrow();
    expect(playSound("pop")).toBe(false);
    expect(playSound("fanfare")).toBe(false);
  });
});
