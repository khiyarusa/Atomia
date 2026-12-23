import type { QualityTier } from "./quality";

/** Fixed test scenes used to bound per-tier rendering work in CI without a GPU. */
export interface FixedScene { name: string; atoms: number; bonds: number; bondOrderSegments: number; }
export const FIXED_SCENES: Record<string, FixedScene> = {
  water: { name: "water", atoms: 3, bonds: 2, bondOrderSegments: 2 },
  caffeine: { name: "caffeine", atoms: 24, bonds: 25, bondOrderSegments: 32 },
  stress200: { name: "stress-200-atoms", atoms: 200, bonds: 220, bondOrderSegments: 280 }
};
export interface TierBudget { maxDrawCalls: number; maxTriangles: number; frameBudgetMs: number; fpsTarget: number; }
export const TIER_BUDGETS: Record<QualityTier, TierBudget> = {
  low: { maxDrawCalls: 12, maxTriangles: 120_000, frameBudgetMs: 1000 / 30, fpsTarget: 30 },
  medium: { maxDrawCalls: 12, maxTriangles: 320_000, frameBudgetMs: 1000 / 60, fpsTarget: 60 },
  high: { maxDrawCalls: 14, maxTriangles: 720_000, frameBudgetMs: 1000 / 60, fpsTarget: 60 },
  ultra: { maxDrawCalls: 14, maxTriangles: 1_400_000, frameBudgetMs: 1000 / 60, fpsTarget: 60 }
};
export function estimateDrawCalls(tier: QualityTier, scene: FixedScene): number {
  let calls = 0;
  if (scene.atoms > 0) {
    calls += 1; // instanced atoms
    if (tier !== "low") calls += 1; // fresnel rim shell
    calls += 1; // batched symbol labels
    if (tier !== "low") calls += 1; // lone-pair dots
  }
  if (scene.bondOrderSegments > 0) calls += 2; // instanced bond cylinders + caps
  calls += 1; // electron shells / electrons share 2 calls
  calls += 1;
  if (tier !== "low") calls += 1; // contact shadow
  if (tier === "high" || tier === "ultra") calls += 1; // bloom pass
  return calls;
}
export function estimateTriangles(tier: QualityTier, scene: FixedScene, detail: number, cloudPerAtom: number): number {
  const sphereTris = 2 * detail * Math.max(8, Math.round(detail * 0.75));
  const cylTris = 4 * Math.max(8, Math.round(detail * 0.5));
  const capTris = sphereTris * 0.25;
  return Math.round(scene.atoms * sphereTris + scene.bondOrderSegments * (cylTris + 2 * capTris) + scene.atoms * cloudPerAtom * 2);
}
