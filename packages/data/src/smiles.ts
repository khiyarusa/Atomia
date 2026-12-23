import { addAtom, addBond, bondOrderSum, createGraph, targetValence, type BondOrder, type MoleculeGraph } from "@atomia/chem";
interface RingOpen { atom: number; order: BondOrder; }
export function graphFromSmiles(smiles: string): MoleculeGraph {
  let graph = createGraph();
  let prev: number | null = null;
  let pending: BondOrder = 1;
  const stack: Array<number | null> = [];
  const rings = new Map<string, RingOpen>();
  const noImplicit = new Set<number>();
  let i = 0;
  const addAtomWithOptionalBond = (element: string, charge: number, bracketH: number, lockImplicit: boolean) => {
    const result = addAtom(graph, element, charge);
    graph = result.graph;
    const index = result.index;
    if (lockImplicit) noImplicit.add(index);
    if (prev !== null) { graph = addBond(graph, prev, index, pending); pending = 1; }
    for (let h = 0; h < bracketH; h++) {
      const hydrogen = addAtom(graph, "H"); graph = hydrogen.graph;
      graph = addBond(graph, index, hydrogen.index, 1);
    }
    prev = index;
  };
  while (i < smiles.length) {
    const ch = smiles[i];
    if (ch === "(") { stack.push(prev); i++; continue; }
    if (ch === ")") { prev = stack.pop() ?? null; i++; continue; }
    if (ch === "-" || ch === "=" || ch === "#") { pending = ch === "-" ? 1 : ch === "=" ? 2 : 3; i++; continue; }
    if (ch >= "0" && ch <= "9") {
      const existing = rings.get(ch);
      if (existing) {
        if (prev !== null && existing.atom !== prev) {
          graph = addBond(graph, existing.atom, prev, pending !== 1 ? pending : existing.order);
          pending = 1;
        }
        rings.delete(ch);
      } else if (prev !== null) { rings.set(ch, { atom: prev, order: pending }); pending = 1; }
      i++; continue;
    }
    if (ch === "[") {
      const end = smiles.indexOf("]", i + 1);
      if (end < 0) throw new Error("Unclosed bracket in SMILES.");
      const inner = smiles.slice(i + 1, end);
      const match = inner.match(/^([A-Z][a-z]?)(H(\d*))?([+-]\d*|\++|-+)?$/);
      if (!match) throw new Error(`Unsupported bracket atom: ${inner}`);
      const element = match[1];
      const hCount = match[2] ? (match[3] ? Number.parseInt(match[3], 10) : 1) : 0;
      let charge = 0;
      const chargeText = match[4] ?? "";
      if (chargeText) {
        if (chargeText[0] === "+") charge = chargeText.length > 1 ? Number.parseInt(chargeText.slice(1), 10) : chargeText.length;
        else charge = -(chargeText.length > 1 ? Number.parseInt(chargeText.slice(1), 10) : chargeText.length);
      }
      addAtomWithOptionalBond(element, charge, hCount, true);
      i = end + 1; continue;
    }
    if ((ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z")) {
      let element = ch.toUpperCase(); let next = i + 1;
      if (next < smiles.length && smiles[next] >= "a" && smiles[next] <= "z") { element += smiles[next]; next++; }
      addAtomWithOptionalBond(element, 0, 0, false);
      i = next; continue;
    }
    i++;
  }
  const originalCount = graph.atoms.length;
  for (let index = 0; index < originalCount; index++) {
    if (noImplicit.has(index)) continue;
    const atom = graph.atoms[index];
    if (atom.element === "H") continue;
    const missing = targetValence(atom.element, atom.charge ?? 0) - bondOrderSum(graph, index);
    for (let h = 0; h < missing; h++) {
      const hydrogen = addAtom(graph, "H"); graph = hydrogen.graph;
      graph = addBond(graph, index, hydrogen.index, 1);
    }
  }
  return graph;
}
