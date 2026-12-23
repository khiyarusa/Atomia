export type BondOrder = 1 | 2 | 3;

export interface Atom {
  element: string;
  charge?: number;
  isotope?: number;
}

export interface Bond {
  a: number;
  b: number;
  order: BondOrder;
  aromatic?: boolean;
}

export interface MoleculeGraph {
  atoms: Atom[];
  bonds: Bond[];
}

export interface GraphWarning {
  code: "valence-over" | "valence-under" | "unknown-element" | "invalid-bond";
  atomIndex?: number;
  element?: string;
  expected: number;
  actual: number;
  message: { en: string; fa: string };
}

export interface ValenceStatus {
  element: string;
  expected: number;
  actual: number;
  satisfied: boolean;
  over: boolean;
  message: { en: string; fa: string };
}
