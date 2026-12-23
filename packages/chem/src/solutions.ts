/** Aqueous solution helpers: pH scale, strong acid/base approximations and titration basics (25 °C, Kw = 1e-14). */
export const KW_25C = 1e-14;
export const NEUTRAL_PH_25C = 7;

function requirePositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) throw new Error(`${name} must be greater than zero.`);
}

/** pH = −log10([H+]) for hydrogen ion concentration in mol/L. */
export function phFromHydrogen(hPlusMolarity: number): number {
  requirePositive(hPlusMolarity, "Hydrogen ion concentration");
  return -Math.log10(hPlusMolarity);
}
export function hydrogenFromPh(ph: number): number {
  if (!Number.isFinite(ph) || ph < 0 || ph > 14) throw new Error("pH must be between 0 and 14 at 25 °C.");
  return Math.pow(10, -ph);
}
/** Strong monoprotic acid approximation: [H+] = concentration (25 °C). */
export function strongAcidPh(molarity: number): number {
  requirePositive(molarity, "Molarity");
  if (molarity > 1) throw new Error("Strong acid approximation is meant for dilute solutions (≤ 1 mol/L).");
  return phFromHydrogen(molarity);
}
/** Strong monoprotic base approximation: [OH−] = concentration, [H+] = Kw / [OH−] (25 °C). */
export function strongBasePh(molarity: number): number {
  requirePositive(molarity, "Molarity");
  if (molarity > 1) throw new Error("Strong base approximation is meant for dilute solutions (≤ 1 mol/L).");
  const hPlus = KW_25C / molarity;
  return phFromHydrogen(hPlus);
}
export function phCategory(ph: number): "acidic" | "neutral" | "basic" {
  if (Math.abs(ph - NEUTRAL_PH_25C) < 0.05) return "neutral";
  return ph < NEUTRAL_PH_25C ? "acidic" : "basic";
}
/** Moles = molarity (mol/L) × volume (L). */
export function molesFromSolution(molarity: number, volumeL: number): number {
  if (!Number.isFinite(molarity) || molarity < 0) throw new Error("Molarity cannot be negative.");
  if (!Number.isFinite(volumeL) || volumeL <= 0) throw new Error("Volume must be greater than zero.");
  return molarity * volumeL;
}
/** c1·V1 = c2·V2 → V2 required to dilute to a target concentration. */
export function dilutionFinalVolume(initialMolarity: number, initialVolumeL: number, finalMolarity: number): number {
  requirePositive(initialMolarity, "Initial molarity");
  requirePositive(initialVolumeL, "Initial volume");
  requirePositive(finalMolarity, "Final molarity");
  if (finalMolarity > initialMolarity) throw new Error("A dilution cannot increase concentration.");
  return (initialMolarity * initialVolumeL) / finalMolarity;
}
export interface TitrationInput { analyteMolarity: number; analyteVolumeL: number; titrantMolarity: number; moleRatio?: number; }
/** Volume of titrant needed to reach equivalence: V_titrant = (c_analyte · V_analyte · ratio) / c_titrant. */
export function titrationTitrantVolume(input: TitrationInput): number {
  requirePositive(input.analyteMolarity, "Analyte molarity");
  requirePositive(input.analyteVolumeL, "Analyte volume");
  requirePositive(input.titrantMolarity, "Titrant molarity");
  const ratio = input.moleRatio ?? 1;
  requirePositive(ratio, "Mole ratio");
  return (input.analyteMolarity * input.analyteVolumeL * ratio) / input.titrantMolarity;
}
