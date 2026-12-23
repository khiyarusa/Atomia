import type { MoleculeGraph } from "./types";

export type ElementCounts = Record<string, number>;

export function parseFormula(formula: string): ElementCounts {
  const input = formula.replace(/\s+/g, "");
  if (!input) throw new Error("Empty formula.");
  let pos = 0;

  const parseNumber = (): number => {
    let digits = "";
    while (pos < input.length && /[0-9]/.test(input[pos])) {
      digits += input[pos];
      pos++;
    }
    if (!digits) return 1;
    const value = Number.parseInt(digits, 10);
    if (value <= 0) throw new Error("Subscripts must be positive.");
    return value;
  };

  const parseGroup = (inside: boolean): ElementCounts => {
    const counts: ElementCounts = {};
    while (pos < input.length) {
      const ch = input[pos];
      if (ch === ")") {
        if (!inside) throw new Error("Unexpected closing parenthesis.");
        pos++;
        return counts;
      }
      if (ch === "(") {
        pos++;
        const inner = parseGroup(true);
        if (input[pos - 1] !== ")") throw new Error("Unclosed parenthesis in formula.");
        const mult = parseNumber();
        for (const [el, count] of Object.entries(inner)) {
          counts[el] = (counts[el] ?? 0) + count * mult;
        }
        continue;
      }
      if (!/[A-Z]/.test(ch)) throw new Error(`Unexpected character "${ch}" in formula.`);
      let symbol = ch;
      pos++;
      while (pos < input.length && /[a-z]/.test(input[pos])) {
        symbol += input[pos];
        pos++;
      }
      const mult = parseNumber();
      counts[symbol] = (counts[symbol] ?? 0) + mult;
    }
    return counts;
  };

  const result = parseGroup(false);
  if (pos < input.length) throw new Error("Could not read the whole formula.");
  if (Object.keys(result).length === 0) throw new Error("Formula has no atoms.");
  return result;
}

export function hillFormula(counts: ElementCounts): string {
  const elements = Object.keys(counts).filter((el) => (counts[el] ?? 0) > 0);
  if (elements.length === 0) return "";
  let ordered: string[];
  if (elements.includes("C")) {
    ordered = ["C"];
    if (elements.includes("H")) ordered.push("H");
    const rest = elements.filter((el) => el !== "C" && el !== "H").sort();
    ordered = [...ordered, ...rest];
  } else {
    ordered = elements.slice().sort();
  }
  return ordered.map((el) => {
    const count = counts[el];
    return count === 1 ? el : `${el}${count}`;
  }).join("");
}

export function formulaOfGraph(graph: MoleculeGraph): string {
  const counts: ElementCounts = {};
  for (const atom of graph.atoms) {
    counts[atom.element] = (counts[atom.element] ?? 0) + 1;
  }
  return hillFormula(counts);
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

export function empiricalFormula(counts: ElementCounts): string {
  const values = Object.values(counts).filter((v) => v > 0);
  if (values.length === 0) return "";
  const divisor = values.reduce((acc, value) => gcd(acc, value), values[0]);
  const reduced: ElementCounts = {};
  for (const [el, count] of Object.entries(counts)) {
    if (count > 0) reduced[el] = count / divisor;
  }
  return hillFormula(reduced);
}
