// Stage 45 — simple VSEPR-inspired geometry label for the central atom (teaching guide only).
import type { MoleculeGraph } from "./types";

export type GeometryKey = "linear" | "bent" | "trigonal-planar" | "trigonal-pyramidal" | "tetrahedral" | "octahedral";
export interface GeometryResult { key: GeometryKey; centerIndex: number; domains: number; }

const VALENCE_ELECTRONS: Record<string, number> = {
  H: 1, He: 2, B: 3, C: 4, N: 5, O: 6, F: 7, Ne: 8, Si: 4, P: 5, S: 6, Cl: 7,
  Ar: 8, Br: 7, Kr: 8, I: 7, Xe: 8, Se: 6, As: 5, Te: 6
};
function domainsAt(graph: MoleculeGraph, index: number): number {
  const atom = graph.atoms[index];
  const neighbors = graph.bonds.filter((bond) => bond.a === index || bond.b === index).length;
  const bondSum = graph.bonds.reduce((sum, bond) => sum + (bond.a === index || bond.b === index ? bond.order : 0), 0);
  const electrons = (VALENCE_ELECTRONS[atom.element] ?? (atom.element === "H" ? 1 : 4)) - (atom.charge ?? 0);
  const lonePairs = Math.floor(Math.max(0, electrons - bondSum) / 2);
  return neighbors + lonePairs;
}
function keyFor(domains: number, lonePairs: number): GeometryKey {
  if (domains <= 1) return "linear";
  if (domains === 2) return lonePairs > 0 ? "bent" : "linear";
  if (domains === 3) return lonePairs > 0 ? "bent" : "trigonal-planar";
  if (domains === 4) return lonePairs >= 2 ? "bent" : lonePairs === 1 ? "trigonal-pyramidal" : "tetrahedral";
  return "octahedral";
}
/** Returns the geometry around the most-connected atom, or null when there are no bonds. */
export function moleculeGeometry(graph: MoleculeGraph): GeometryResult | null {
  if (graph.bonds.length === 0 || graph.atoms.length === 0) return null;
  let best = -1; let bestNeighbors = 0;
  graph.atoms.forEach((_, index) => {
    const neighbors = graph.bonds.filter((bond) => bond.a === index || bond.b === index).length;
    if (neighbors > bestNeighbors) { bestNeighbors = neighbors; best = index; }
  });
  if (best < 0) return null;
  const domains = Math.max(2, domainsAt(graph, best));
  const lonePairs = Math.max(0, domains - bestNeighbors);
  return { key: keyFor(domains, lonePairs), centerIndex: best, domains };
}
