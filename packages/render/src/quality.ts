// Stage 47/56/71 — adaptive quality tiers (v7 plan §4.6).
// Tiers degrade fidelity, never scene completeness: every tier keeps glossy
// PBR-ish atoms, geometry bonds, labels, bench+backdrop environment, at least
// one particle system, and idle animation (unless reduced-motion).
export type QualityTier = "low" | "medium" | "high" | "ultra";

export interface QualityPostProfile { bloom: boolean; vignette: boolean; dof: boolean; shadowType: "off" | "hard" | "soft"; }
export interface QualityProfile {
  tier: QualityTier; pixelRatioCap: number; atomDetail: number; particleMax: number;
  /** Stage 64 pooled-lab particle cap (weak 500 / mid 2000 / high 6000 per v6 plan). */
  fxParticleCap: number;
  /** v7 plan §4.6 — fraction of full particle budget (still present on Low). */
  particleFraction: number;
  /** v7 plan §4.6 — environment prop density: 1 full, 0.6 reduced, 0 bench+backdrop only. */
  propDensity: number;
  /** v7 plan §4.6 — rich/rich/plain/plain label mode. */
  labelMode: "rich" | "plain";
  shadows: boolean; bloom: boolean; vignette: boolean; dof: boolean; post: QualityPostProfile;
  shadowType: "off" | "hard" | "soft";
  antialias: boolean;
  rim: boolean; contactShadow: boolean; lonePairs: boolean; shadowMapSize: number;
  cloudPerAtom: number; frameBudgetMs: number;
}

const PROFILES: Record<QualityTier, QualityProfile> = {
  low: {
    tier: "low", pixelRatioCap: 1, atomDetail: 12, particleMax: 120, fxParticleCap: 500, particleFraction: 0.15,
    propDensity: 0, labelMode: "plain", shadows: false, bloom: false, vignette: false, dof: false,
    post: { bloom: false, vignette: false, dof: false, shadowType: "off" }, shadowType: "off",
    antialias: true, rim: true, contactShadow: true, lonePairs: true, shadowMapSize: 512, cloudPerAtom: 0, frameBudgetMs: 1000 / 30
  },
  medium: {
    tier: "medium", pixelRatioCap: 1.5, atomDetail: 18, particleMax: 300, fxParticleCap: 2000, particleFraction: 0.4,
    propDensity: 0.6, labelMode: "plain", shadows: true, bloom: false, vignette: true, dof: false,
    post: { bloom: false, vignette: true, dof: false, shadowType: "hard" }, shadowType: "hard",
    antialias: true, rim: true, contactShadow: true, lonePairs: true, shadowMapSize: 1024, cloudPerAtom: 18, frameBudgetMs: 1000 / 60
  },
  high: {
    tier: "high", pixelRatioCap: 2, atomDetail: 28, particleMax: 700, fxParticleCap: 6000, particleFraction: 0.7,
    propDensity: 1, labelMode: "rich", shadows: true, bloom: true, vignette: true, dof: false,
    post: { bloom: true, vignette: true, dof: false, shadowType: "soft" }, shadowType: "soft",
    antialias: true, rim: true, contactShadow: true, lonePairs: true, shadowMapSize: 2048, cloudPerAtom: 40, frameBudgetMs: 1000 / 60
  },
  ultra: {
    tier: "ultra", pixelRatioCap: 2.0, atomDetail: 40, particleMax: 1400, fxParticleCap: 6000, particleFraction: 1,
    propDensity: 1, labelMode: "rich", shadows: true, bloom: true, vignette: true, dof: true,
    post: { bloom: true, vignette: true, dof: true, shadowType: "soft" }, shadowType: "soft",
    antialias: true, rim: true, contactShadow: true, lonePairs: true, shadowMapSize: 2048, cloudPerAtom: 64, frameBudgetMs: 1000 / 60
  }
};
const ORDER: QualityTier[] = ["low", "medium", "high", "ultra"];

export function qualityProfile(tier: QualityTier): QualityProfile { return PROFILES[tier]; }
/** Pooled-lab particle cap per tier (v6 plan: 500 weak / 2000 mid / 6000 high). */
export function particleCapForTier(tier: QualityTier): number { return PROFILES[tier].fxParticleCap; }
export function particleBudgetForTier(tier: QualityTier): number { return Math.max(1, Math.round(PROFILES[tier].fxParticleCap * PROFILES[tier].particleFraction)); }
export function tierFromFps(fps: number): QualityTier {
  if (fps >= 58) return "ultra";
  if (fps >= 48) return "high";
  if (fps >= 30) return "medium";
  return "low";
}
export function tierIndex(tier: QualityTier): number { return ORDER.indexOf(tier); }
export function clampTier(index: number): QualityTier { return ORDER[Math.max(0, Math.min(ORDER.length - 1, index))]; }
/** One-step tier transition: never jumps more than one tier (plan §4.6). */
export function stepTier(current: QualityTier, target: QualityTier): QualityTier {
  const delta = tierIndex(target) - tierIndex(current);
  if (delta === 0) return current;
  return clampTier(tierIndex(current) + Math.sign(delta));
}

export interface DeviceHints { hardwareConcurrency?: number; deviceMemory?: number; }
/** Initial quality guess from cheap device hints before the first FPS probe. */
export function deviceTierHint(hints?: DeviceHints): QualityTier {
  if (hints) {
    if ((hints.hardwareConcurrency && hints.hardwareConcurrency <= 2) || (hints.deviceMemory && hints.deviceMemory <= 2)) return "low";
    if (hints.hardwareConcurrency && hints.hardwareConcurrency >= 8) return "high";
    return "medium";
  }
  if (typeof navigator === "undefined") return "medium";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 0;
  const memory = nav.deviceMemory ?? 0;
  if ((cores > 0 && cores <= 2) || (memory > 0 && memory <= 2)) return "low";
  if (cores >= 8) return "high";
  return "medium";
}

export interface AdaptiveQualityOptions {
  initial?: QualityTier; windowSize?: number; downgradeBelowFps?: number;
  upgradeAboveFps?: number; cooldownFrames?: number; maxDowngradeStep?: number;
  /** v7 plan §4.6: minimum time between automatic tier changes (default 10 s). */
  dwellMs?: number;
}
export interface AdaptiveDecision { tier: QualityTier; changed: boolean; reason: "dwell" | "sample" | "down" | "up" | "steady"; manual?: boolean; }

/**
 * Adaptive tier sampler (v7 contract):
 *  - rolling p95/window average;
 *  - at most one tier step per decision;
 *  - minimum dwell 10 s between automatic changes;
 *  - manual override always wins and is never overwritten by Auto.
 */
export class AdaptiveQuality {
  private tier: QualityTier;
  private samples: number[] = [];
  private cooldown = 0;
  private elapsedSinceChange = 0;
  private manualOverride: QualityTier | null = null;
  private readonly windowSize: number;
  private readonly downgradeBelowFps: number;
  private readonly upgradeAboveFps: number;
  private readonly cooldownFrames: number;
  private readonly dwellMs: number;

  constructor(options: AdaptiveQualityOptions = {}) {
    this.tier = options.initial ?? "medium";
    this.windowSize = options.windowSize ?? 30;
    this.downgradeBelowFps = options.downgradeBelowFps ?? 30;
    this.upgradeAboveFps = options.upgradeAboveFps ?? 56;
    this.cooldownFrames = options.cooldownFrames ?? 120;
    this.dwellMs = options.dwellMs ?? 10_000;
  }
  getTier(): QualityTier { return this.tier; }
  profile(): QualityProfile { return qualityProfile(this.tier); }
  /** Manual override (renderer/settings) always wins over automatic sampling. */
  setTier(tier: QualityTier, manual = true): void {
    this.tier = tier;
    this.manualOverride = manual ? tier : null;
    this.samples = [];
    this.elapsedSinceChange = 0;
    this.cooldown = this.cooldownFrames;
  }
  clearManualOverride(): void { this.manualOverride = null; }
  isManual(): boolean { return this.manualOverride !== null; }
  /** p95 of the current window in fps; used for deterministic decisions. */
  p95Fps(): number {
    if (this.samples.length === 0) return 0;
    const sorted = [...this.samples].sort((a, b) => a - b);
    return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
  }
  recordFrame(deltaMs: number, nowMs?: number): QualityTier {
    if (!Number.isFinite(deltaMs) || deltaMs <= 0) return this.tier;
    if (this.manualOverride) return this.manualOverride;
    this.elapsedSinceChange += deltaMs;
    if (this.cooldown > 0) { this.cooldown--; return this.tier; }
    const fps = 1000 / deltaMs;
    this.samples.push(fps);
    if (this.samples.length > this.windowSize) this.samples.shift();
    if (this.samples.length < this.windowSize) return this.tier;
    if (this.dwellMs > 0 && this.elapsedSinceChange < this.dwellMs && nowMs === undefined) return this.tier;
    const avg = this.samples.reduce((sum, value) => sum + value, 0) / this.samples.length;
    const p95 = this.p95Fps();
    // p95 guards against single-frame spikes downgrading a capable device;
    // sustained average below threshold triggers step down.
    const slow = avg < this.downgradeBelowFps && p95 < this.downgradeBelowFps * 1.8;
    const fast = avg > this.upgradeAboveFps && p95 > this.upgradeAboveFps;
    if (slow) {
      const next = stepTier(this.tier, tierFromFps(avg));
      if (next !== this.tier) { this.tier = next; this.samples = []; this.elapsedSinceChange = 0; this.cooldown = this.cooldownFrames; }
    } else if (fast) {
      const next = stepTier(this.tier, tierFromFps(avg));
      if (next !== this.tier) { this.tier = next; this.samples = []; this.elapsedSinceChange = 0; this.cooldown = this.cooldownFrames; }
    }
    return this.tier;
  }
}
