// Stage 74 — list of hero scenes that must declare a manifest (plan §3.1, §6).
import { SCENE_MANIFESTS } from "./sceneManifests";

export const HERO_SCENE_IDS = ["home", "builder", "periodic-detail", "reactions", "states", "sandbox", "gallery", "quests", "quiz", "periodic"] as const;

export function missingHeroManifests(): string[] {
  return HERO_SCENE_IDS.filter((id) => !SCENE_MANIFESTS[id]);
}
