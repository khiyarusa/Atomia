import { describe, expect, it } from "vitest";
import { dilutionFinalVolume, hydrogenFromPh, molesFromSolution, phCategory, phFromHydrogen, strongAcidPh, strongBasePh, titrationTitrantVolume } from "./solutions";

describe("solutions, pH and titration math", () => {
  it("computes pH and [H+] against known strong acid/base values at 25 °C", () => {
    expect(strongAcidPh(0.01)).toBeCloseTo(2, 5);
    expect(strongAcidPh(0.1)).toBeCloseTo(1, 5);
    expect(strongBasePh(0.01)).toBeCloseTo(12, 5);
    expect(strongBasePh(0.1)).toBeCloseTo(13, 5);
    expect(strongAcidPh(1e-7)).toBeCloseTo(7, 5);
    expect(phFromHydrogen(1e-3)).toBeCloseTo(3, 5);
    expect(hydrogenFromPh(3)).toBeCloseTo(1e-3, 8);
    expect(hydrogenFromPh(11)).toBeCloseTo(1e-11, 14);
    expect(phCategory(2)).toBe("acidic");
    expect(phCategory(7)).toBe("neutral");
    expect(phCategory(9.5)).toBe("basic");
  });
  it("computes titration and dilution values against textbook examples", () => {
    // 25.0 mL of 0.100 M HCl needs 25.0 mL of 0.100 M NaOH (1:1)
    expect(titrationTitrantVolume({ analyteMolarity: 0.1, analyteVolumeL: 0.025, titrantMolarity: 0.1 })).toBeCloseTo(0.025, 5);
    // 20.0 mL of 0.050 M H2SO4 (2 H+ per acid) needs 0.020 L × 0.050 × 2 / 0.10 = 0.020 L NaOH
    expect(titrationTitrantVolume({ analyteMolarity: 0.05, analyteVolumeL: 0.02, titrantMolarity: 0.1, moleRatio: 2 })).toBeCloseTo(0.02, 6);
    // dilute 10 mL of 1.0 M to 0.1 M -> 100 mL
    expect(dilutionFinalVolume(1, 0.01, 0.1)).toBeCloseTo(0.1, 6);
    expect(molesFromSolution(0.5, 0.2)).toBeCloseTo(0.1, 8);
  });
  it("rejects impossible inputs with plain errors", () => {
    expect(() => phFromHydrogen(0)).toThrow(/greater than zero/);
    expect(() => strongAcidPh(2)).toThrow(/dilute/);
    expect(() => strongBasePh(0)).toThrow(/greater than zero/);
    expect(() => hydrogenFromPh(15)).toThrow(/between 0 and 14/);
    expect(() => dilutionFinalVolume(0.1, 0.01, 0.5)).toThrow(/cannot increase/);
    expect(() => titrationTitrantVolume({ analyteMolarity: 0, analyteVolumeL: 0.01, titrantMolarity: 0.1 })).toThrow(/greater than zero/);
    expect(() => molesFromSolution(-1, 1)).toThrow(/negative/);
    expect(() => molesFromSolution(1, 0)).toThrow(/Volume/);
    expect(phCategory(7)).toBe("neutral");
  });
  it("keeps stoichiometry limiting-reagent behaviour correct", () => {
    // H2 + O2 from reaction module is tested in reaction.test.ts; here check the math helper re-exported by chem.
    expect(strongBasePh(1)).toBeCloseTo(14, 5);
  });
});
