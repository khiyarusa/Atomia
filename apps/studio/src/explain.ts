import { checkValence, formulaOfGraph, netFormalCharge, type MoleculeGraph } from "@atomia/chem";
import type { RecognitionResult } from "@atomia/data";
import { formatNumber, t, type Lang } from "@atomia/ui";

/**
 * Stage 65 — rule-based explanation engine.
 * Plain fa/en sentences generated from real valence/formula/charge rules and the
 * curated recognition result. Never invents names or properties for unknown shapes.
 */
export function explainStructure(graph: MoleculeGraph, recognition: RecognitionResult | null, lang: Lang): string {
  if (graph.atoms.length === 0) return t("explainEmpty", lang);
  const statuses = checkValence(graph);
  const over = statuses.filter((status) => status.over).length;
  const under = statuses.filter((status) => !status.satisfied && !status.over).length;
  const parts: string[] = [];
  if (over > 0) parts.push(t("explainOver", lang).replace("{count}", formatNumber(over, lang)));
  else if (under > 0) parts.push(t("explainUnder", lang));
  if (recognition?.match === "structure") {
    parts.push(t("explainValidCurated", lang).replace("{name}", recognition.compound.name[lang]));
  } else if (recognition?.match === "formula") {
    const names = recognition.formulaMatches && recognition.formulaMatches.length > 0
      ? recognition.formulaMatches.map((compound) => compound.name[lang]).join(" · ")
      : recognition.compound.name[lang];
    parts.push(t("explainFormulaOnly", lang).replace("{formula}", recognition.compound.formula).replace("{names}", names));
  } else {
    parts.push(t("explainUnknown", lang).replace("{formula}", formulaOfGraph(graph)));
  }
  const charge = netFormalCharge(graph);
  if (charge !== 0) {
    parts.push(t("explainCharge", lang).replace("{charge}", `${charge > 0 ? "+" : ""}${formatNumber(charge, lang)}`));
  }
  return parts.join(" ");
}
