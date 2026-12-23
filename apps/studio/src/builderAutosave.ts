// Stage 43 — builder autosave so closing the tab never loses work.
import type { MoleculeGraph } from "@atomia/chem";

const KEY = "atomia.builder.autosave.v1";
function read(key: string): string | null {
  if (typeof localStorage === "undefined") return null;
  try { return localStorage.getItem(key); } catch { return null; }
}
export function sanitizeAutosaveGraph(raw: unknown): MoleculeGraph | null {
  if (!raw || typeof raw !== "object") return null;
  const graph = raw as { atoms?: unknown; bonds?: unknown };
  if (!Array.isArray(graph.atoms) || !Array.isArray(graph.bonds)) return null;
  if (graph.atoms.length > 500 || graph.bonds.length > 1000) return null;
  const atoms: MoleculeGraph["atoms"] = [];
  for (const atom of graph.atoms) {
    if (!atom || typeof atom !== "object") return null;
    const candidate = atom as { element?: unknown; charge?: unknown };
    if (typeof candidate.element !== "string" || candidate.element.length === 0 || candidate.element.length > 3) return null;
    atoms.push(typeof candidate.charge === "number" && Number.isFinite(candidate.charge)
      ? { element: candidate.element, charge: Math.max(-3, Math.min(3, Math.round(candidate.charge))) }
      : { element: candidate.element });
  }
  const bonds: MoleculeGraph["bonds"] = [];
  for (const bond of graph.bonds) {
    if (!bond || typeof bond !== "object") return null;
    const candidate = bond as { a?: unknown; b?: unknown; order?: unknown; aromatic?: unknown };
    if (!Number.isInteger(candidate.a) || !Number.isInteger(candidate.b)) return null;
    const a = candidate.a as number; const b = candidate.b as number;
    if (a < 0 || b < 0 || a >= atoms.length || b >= atoms.length || a === b) return null;
    const order = candidate.order === 2 || candidate.order === 3 ? candidate.order : 1;
    bonds.push(candidate.aromatic === true ? { a, b, order, aromatic: true } : { a, b, order });
  }
  return { atoms, bonds };
}
export function saveBuilderAutosave(graph: MoleculeGraph): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.setItem(KEY, JSON.stringify({ graph, savedAt: Date.now() })); } catch { /* quota */ }
}
export function loadBuilderAutosave(): MoleculeGraph | null {
  const raw = read(KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { graph?: unknown };
    const graph = sanitizeAutosaveGraph(parsed.graph);
    return graph && graph.atoms.length > 0 ? graph : null;
  } catch { return null; }
}
export function clearBuilderAutosave(): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
