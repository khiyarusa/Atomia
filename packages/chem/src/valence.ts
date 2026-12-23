import type { MoleculeGraph, ValenceStatus } from "./types";

const BASE_VALENCE: Record<string, number> = {
  H: 1, He: 0, Li: 1, Be: 2, B: 3, C: 4, N: 3, O: 2, F: 1, Ne: 0,
  Na: 1, Mg: 2, Al: 3, Si: 4, P: 3, S: 2, Cl: 1, Ar: 0,
  K: 1, Ca: 2, Sc: 3, Ti: 4, V: 5, Cr: 3, Mn: 2, Fe: 3, Co: 2, Ni: 2,
  Cu: 2, Zn: 2, Ga: 3, Ge: 4, As: 3, Se: 2, Br: 1, Kr: 0,
  Rb: 1, Sr: 2, Y: 3, Zr: 4, Nb: 5, Mo: 6, Tc: 4, Ru: 3, Rh: 3, Pd: 2,
  Ag: 1, Cd: 2, In: 3, Sn: 4, Sb: 3, Te: 2, I: 1, Xe: 0,
  Cs: 1, Ba: 2, La: 3, Ce: 3, Pr: 3, Nd: 3, Pm: 3, Sm: 3, Eu: 2,
  Gd: 3, Tb: 3, Dy: 3, Ho: 3, Er: 3, Tm: 3, Yb: 2, Lu: 3,
  Hf: 4, Ta: 5, W: 6, Re: 4, Os: 4, Ir: 3, Pt: 2, Au: 1, Hg: 2,
  Tl: 1, Pb: 2, Bi: 3, Po: 2, At: 1, Rn: 0,
  Fr: 1, Ra: 2, Ac: 3, Th: 4, Pa: 5, U: 6, Np: 5, Pu: 4, Am: 3, Cm: 3,
  Bk: 3, Cf: 3, Es: 3, Fm: 3, Md: 3, No: 2, Lr: 3,
  Rf: 4, Db: 5, Sg: 6, Bh: 7, Hs: 8, Mt: 0, Ds: 0, Rg: 0, Cn: 0,
  Nh: 1, Fl: 2, Mc: 3, Lv: 4, Ts: 1, Og: 0
};

const NONMETALS = new Set([
  "H", "He", "C", "N", "O", "F", "Ne", "P", "S", "Cl", "Ar", "Se", "Br",
  "Kr", "I", "Xe", "Rn", "B", "Si", "Ge", "As", "Sb", "Te", "At", "Ts"
]);

export function isKnownElement(symbol: string): boolean {
  return Object.prototype.hasOwnProperty.call(BASE_VALENCE, symbol);
}

export function baseValence(symbol: string): number {
  return BASE_VALENCE[symbol] ?? 0;
}

/**
 * Rule-based target bond-order sum for an element at a given formal charge.
 * Examples: O (0) -> 2, O (+1) -> 3, O (-1) -> 1, N (+1) -> 4, Na (+1) -> 0.
 */
export function targetValence(symbol: string, charge = 0): number {
  const base = baseValence(symbol);
  const target = NONMETALS.has(symbol) ? base + charge : base - charge;
  return Math.max(0, target);
}

export function neighbors(graph: MoleculeGraph, index: number): number[] {
  const result: number[] = [];
  for (const bond of graph.bonds) {
    if (bond.a === index) result.push(bond.b);
    else if (bond.b === index) result.push(bond.a);
  }
  return result;
}

export function bondOrderSum(graph: MoleculeGraph, index: number): number {
  return graph.bonds.reduce((sum, bond) => {
    if (bond.a === index || bond.b === index) return sum + bond.order;
    return sum;
  }, 0);
}

export function valenceStatus(graph: MoleculeGraph, index: number): ValenceStatus {
  const atom = graph.atoms[index];
  if (!atom) {
    return {
      element: "?", expected: 0, actual: 0, satisfied: true, over: false,
      message: { en: "No atom here.", fa: "اینجا اتمی نیست." }
    };
  }
  const expected = targetValence(atom.element, atom.charge ?? 0);
  const actual = bondOrderSum(graph, index);
  const satisfied = actual === expected;
  const over = actual > expected;
  const remaining = expected - actual;
  let en: string;
  let fa: string;
  if (satisfied) {
    en = `${atom.element} is happy with ${actual} bond${actual === 1 ? "" : "s"}.`;
    fa = `${atom.element} با ${actual} پیوند خوشحال است.`;
  } else if (over) {
    en = `${atom.element} has too many bonds — remove ${Math.abs(remaining)}.`;
    fa = `${atom.element} پیوند زیادی دارد — ${Math.abs(remaining)} پیوند کم کن.`;
  } else {
    en = `${atom.element} wants ${expected} bonds — add ${remaining} more.`;
    fa = `${atom.element} ${expected} پیوند می‌خواهد — ${remaining} پیوند دیگر اضافه کن.`;
  }
  return { element: atom.element, expected, actual, satisfied, over, message: { en, fa } };
}

export function checkValence(graph: MoleculeGraph): ValenceStatus[] {
  return graph.atoms.map((_, i) => valenceStatus(graph, i));
}

export function graphIsSatisfied(graph: MoleculeGraph): boolean {
  return graph.atoms.length > 0 && graph.atoms.every((atom, i) => {
    if (!isKnownElement(atom.element)) return false;
    return valenceStatus(graph, i).satisfied;
  });
}

/** Sum of formal charges on every atom in a graph (charge balance check). */
export function netFormalCharge(graph: MoleculeGraph): number {
  return graph.atoms.reduce((sum, atom) => sum + (atom.charge ?? 0), 0);
}

/** Charge is conserved when total reactant charge equals total product charge. */
export function chargesConserved(reactantCharges: number[], productCharges: number[]): boolean {
  const left = reactantCharges.reduce((sum, charge) => sum + charge, 0);
  const right = productCharges.reduce((sum, charge) => sum + charge, 0);
  return left === right;
}
