import { parseFormula, type ElementCounts } from "./formula";
import { molarMass } from "./mass";
export interface BalancedEquation { reactants: string[]; products: string[]; reactantCoefficients: number[]; productCoefficients: number[]; equation: string; }
function gcd(a: number, b: number): number { let x = Math.abs(a); let y = Math.abs(b); while (y) [x, y] = [y, x % y]; return x || 1; }
function lcm(a: number, b: number): number { return Math.abs(a * b) / gcd(a, b); }
interface Fraction { n: number; d: number; }
function frac(n: number, d = 1): Fraction { if (d < 0) return frac(-n, -d); const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; }
function add(a: Fraction, b: Fraction): Fraction { return frac(a.n * b.d + b.n * a.d, a.d * b.d); }
function sub(a: Fraction, b: Fraction): Fraction { return frac(a.n * b.d - b.n * a.d, a.d * b.d); }
function mul(a: Fraction, b: Fraction): Fraction { return frac(a.n * b.n, a.d * b.d); }
function div(a: Fraction, b: Fraction): Fraction { if (b.n === 0) return frac(0, 1); return frac(a.n * b.d, a.d * b.n); }
function isZero(a: Fraction): boolean { return a.n === 0; }
function rref(matrix: Fraction[][]): Fraction[][] {
  const rows = matrix.length; const cols = rows > 0 ? matrix[0].length : 0;
  const m = matrix.map((row) => row.slice());
  let lead = 0;
  for (let r = 0; r < rows && lead < cols; r++) {
    let pivot = r;
    while (pivot < rows && isZero(m[pivot][lead])) pivot++;
    if (pivot === rows) { lead++; r--; continue; }
    [m[r], m[pivot]] = [m[pivot], m[r]];
    const pivotValue = m[r][lead];
    m[r] = m[r].map((value) => div(value, pivotValue));
    for (let other = 0; other < rows; other++) {
      if (other === r) continue;
      const factor = m[other][lead];
      if (isZero(factor)) continue;
      m[other] = m[other].map((value, c) => sub(value, mul(factor, m[r][c])));
    }
    lead++;
  }
  return m;
}
function nullspaceVector(matrix: Fraction[][]): Fraction[] {
  const rows = matrix.length; const cols = rows > 0 ? matrix[0].length : 0;
  const reduced = rref(matrix);
  const pivotCols: number[] = []; const pivotRows: number[] = [];
  for (let r = 0; r < rows; r++) {
    const col = reduced[r].findIndex((value) => !isZero(value));
    if (col >= 0) { pivotCols.push(col); pivotRows.push(r); }
  }
  const freeCols: number[] = [];
  for (let c = 0; c < cols; c++) if (!pivotCols.includes(c)) freeCols.push(c);
  if (freeCols.length === 0) return [];
  const candidates: Fraction[][] = [];
  for (const free of freeCols) {
    const vector = Array.from({ length: cols }, () => frac(0)); vector[free] = frac(1); candidates.push(vector);
    for (const chosen of freeCols.filter((c) => c !== free)) {
      const second = Array.from({ length: cols }, () => frac(0)); second[free] = frac(1); second[chosen] = frac(1); candidates.push(second);
    }
  }
  for (const vector of candidates) {
    for (let i = 0; i < pivotCols.length; i++) {
      const row = pivotRows[i]; let sum = frac(0);
      for (let c = 0; c < cols; c++) { if (c === pivotCols[i]) continue; sum = add(sum, mul(reduced[row][c], vector[c])); }
      vector[pivotCols[i]] = frac(-sum.n, sum.d);
    }
    const nonZero = vector.filter((v) => !isZero(v));
    if (nonZero.length > 0 && nonZero.every((v) => v.n > 0)) return vector;
    if (nonZero.length > 0 && nonZero.every((v) => v.n < 0)) return vector.map((v) => frac(-v.n, v.d));
  }
  return [];
}
function speciesCounts(formula: string): ElementCounts { return parseFormula(formula); }
export function balanceEquation(reactants: string[], products: string[]): BalancedEquation {
  if (reactants.length === 0 || products.length === 0) throw new Error("A reaction needs reactants and products.");
  if (reactants.length === products.length && [...reactants].sort().join("|") === [...products].sort().join("|")) throw new Error("Reactants and products cannot be the same set.");
  const all = [...reactants, ...products];
  const elementSet = new Set<string>();
  const countMaps = all.map((formula) => { const counts = speciesCounts(formula); for (const element of Object.keys(counts)) elementSet.add(element); return counts; });
  const elements = [...elementSet];
  const matrix: Fraction[][] = elements.map((element) => countMaps.map((counts, index) => frac(index < reactants.length ? (counts[element] ?? 0) : -(counts[element] ?? 0))));
  const vector = nullspaceVector(matrix);
  if (vector.length === 0) throw new Error("This equation cannot be balanced with whole numbers.");
  let common = 1;
  for (const value of vector) common = lcm(common, value.d);
  let ints = vector.map((value) => Math.round((value.n * common) / value.d));
  const divisor = ints.reduce((acc, value) => gcd(acc, value), 0) || 1;
  ints = ints.map((value) => value / divisor);
  if (ints.find((value) => value !== 0)! < 0) ints = ints.map((value) => -value);
  if (ints.some((value) => value <= 0)) throw new Error("Could not find positive coefficients.");
  const reactantCoefficients = ints.slice(0, reactants.length);
  const productCoefficients = ints.slice(reactants.length);
  const formatSide = (formulas: string[], coefficients: number[]) => formulas.map((formula, i) => `${coefficients[i] === 1 ? "" : coefficients[i]}${formula}`).join(" + ");
  return { reactants, products, reactantCoefficients, productCoefficients, equation: `${formatSide(reactants, reactantCoefficients)} → ${formatSide(products, productCoefficients)}` };
}
export interface StoichiometryInput { reactantMoles: number[]; productIndex?: number; yieldPercent?: number; }
export interface StoichiometryResult { limitingReactantIndex: number; productMoles: number; productMassGrams: number; theoreticalMoles: number; }
export function stoichiometry(balanced: BalancedEquation, input: StoichiometryInput): StoichiometryResult {
  if (input.reactantMoles.length !== balanced.reactants.length) throw new Error("Mole amounts must match the number of reactants.");
  let limiting = 0; let limitingRatio = Number.POSITIVE_INFINITY;
  input.reactantMoles.forEach((moles, i) => {
    if (moles < 0) throw new Error("Moles cannot be negative.");
    const ratio = moles / balanced.reactantCoefficients[i];
    if (ratio < limitingRatio) { limitingRatio = ratio; limiting = i; }
  });
  const productIndex = input.productIndex ?? 0;
  if (productIndex < 0 || productIndex >= balanced.products.length) throw new Error("Unknown product index.");
  const theoreticalMoles = limitingRatio * balanced.productCoefficients[productIndex];
  const yieldPercent = input.yieldPercent ?? 100;
  if (yieldPercent <= 0 || yieldPercent > 100) throw new Error("Yield must be between 0 and 100 percent.");
  const productMoles = theoreticalMoles * (yieldPercent / 100);
  const productMassGrams = productMoles * molarMass(speciesCounts(balanced.products[productIndex]));
  return { limitingReactantIndex: limiting, productMoles, productMassGrams, theoreticalMoles };
}
