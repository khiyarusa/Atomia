// Stage 74 — live scene census hook (plan §5.3). The running app reports what is
// actually mounted so CI can compare pixels against real counts, not claims.
import type { SceneCensus } from "./sceneManifests";

declare global {
  interface Window {
    __ATOMIA_CENSUS__?: Record<string, SceneCensus> & { active?: SceneCensus };
  }
}

export function reportCensus(census: SceneCensus): void {
  if (typeof window === "undefined") return;
  window.__ATOMIA_CENSUS__ = { ...(window.__ATOMIA_CENSUS__ ?? {}), [census.scene]: census, active: census };
  try {
    const root = document.querySelector<HTMLElement>(`[data-scene-census="${census.scene}"]`) ?? document.querySelector<HTMLElement>(".molecule-scene, .reaction-3d-scene, .states-3d-scene, .sandbox-stage");
    if (root) root.dataset.census = JSON.stringify(census);
  } catch { /* ignore */ }
}

export function currentCensus(): SceneCensus | null {
  if (typeof window === "undefined") return null;
  return window.__ATOMIA_CENSUS__?.active ?? null;
}
