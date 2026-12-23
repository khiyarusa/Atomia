import type { BondOrder, MoleculeGraph, GraphWarning } from "./types";
import { isKnownElement, valenceStatus } from "./valence";

export function createGraph(): MoleculeGraph {
  return { atoms: [], bonds: [] };
}

export function addAtom(graph: MoleculeGraph, element: string, charge = 0): { graph: MoleculeGraph; index: number } {
  const atoms = [...graph.atoms, charge === 0 ? { element } : { element, charge }];
  return { graph: { atoms, bonds: graph.bonds.map((b) => ({ ...b })) }, index: atoms.length - 1 };
}

export function bondBetween(graph: MoleculeGraph, a: number, b: number) {
  return graph.bonds.find((bond) => (bond.a === a && bond.b === b) || (bond.a === b && bond.b === a));
}

export function addBond(graph: MoleculeGraph, a: number, b: number, order: BondOrder = 1): MoleculeGraph {
  if (a === b) throw new Error("An atom cannot bond with itself.");
  if (a < 0 || b < 0 || a >= graph.atoms.length || b >= graph.atoms.length) {
    throw new Error("Bond references a missing atom.");
  }
  if (bondBetween(graph, a, b)) throw new Error("These atoms are already bonded.");
  return {
    atoms: graph.atoms.map((atom) => ({ ...atom })),
    bonds: [...graph.bonds.map((bond) => ({ ...bond })), { a, b, order }]
  };
}

export function setBondOrder(graph: MoleculeGraph, a: number, b: number, order: BondOrder): MoleculeGraph {
  const existing = bondBetween(graph, a, b);
  if (!existing) throw new Error("No bond to change.");
  return {
    atoms: graph.atoms.map((atom) => ({ ...atom })),
    bonds: graph.bonds.map((bond) => (bond === existing ? { ...bond, order } : { ...bond }))
  };
}

export function removeBond(graph: MoleculeGraph, a: number, b: number): MoleculeGraph {
  return {
    atoms: graph.atoms.map((atom) => ({ ...atom })),
    bonds: graph.bonds.filter((bond) => !((bond.a === a && bond.b === b) || (bond.a === b && bond.b === a))).map((b2) => ({ ...b2 }))
  };
}

export function removeAtom(graph: MoleculeGraph, index: number): MoleculeGraph {
  if (index < 0 || index >= graph.atoms.length) return graph;
  const atoms = graph.atoms.filter((_, i) => i !== index).map((atom) => ({ ...atom }));
  const remap = (i: number) => (i > index ? i - 1 : i);
  const bonds = graph.bonds
    .filter((bond) => bond.a !== index && bond.b !== index)
    .map((bond) => ({ ...bond, a: remap(bond.a), b: remap(bond.b) }));
  return { atoms, bonds };
}

export function graphWarnings(graph: MoleculeGraph): GraphWarning[] {
  const warnings: GraphWarning[] = [];
  graph.atoms.forEach((atom, index) => {
    if (!isKnownElement(atom.element)) {
      warnings.push({
        code: "unknown-element", atomIndex: index, element: atom.element, expected: 0, actual: 0,
        message: { en: `Unknown element ${atom.element}.`, fa: `عنصر ${atom.element} شناخته نشد.` }
      });
      return;
    }
    const status = valenceStatus(graph, index);
    if (status.over) {
      warnings.push({
        code: "valence-over", atomIndex: index, element: atom.element,
        expected: status.expected, actual: status.actual, message: status.message
      });
    }
  });
  return warnings;
}

function fnv1a(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/**
 * Deterministic canonical hash for small molecule graphs.
 * Weisfeiler-Lehman colour refinement including bond orders and aromatic flags.
 */
export function canonicalHash(graph: MoleculeGraph): string {
  const n = graph.atoms.length;
  if (n === 0) return "empty";
  let colors = graph.atoms.map((atom) => `${atom.element}:${atom.charge ?? 0}`);
  const adjacency: Array<Array<{ to: number; order: number; aromatic: boolean }>> = Array.from({ length: n }, () => []);
  for (const bond of graph.bonds) {
    adjacency[bond.a].push({ to: bond.b, order: bond.order, aromatic: Boolean(bond.aromatic) });
    adjacency[bond.b].push({ to: bond.a, order: bond.order, aromatic: Boolean(bond.aromatic) });
  }
  for (let round = 0; round < n; round++) {
    const next = colors.map((color, i) => {
      const around = adjacency[i]
        .map((edge) => `${edge.order}${edge.aromatic ? "a" : ""}:${colors[edge.to]}`)
        .sort()
        .join("|");
      return fnv1a(`${color}(${around})`);
    });
    const stable = next.every((value, i) => value === colors[i]);
    colors = next;
    if (stable) break;
  }
  const edgeSignature = graph.bonds
    .map((bond) => {
      const colorA = colors[bond.a]; const colorB = colors[bond.b];
      const first = colorA <= colorB ? colorA : colorB;
      const second = colorA <= colorB ? colorB : colorA;
      return `${first}-${bond.order}${bond.aromatic ? "a" : ""}-${second}`;
    })
    .sort()
    .join(";");
  return fnv1a(`${colors.slice().sort().join(",")}#${edgeSignature}`);
}

export function graphComponents(graph: MoleculeGraph): number[][] {
  const n = graph.atoms.length;
  const seen = new Array<boolean>(n).fill(false);
  const adjacency: number[][] = Array.from({ length: n }, () => []);
  for (const bond of graph.bonds) {
    adjacency[bond.a].push(bond.b);
    adjacency[bond.b].push(bond.a);
  }
  const components: number[][] = [];
  for (let start = 0; start < n; start++) {
    if (seen[start]) continue;
    const component: number[] = [];
    const stack = [start];
    seen[start] = true;
    while (stack.length) {
      const current = stack.pop()!;
      component.push(current);
      for (const next of adjacency[current]) {
        if (!seen[next]) {
          seen[next] = true;
          stack.push(next);
        }
      }
    }
    components.push(component.sort((a, b) => a - b));
  }
  return components;
}
