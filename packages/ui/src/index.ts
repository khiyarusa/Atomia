export * from "./i18n";
export * from "./a11y";
export * from "./version";

export type ModeId = "home" | "builder" | "reactions" | "periodic" | "quests" | "quiz" | "gallery" | "sandbox" | "states" | "settings" | "design" | "about";
export type AccentColor = "build" | "react" | "explore" | "neutral";
export interface ModeMeta { id: ModeId; accent: AccentColor; }
export const modeMeta: Record<ModeId, ModeMeta> = {
  home: { id: "home", accent: "neutral" }, builder: { id: "builder", accent: "build" }, reactions: { id: "reactions", accent: "react" },
  periodic: { id: "periodic", accent: "explore" }, quests: { id: "quests", accent: "explore" }, quiz: { id: "quiz", accent: "explore" },
  gallery: { id: "gallery", accent: "build" }, sandbox: { id: "sandbox", accent: "react" }, states: { id: "states", accent: "react" },
  settings: { id: "settings", accent: "neutral" }, design: { id: "design", accent: "neutral" }, about: { id: "about", accent: "neutral" }
};
