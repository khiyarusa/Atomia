// Stage 43 — free-build analysis for sandbox experiments (honest: formula/mass/rules only).
import { checkValence, hillFormula, molarMassOfGraph, parseFormula, type MoleculeGraph } from "@atomia/chem";
import { elementBySymbol, recognizeCompound } from "@atomia/data";
import type { SandboxSnapshot } from "@atomia/render";

export interface ExperimentAnalysis {
  atomCount: number;
  bondCount: number;
  formula: string;
  molarMass: number;
  totalMassGrams: number;
  valenceOk: boolean;
  issues: string[];
  recognition: { id: string; en: string; fa: string; match: "structure" | "formula" } | null;
  whyUnknown: "empty" | "no-bonds" | "not-listed" | null;
}

export function snapshotToGraph(snapshot: Pick<SandboxSnapshot, "particles" | "bonds">): MoleculeGraph {
  const indexById = new Map<number, number>();
  snapshot.particles.forEach((particle, index) => indexById.set(particle.id, index));
  const atoms = snapshot.particles.map((particle) => ({ element: particle.element }));
  const bonds: MoleculeGraph["bonds"] = [];
  const seen = new Set<string>();
  for (const bond of snapshot.bonds) {
    const a = indexById.get(bond.a); const b = indexById.get(bond.b);
    if (a === undefined || b === undefined || a === b) continue;
    const key = a < b ? `${a}:${b}` : `${b}:${a}`;
    if (seen.has(key)) continue;
    seen.add(key);
    bonds.push({ a, b, order: 1 });
  }
  return { atoms, bonds };
}

export function analyzeSandboxSnapshot(snapshot: Pick<SandboxSnapshot, "particles" | "bonds">): ExperimentAnalysis {
  const graph = snapshotToGraph(snapshot);
  const atomCount = graph.atoms.length;
  const bondCount = graph.bonds.length;
  if (atomCount === 0) {
    return { atomCount: 0, bondCount: 0, formula: "", molarMass: 0, totalMassGrams: 0, valenceOk: true, issues: [], recognition: null, whyUnknown: "empty" };
  }
  const counts: Record<string, number> = {};
  let totalMassGrams = 0;
  for (const particle of snapshot.particles) {
    counts[particle.element] = (counts[particle.element] ?? 0) + 1;
    totalMassGrams += elementBySymbol(particle.element)?.mass ?? 0;
  }
  const formula = hillFormula(counts);
  const molarMass = molarMassOfGraph(graph);
  const statuses = checkValence(graph);
  const issues = statuses.filter((status) => !status.satisfied).map((status) => status.message.en);
  const valenceOk = issues.length === 0;
  const recognition = bondCount > 0 ? recognizeCompound(graph) : null;
  let whyUnknown: ExperimentAnalysis["whyUnknown"] = null;
  if (!recognition) whyUnknown = bondCount === 0 ? "no-bonds" : "not-listed";
  return {
    atomCount, bondCount, formula, molarMass, totalMassGrams, valenceOk, issues,
    recognition: recognition ? { id: recognition.compound.id, en: recognition.compound.name.en, fa: recognition.compound.name.fa, match: recognition.match } : null,
    whyUnknown
  };
}

/** Toy pH estimate from the mix of free atoms (never a real measurement). */
export function toyPhEstimate(counts: Record<string, number>): { ph: number; kind: "acidic" | "neutral" | "basic" | "unknown" } {
  const h = counts.H ?? 0; const cl = counts.Cl ?? 0; const na = counts.Na ?? 0; const o = counts.O ?? 0;
  if (h > 0 && cl > 0 && na === 0) return { ph: 2, kind: "acidic" };
  if (na > 0 && o > 0) return { ph: 12, kind: "basic" };
  if (o > 0 && h > 0) return { ph: 7, kind: "neutral" };
  if (Object.keys(counts).length === 0) return { ph: 7, kind: "unknown" };
  return { ph: 7, kind: "neutral" };
}

export function formulaFromCounts(counts: Record<string, number>): string {
  try { return hillFormula(parseFormula(hillFormula(counts))); } catch { return ""; }
}
