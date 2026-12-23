export type Phase = "solid" | "liquid" | "gas" | "plasma" | "unknown";
export function phaseAtTemperature(meltingK: number | null, boilingK: number | null, tempK: number): Phase {
  if (tempK >= 10000) return "plasma";
  if (meltingK === null && boilingK === null) return "unknown";
  if (boilingK !== null && tempK >= boilingK) return "gas";
  if (meltingK !== null && tempK < meltingK) return "solid";
  if (meltingK === null) return "gas";
  return "liquid";
}
export const GAS_CONSTANT_L_ATM = 0.082057;
export function idealGasPressure(moles: number, tempK: number, volumeL: number): number {
  if (volumeL <= 0) throw new Error("Volume must be greater than zero.");
  if (moles < 0 || tempK < 0) throw new Error("Moles and temperature cannot be negative.");
  return (moles * GAS_CONSTANT_L_ATM * tempK) / volumeL;
}
export function idealGasVolume(moles: number, tempK: number, pressureAtm: number): number {
  if (pressureAtm <= 0) throw new Error("Pressure must be greater than zero.");
  if (moles < 0 || tempK < 0) throw new Error("Moles and temperature cannot be negative.");
  return (moles * GAS_CONSTANT_L_ATM * tempK) / pressureAtm;
}
export function idealGasTemperature(moles: number, pressureAtm: number, volumeL: number): number {
  if (moles <= 0) throw new Error("Moles must be greater than zero.");
  return (pressureAtm * volumeL) / (moles * GAS_CONSTANT_L_ATM);
}
export function idealGasMoles(pressureAtm: number, volumeL: number, tempK: number): number {
  if (tempK <= 0) throw new Error("Temperature must be greater than zero Kelvin.");
  return (pressureAtm * volumeL) / (GAS_CONSTANT_L_ATM * tempK);
}
