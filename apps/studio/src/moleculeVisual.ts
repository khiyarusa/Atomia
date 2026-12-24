import type { MoleculeGraph } from "@atomia/chem";
import { elementBySymbol } from "@atomia/data";
import { layoutMolecule, type MoleculeVisual, type Vec3 } from "@atomia/render";

const VALENCE_ELECTRONS: Record<string, number> = {
  H: 1, He: 2, B: 3, C: 4, N: 5, O: 6, F: 7, Ne: 8, Si: 4, P: 5, S: 6, Cl: 7, Ar: 8,
  Br: 7, Kr: 8, I: 7, Xe: 8, Se: 6, As: 5, Te: 6
};

/** Convert a chemistry graph to the shared 3D visual (element-true colors + lone pairs). */
export function graphToVisual(graph: MoleculeGraph, positions?: Vec3[], ghost = false): MoleculeVisual {
  const layout = positions ? null : layoutMolecule(graph);
  return {
    atoms: graph.atoms.map((atom, index) => {
      const info = elementBySymbol(atom.element);
      let bound = 0;
      for (const bond of graph.bonds) if (bond.a === index || bond.b === index) bound += bond.order;
      const electrons = (VALENCE_ELECTRONS[atom.element] ?? 0) - (atom.charge ?? 0);
      const lonePairs = ghost ? 0 : Math.floor(Math.max(0, electrons - bound) / 2);
      const position = (positions ?? layout!.positions)[index] ?? [0, 0, 0];
      return {
        element: atom.element, color: info?.color, position: position as [number, number, number],
        radius: atom.element === "H" ? 0.30 : undefined,
        label: atom.element, charge: ghost ? 0 : (atom.charge ?? 0), lonePairs,
        ghost
      };
    }),
    bonds: graph.bonds.map((bond) => ({ a: bond.a, b: bond.b, order: bond.order, aromatic: bond.aromatic }))
  };
}

import { compoundByFormula } from "@atomia/data";

export interface FormulaPreview { visual: MoleculeVisual; label: string; kind: "compound" | "element"; }

/** Resolve a formula/symbol (e.g. H2O, CH4, O, "H2O+CO2") to a shared 3D visual. */
export function formulaOrSymbolVisual(text: string, ghost = false): FormulaPreview | null {
  const raw = text.trim().replace(/\s+/g, "");
  if (!raw) return null;
  const candidates = [raw, ...raw.split(/[+→]/).filter(Boolean)];
  for (const candidate of candidates) {
    const compound = compoundByFormula(candidate);
    if (compound) return { visual: graphToVisual(compound.graph, undefined, ghost), label: compound.formula, kind: "compound" };
    const element = elementBySymbol(candidate);
    if (element) {
      return {
        visual: {
          atoms: [{
            element: element.symbol, color: element.color, position: [0, 0, 0], radius: 0.85, label: element.symbol,
            charge: 0, lonePairs: 0, ghost,
            atomicNumber: element.z, neutrons: Math.max(0, Math.round(element.mass) - element.z), electronShells: element.shells
          }],
          bonds: []
        },
        label: element.symbol, kind: "element"
      };
    }
  }
  return null;
}
