// Stage 42 — data-driven reaction visuals derived from curated reaction metadata + temperature.
export type ReactionEffectName = "bubbles" | "color" | "precipitate" | "flame" | "heat" | "smoke";

export interface ReactionVisuals {
  /** Relative animation speed (0.5 = slow, 2.2 = fast). */
  rate: number;
  /** Relative glow strength 0..1. */
  glow: number;
  /** Number of bubbles/particles to render for bubble effects (0 when not bubbly). */
  fizzCount: number;
  /** Seconds per bubble rise; smaller = faster fizz. */
  bubbleDuration: number;
  /** Whether a steam plume should rise above the flask. */
  steam: boolean;
  /** Whether a colour wave should wash over the glass. */
  colorWave: boolean;
  /** Shimmer intensity for hot reactions 0..1. */
  shimmer: number;
  /** Intensity bucket for plain-language UI (also used by tests). */
  pace: "slow" | "steady" | "fast";
}

export interface ReactionVisualInput {
  effects: ReactionEffectName[];
  energyDirection: "exothermic" | "endothermic" | "neutral";
  /** Temperature in kelvin (200–1000 in the lab slider). */
  temperature: number;
  category?: string;
}

function clamp(value: number, min: number, max: number): number { return Math.max(min, Math.min(max, value)); }

export function reactionVisuals(input: ReactionVisualInput): ReactionVisuals {
  const effects = new Set(input.effects);
  const warmth = clamp((input.temperature - 200) / 800, 0, 1);
  const energyBoost = input.energyDirection === "exothermic" ? 0.12 : input.energyDirection === "endothermic" ? 0.06 : 0;
  const catalystHint = input.category === "biological" ? -0.05 : input.category === "combustion" ? 0.1 : 0;
  const rate = Math.round(clamp(0.5 + warmth * 1.5 + energyBoost + catalystHint, 0.45, 2.3) * 100) / 100;
  const bubbly = effects.has("bubbles");
  const hot = effects.has("heat") || effects.has("flame");
  const glow = Math.round(clamp((hot ? 0.45 + warmth * 0.55 : 0.2 + warmth * 0.25) + (effects.has("flame") ? 0.12 : 0), 0, 1) * 100) / 100;
  const fizzBase = bubbly ? 9 : 0;
  const fizzCount = bubbly ? clamp(Math.round(fizzBase + rate * 4), 6, 22) : 0;
  const bubbleDuration = Math.round((1.9 / rate) * 100) / 100;
  const steam = (effects.has("heat") || effects.has("smoke")) && (warmth > 0.35 || effects.has("smoke"));
  const shimmer = hot ? Math.round(clamp(0.35 + warmth * 0.65, 0, 1) * 100) / 100 : 0;
  const pace = rate < 0.85 ? "slow" : rate > 1.45 ? "fast" : "steady";
  return { rate, glow, fizzCount, bubbleDuration, steam, colorWave: effects.has("color"), shimmer, pace };
}
