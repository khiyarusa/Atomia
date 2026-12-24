import { z } from "zod";
import { elements } from "./elements";
import { compounds } from "./compounds";
import { reactions } from "./reactions";
import { experiments } from "./experiments";
export const localizedTextSchema = z.object({ en: z.string().min(1), fa: z.string().min(1) });
export const elementSchema = z.object({
  z: z.number().int().min(1).max(118), symbol: z.string().min(1).max(3), name: localizedTextSchema, mass: z.number().positive(),
  category: z.string().min(1), color: z.string().regex(/^#[0-9a-fA-F]{6}$/), group: z.number().int().min(1).max(18).nullable(),
  period: z.number().int().min(1).max(7), block: z.enum(["s", "p", "d", "f"]), radius: z.number().nonnegative(),
  electronegativity: z.number().nullable(), ionization: z.number().nullable().optional(), melting: z.number().nullable(), boiling: z.number().nullable(), density: z.number().nullable(),
  shells: z.array(z.number().int().positive()), oxidationStates: z.array(z.number().int()), discovery: localizedTextSchema, funFact: localizedTextSchema,
  electronConfiguration: z.string().min(1), standardState: z.enum(["solid", "liquid", "gas", "unknown"]),
  propertyStatus: z.enum(["measured", "predicted"]), propertyNote: localizedTextSchema.nullable(),
  uses: z.array(localizedTextSchema).min(1), hazards: z.array(localizedTextSchema).min(1)
});
export const bondSchema = z.object({ a: z.number().int().nonnegative(), b: z.number().int().nonnegative(), order: z.union([z.literal(1), z.literal(2), z.literal(3)]), aromatic: z.boolean().optional() });
export const moleculeGraphSchema = z.object({ atoms: z.array(z.object({ element: z.string().min(1).max(3), charge: z.number().int().optional() })), bonds: z.array(bondSchema) });
export const compoundSchema = z.object({
  id: z.string().min(1), formula: z.string().min(1), name: localizedTextSchema, graph: moleculeGraphSchema, category: z.string().min(1),
  properties: z.record(z.string(), localizedTextSchema).default({}), uses: z.array(localizedTextSchema).default([]), hazards: z.array(localizedTextSchema).default([]), funFact: localizedTextSchema,
  curation: z.enum(["curated", "template"]).default("curated"), sourceNote: localizedTextSchema
});
export const reactionCategorySchema = z.enum(["synthesis", "decomposition", "combustion", "acid-base", "precipitation", "redox", "displacement", "gas-evolution"]);
export const energyDirectionSchema = z.enum(["exothermic", "endothermic", "neutral"]);
export const reactionSchema = z.object({
  id: z.string().min(1), name: localizedTextSchema, reactants: z.array(z.string().min(1)).min(1), products: z.array(z.string().min(1)).min(1), equation: z.string().min(1),
  conditions: localizedTextSchema, observations: z.array(localizedTextSchema).min(1), explanation: localizedTextSchema, safety: localizedTextSchema,
  hazardLevel: z.enum(["none", "low", "medium", "high"]).default("none"),
  effects: z.array(z.enum(["bubbles", "color", "precipitate", "flame", "heat", "smoke"])).default([]),
  category: reactionCategorySchema, energyDirection: energyDirectionSchema,
  curation: z.enum(["curated", "template"]).default("curated"), sourceNote: localizedTextSchema
});
export const experimentStepSchema = z.object({
  id: z.string().min(1), title: localizedTextSchema, instruction: localizedTextSchema, hint: localizedTextSchema,
  completion: z.enum(["build", "react", "explore", "quiz", "states", "sandbox"])
});
export const learningCheckSchema = z.object({
  question: localizedTextSchema, options: z.array(localizedTextSchema).min(2), correctIndex: z.number().int().nonnegative()
});
export const experimentSchema = z.object({
  id: z.string().min(1), title: localizedTextSchema, summary: localizedTextSchema, goal: localizedTextSchema,
  difficulty: z.enum(["beginner", "easy", "medium", "hard"]), stars: z.number().int().min(1).max(3), target: z.string().optional(),
  steps: z.array(experimentStepSchema).min(1), unlockAfter: z.string().nullable().default(null),
  curation: z.enum(["curated", "template"]).default("template"), chain: z.string().optional(), story: localizedTextSchema.optional(), reward: localizedTextSchema.optional(),
  learningCheck: learningCheckSchema.optional()
});
export type LocalizedText = z.infer<typeof localizedTextSchema>;
export type ElementData = z.infer<typeof elementSchema>;
export type MoleculeGraph = z.infer<typeof moleculeGraphSchema>;
export type CompoundData = z.infer<typeof compoundSchema>;
export type ReactionData = z.infer<typeof reactionSchema>;
export type ExperimentStep = z.infer<typeof experimentStepSchema>;
export type LearningCheck = z.infer<typeof learningCheckSchema>;
export type ExperimentData = z.infer<typeof experimentSchema>;
export const dataVersion = "4.0.0";
export { indicators, indicatorReadingAt, INDICATOR_NOTE } from "./indicators";
export type { IndicatorData, IndicatorReading } from "./indicators";
export { solubilityRules, solubilityExamples } from "./solubility";
export type { SolubilityRule, SolubilityExample } from "./solubility";
export { electrochemistryBasics, organicFunctionalGroups, periodicTrendNotes } from "./chemistryBasics";
export type { LearningCard, FunctionalGroup } from "./chemistryBasics";
export { HAZARD_STYLES, hazardStyle, FORBIDDEN_CONTENT_TERMS, findForbiddenContent } from "./safety";
export type { HazardLevel, HazardStyle } from "./safety";
export { elements, elementBySymbol, elementByZ, categoryLabels } from "./elements";
export { compounds, compoundByFormula, compoundsByFormula, recognizeCompound, compoundCategoryLabels } from "./compounds";
export type { RecognitionResult } from "./compounds";
export { reactions, findReaction, findReactions, reactantFormulas, reactionCategories } from "./reactions";
export type { ReactionDataLike } from "./reactions";
export { experiments, experimentById, experimentCategories, experimentChains } from "./experiments";
export { everydayBridges, everydayBridgeFor } from "./everyday";
export type { EverydayBridge } from "./everyday";
export function validateDatasets() {
  return {
    elements: z.array(elementSchema).parse(elements),
    compounds: z.array(compoundSchema).parse(compounds),
    reactions: z.array(reactionSchema).parse(reactions),
    experiments: z.array(experimentSchema).parse(experiments)
  };
}
