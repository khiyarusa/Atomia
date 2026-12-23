import { describe, expect, it } from "vitest";
import { compounds } from "./compounds";
import { reactions } from "./reactions";
import { experiments } from "./experiments";
import { elements } from "./elements";
import { indicators, indicatorReadingAt, INDICATOR_NOTE } from "./indicators";
import { solubilityRules, solubilityExamples } from "./solubility";
import { electrochemistryBasics, organicFunctionalGroups, periodicTrendNotes } from "./chemistryBasics";
import { HAZARD_STYLES, findForbiddenContent, hazardStyle } from "./safety";

describe("chemistry depth (stage 44)", () => {
  it("ships indicators with fa/en text and pH readings", () => {
    expect(indicators.length).toBeGreaterThanOrEqual(5);
    for (const indicator of indicators) {
      expect(indicator.name.en.length).toBeGreaterThan(2);
      expect(indicator.name.fa.length).toBeGreaterThan(1);
      expect(indicator.acidicHex).toMatch(/^#[0-9a-f]{6}$/i);
      expect(indicator.note.fa.length).toBeGreaterThan(8);
    }
    expect(INDICATOR_NOTE.en.length).toBeGreaterThan(10);
    const litmus = indicators.find((item) => item.id === "litmus")!;
    expect(indicatorReadingAt(litmus, 2).zone).toBe("acidic");
    expect(indicatorReadingAt(litmus, 7).zone).toBe("neutral");
    expect(indicatorReadingAt(litmus, 12).zone).toBe("basic");
    const phenol = indicators.find((item) => item.id === "phenolphthalein")!;
    expect(indicatorReadingAt(phenol, 3).zone).toBe("acidic");
    expect(indicatorReadingAt(phenol, 11).zone).toBe("basic");
  });
  it("ships solubility rules and worked examples with fa/en", () => {
    expect(solubilityRules.length).toBeGreaterThanOrEqual(6);
    expect(solubilityExamples.length).toBeGreaterThanOrEqual(6);
    const agCl = solubilityExamples.find((item) => item.formula === "AgCl");
    expect(agCl?.soluble).toBe(false);
    expect(agCl?.reason.fa.length).toBeGreaterThan(5);
    for (const rule of solubilityRules) {
      expect(rule.rule.en.length).toBeGreaterThan(10);
      expect(rule.rule.fa.length).toBeGreaterThan(10);
      for (const exception of rule.exceptions) expect(exception.fa.length).toBeGreaterThan(5);
    }
  });
  it("ships electrochemistry, organic basics and periodic trend notes", () => {
    expect(electrochemistryBasics.length).toBeGreaterThanOrEqual(4);
    expect(organicFunctionalGroups.length).toBeGreaterThanOrEqual(6);
    expect(periodicTrendNotes.map((note) => note.id)).toEqual(["radius", "electronegativity", "ionization", "melting"]);
    for (const card of [...electrochemistryBasics, ...periodicTrendNotes]) {
      expect(card.title.fa.length).toBeGreaterThan(4);
      expect(card.body.en.length).toBeGreaterThan(20);
    }
    for (const group of organicFunctionalGroups) {
      expect(group.pattern.length).toBeGreaterThan(1);
      expect(group.example.fa.length).toBeGreaterThan(3);
    }
  });
  it("lists ionization energies honestly only for the first 20 elements", () => {
    const hydrogen = elements.find((el) => el.symbol === "H")!;
    const sodium = elements.find((el) => el.symbol === "Na")!;
    const gold = elements.find((el) => el.symbol === "Au")!;
    expect(hydrogen.ionization).toBe(1312);
    expect(sodium.ionization).toBe(496);
    expect(gold.ionization).toBeNull();
    expect(elements.filter((el) => typeof el.ionization === "number").length).toBe(20);
  });
  it("enforces the safety layer and forbidden-content list", () => {
    expect(Object.keys(HAZARD_STYLES)).toEqual(["none", "low", "medium", "high"]);
    expect(hazardStyle("high").icon.length).toBeGreaterThan(0);
    expect(hazardStyle("unknown-level").label.en).toBe("Safe to observe");
    const corpus = [
      ...compounds.flatMap((c) => [c.name.en, c.name.fa, c.funFact.en, c.funFact.fa, ...c.uses.flatMap((u) => [u.en, u.fa]), ...c.hazards.flatMap((h) => [h.en, h.fa])]),
      ...reactions.flatMap((r) => [r.name.en, r.name.fa, r.explanation.en, r.explanation.fa, r.conditions.en, r.conditions.fa, r.safety.en, r.safety.fa, ...r.observations.flatMap((o) => [o.en, o.fa])]),
      ...experiments.flatMap((e) => [e.title.en, e.title.fa, e.summary.en, e.summary.fa, e.goal.en, e.goal.fa, e.story?.en ?? "", e.story?.fa ?? ""]),
      ...indicators.flatMap((i) => [i.note.en, i.note.fa])
    ].join("\n");
    expect(findForbiddenContent(corpus)).toEqual([]);
    expect(findForbiddenContent("A naive TNT synthesis guide")).toContain("tnt synthesis");
    expect(compounds.length).toBe(77);
    expect(reactions.length).toBe(74);
    expect(experiments.length).toBe(19);
  });
});
