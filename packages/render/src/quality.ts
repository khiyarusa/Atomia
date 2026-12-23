export type QualityTier = "low" | "medium" | "high" | "ultra";

export interface QualityProfile {
  tier: QualityTier; pixelRatioCap: number; atomDetail: number; particleMax: number;
  shadows: boolean; bloom: boolean; antialias: boolean;
}

const PROFILES: Record<QualityTier, QualityProfile> = {
  low: { tier: "low", pixelRatioCap: 1, atomDetail: 12, particleMax: 120, shadows: false, bloom: false, antialias: false },
  medium: { tier: "medium", pixelRatioCap: 1.5, atomDetail: 18, particleMax: 300, shadows: true, bloom: false, antialias: true },
  high: { tier: "high", pixelRatioCap: 2, atomDetail: 28, particleMax: 700, shadows: true, bloom: true, antialias: true },
  ultra: { tier: "ultra", pixelRatioCap: 2.5, atomDetail: 40, particleMax: 1400, shadows: true, bloom: true, antialias: true }
};
const ORDER: QualityTier[] = ["low", "medium", "high", "ultra"];

export function qualityProfile(tier: QualityTier): QualityProfile { return PROFILES[tier]; }
export function tierFromFps(fps: number): QualityTier {
  if (fps >= 58) return "ultra";
  if (fps >= 48) return "high";
  if (fps >= 30) return "medium";
  return "low";
}
export function tierIndex(tier: QualityTier): number { return ORDER.indexOf(tier); }
export function clampTier(index: number): QualityTier { return ORDER[Math.max(0, Math.min(ORDER.length - 1, index))]; }

export interface AdaptiveQualityOptions {
  initial?: QualityTier; windowSize?: number; downgradeBelowFps?: number;
  upgradeAboveFps?: number; cooldownFrames?: number;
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
