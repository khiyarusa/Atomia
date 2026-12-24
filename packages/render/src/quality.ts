export type QualityTier = "low" | "medium" | "high" | "ultra";

export interface QualityProfile {
  tier: QualityTier; pixelRatioCap: number; atomDetail: number; particleMax: number;
  /** Stage 64 pooled-lab particle cap (weak 500 / mid 2000 / high 6000 per v6 plan). */
  fxParticleCap: number;
  shadows: boolean; bloom: boolean; antialias: boolean;
  rim: boolean; contactShadow: boolean; lonePairs: boolean; shadowMapSize: number;
  cloudPerAtom: number; frameBudgetMs: number;
}

const PROFILES: Record<QualityTier, QualityProfile> = {
  low: { tier: "low", pixelRatioCap: 1, atomDetail: 12, particleMax: 120, fxParticleCap: 500, shadows: false, bloom: false, antialias: true, rim: true, contactShadow: true, lonePairs: true, shadowMapSize: 512, cloudPerAtom: 0, frameBudgetMs: 1000 / 30 },
  medium: { tier: "medium", pixelRatioCap: 1.5, atomDetail: 18, particleMax: 300, fxParticleCap: 2000, shadows: true, bloom: false, antialias: true, rim: true, contactShadow: true, lonePairs: true, shadowMapSize: 1024, cloudPerAtom: 18, frameBudgetMs: 1000 / 60 },
  high: { tier: "high", pixelRatioCap: 2, atomDetail: 28, particleMax: 700, fxParticleCap: 6000, shadows: true, bloom: true, antialias: true, rim: true, contactShadow: true, lonePairs: true, shadowMapSize: 2048, cloudPerAtom: 40, frameBudgetMs: 1000 / 60 },
  ultra: { tier: "ultra", pixelRatioCap: 2.0, atomDetail: 40, particleMax: 1400, fxParticleCap: 6000, shadows: true, bloom: true, antialias: true, rim: true, contactShadow: true, lonePairs: true, shadowMapSize: 2048, cloudPerAtom: 64, frameBudgetMs: 1000 / 60 }
};
const ORDER: QualityTier[] = ["low", "medium", "high", "ultra"];

export function qualityProfile(tier: QualityTier): QualityProfile { return PROFILES[tier]; }
/** Pooled-lab particle cap per tier (v6 plan: 500 weak / 2000 mid / 6000 high). */
export function particleCapForTier(tier: QualityTier): number { return PROFILES[tier].fxParticleCap; }
export function tierFromFps(fps: number): QualityTier {
  if (fps >= 58) return "ultra";
  if (fps >= 48) return "high";
  if (fps >= 30) return "medium";
  return "low";
}
export function tierIndex(tier: QualityTier): number { return ORDER.indexOf(tier); }
export function clampTier(index: number): QualityTier { return ORDER[Math.max(0, Math.min(ORDER.length - 1, index))]; }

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
}

export class AdaptiveQuality {
  private tier: QualityTier;
  private samples: number[] = [];
  private cooldown = 0;
  private readonly windowSize: number;
  private readonly downgradeBelowFps: number;
  private readonly upgradeAboveFps: number;
  private readonly cooldownFrames: number;

  constructor(options: AdaptiveQualityOptions = {}) {
    this.tier = options.initial ?? "medium";
    this.windowSize = options.windowSize ?? 30;
    this.downgradeBelowFps = options.downgradeBelowFps ?? 30;
    this.upgradeAboveFps = options.upgradeAboveFps ?? 56;
    this.cooldownFrames = options.cooldownFrames ?? 120;
  }
  getTier(): QualityTier { return this.tier; }
  profile(): QualityProfile { return qualityProfile(this.tier); }
  setTier(tier: QualityTier): void {
    this.tier = tier; this.samples = []; this.cooldown = this.cooldownFrames;
  }
  recordFrame(deltaMs: number): QualityTier {
    if (!Number.isFinite(deltaMs) || deltaMs <= 0) return this.tier;
    if (this.cooldown > 0) { this.cooldown--; return this.tier; }
    const fps = 1000 / deltaMs;
    this.samples.push(fps);
    if (this.samples.length > this.windowSize) this.samples.shift();
    if (this.samples.length < this.windowSize) return this.tier;
    const avg = this.samples.reduce((sum, value) => sum + value, 0) / this.samples.length;
    const current = tierIndex(this.tier);
    if (avg < this.downgradeBelowFps && current > 0) {
      this.tier = clampTier(Math.min(current - 1, tierIndex(tierFromFps(avg))));
      this.samples = []; this.cooldown = this.cooldownFrames;
    } else if (avg > this.upgradeAboveFps && current < ORDER.length - 1) {
      this.tier = clampTier(Math.max(current + 1, tierIndex(tierFromFps(avg))));
      this.samples = []; this.cooldown = this.cooldownFrames;
    }
    return this.tier;
  }
}
