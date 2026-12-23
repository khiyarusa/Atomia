import { describe, expect, it } from "vitest";
import { GAS_CONSTANT_L_ATM, idealGasMoles, idealGasPressure, idealGasTemperature, idealGasVolume, phaseAtTemperature } from "./states";
describe("phase labels", () => {
  it("labels water phases and plasma", () => {
    expect(phaseAtTemperature(273.15, 373.15, 250)).toBe("solid");
    expect(phaseAtTemperature(273.15, 373.15, 298)).toBe("liquid");
    expect(phaseAtTemperature(273.15, 373.15, 400)).toBe("gas");
    expect(phaseAtTemperature(273.15, 373.15, 12000)).toBe("plasma");
    expect(phaseAtTemperature(273.15, 373.15, 273.15)).toBe("liquid");
    expect(phaseAtTemperature(273.15, 373.15, 373.15)).toBe("gas");
  });
  it("handles missing data honestly", () => {
    expect(phaseAtTemperature(null, null, 300)).toBe("unknown");
    expect(phaseAtTemperature(null, 300, 250)).toBe("gas");
    expect(phaseAtTemperature(300, null, 250)).toBe("solid");
    expect(phaseAtTemperature(300, null, 350)).toBe("liquid");
  });
});
describe("ideal gas law", () => {
  it("computes all four variables", () => {
    expect(GAS_CONSTANT_L_ATM).toBeCloseTo(0.082057, 5);
    expect(idealGasPressure(1, 273.15, 22.4)).toBeCloseTo(1.0, 2);
    expect(idealGasVolume(1, 273.15, 1)).toBeCloseTo(22.41, 1);
    expect(idealGasTemperature(1, 1, 22.414)).toBeCloseTo(273.1, 0);
    expect(idealGasMoles(1, 22.414, 273.15)).toBeCloseTo(1, 2);
  });
  it("validates inputs", () => {
    expect(() => idealGasPressure(1, 300, 0)).toThrow();
    expect(() => idealGasPressure(-1, 300, 1)).toThrow();
    expect(() => idealGasVolume(1, -1, 1)).toThrow();
    expect(() => idealGasVolume(1, 300, 0)).toThrow();
    expect(() => idealGasTemperature(0, 1, 1)).toThrow();
    expect(() => idealGasMoles(1, 1, 0)).toThrow();
  });
});
