// Stage 44 — honest simplified reaction-rate and yield models (teaching models, not kinetics solvers).
export interface RateFactorInput {
  temperatureK: number;
  /** Relative concentration multiplier (0.25–2). */
  concentration?: number;
  catalyst?: boolean;
  /** Relative surface area multiplier (1–2). */
  surfaceArea?: number;
}
export interface RateFactorResult {
  factor: number;
  temperatureFactor: number;
  concentrationFactor: number;
  catalystFactor: number;
  surfaceFactor: number;
}
function clamp(value: number, min: number, max: number): number { return Math.max(min, Math.min(max, value)); }

/**
 * Simple qualitative teaching model: every +20 K roughly doubles the rate near room temperature,
 * concentration and surface area scale gently, a catalyst adds a fixed boost. Labelled as a model.
 */
export function rateFactor(input: RateFactorInput): RateFactorResult {
  const temp = Number.isFinite(input.temperatureK) ? Math.max(1, input.temperatureK) : 298;
  const temperatureFactor = clamp(Math.pow(2, (temp - 298) / 20), 0.12, 8);
  const concentrationFactor = clamp(Number.isFinite(input.concentration ?? 1) ? (input.concentration ?? 1) : 1, 0.1, 2);
  const catalystFactor = input.catalyst ? 1.8 : 1;
  const surfaceFactor = clamp(Number.isFinite(input.surfaceArea ?? 1) ? (input.surfaceArea ?? 1) : 1, 0.5, 2);
  const factor = Math.round(temperatureFactor * concentrationFactor * catalystFactor * surfaceFactor * 100) / 100;
  return { factor, temperatureFactor, concentrationFactor, catalystFactor, surfaceFactor };
}

/** Percent yield = actual / theoretical × 100; validates sensible inputs. */
export function percentYield(actual: number, theoretical: number): number {
  if (!Number.isFinite(actual) || actual < 0) throw new Error("Actual yield cannot be negative.");
  if (!Number.isFinite(theoretical) || theoretical <= 0) throw new Error("Theoretical yield must be greater than zero.");
  const value = (actual / theoretical) * 100;
  if (value > 100.0001) throw new Error("Actual yield cannot exceed theoretical yield in this simple model.");
  return Math.round(value * 100) / 100;
}
export function actualYieldFromPercent(theoretical: number, percent: number): number {
  if (!Number.isFinite(theoretical) || theoretical < 0) throw new Error("Theoretical yield cannot be negative.");
  if (!Number.isFinite(percent) || percent <= 0 || percent > 100) throw new Error("Yield must be between 0 and 100 percent.");
  return theoretical * (percent / 100);
}
