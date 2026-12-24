// Stage 73 — living lab motion model (plan §3.4).
// Temperature/pressure -> particle speed & spacing as pure, testable data so
// states/reaction scenes stay data-driven and monotonic properties can be tested.

export function stateSpeedFactor(temperature: number): number {
  if (!Number.isFinite(temperature)) return 1;
  return Math.max(0.35, Math.min(2.6, temperature / 298));
}

export function stateSpacingFactor(temperature: number, pressure: number): number {
  const t = Number.isFinite(temperature) ? Math.max(1, temperature) : 298;
  const p = Number.isFinite(pressure) ? Math.max(0.1, pressure) : 1;
  // Ideal-gas-like trend: hotter expands, more pressure squeezes (clamped for the chamber).
  return Math.max(0.55, Math.min(1.6, Math.sqrt(t / 298) / Math.pow(p, 0.35)));
}

export function stateParticleCount(phase: "solid" | "liquid" | "gas" | "plasma" | "unknown"): number {
  return phase === "solid" || phase === "liquid" ? 28 : 34;
}

export interface AmbientDustSpec { count: number; size: number; opacity: number; speed: number; }
export function ambientDustForTier(tier: "low" | "medium" | "high" | "ultra"): AmbientDustSpec {
  switch (tier) {
    case "low": return { count: 40, size: 0.1, opacity: 0.35, speed: 0.5 };
    case "medium": return { count: 90, size: 0.12, opacity: 0.42, speed: 0.65 };
    case "high": return { count: 150, size: 0.14, opacity: 0.5, speed: 0.8 };
    default: return { count: 220, size: 0.16, opacity: 0.55, speed: 0.95 };
  }
}
