import type { MoleculeGraph } from "@atomia/chem";
import type { LocalizedText } from "@atomia/data";
export interface SavedMolecule { id: string; graph: MoleculeGraph; formula: string; name: LocalizedText; savedAt: number; collection?: string; schemaVersion?: number; }
const STORAGE_KEY = "atomia.gallery.v1";
function sanitizeGraph(raw: unknown): MoleculeGraph | null {
  if (!raw || typeof raw !== "object") return null;
  const graph = raw as { atoms?: unknown; bonds?: unknown };
  if (!Array.isArray(graph.atoms) || !Array.isArray(graph.bonds)) return null;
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
    if (typeof candidate.a !== "number" || typeof candidate.b !== "number") return null;
    if (candidate.a < 0 || candidate.b < 0 || candidate.a >= atoms.length || candidate.b >= atoms.length || candidate.a === candidate.b) return null;
    const order = candidate.order === 2 || candidate.order === 3 ? candidate.order : 1;
    bonds.push(candidate.aromatic === true ? { a: candidate.a, b: candidate.b, order, aromatic: true } : { a: candidate.a, b: candidate.b, order });
  }
  return { atoms, bonds };
}
function sanitizeSavedMolecule(entry: unknown): SavedMolecule | null {
  if (!entry || typeof entry !== "object") return null;
  const raw = entry as { id?: unknown; formula?: unknown; name?: unknown; savedAt?: unknown; graph?: unknown; collection?: unknown };
  if (typeof raw.id !== "string" || raw.id.length === 0) return null;
  const graph = sanitizeGraph(raw.graph);
  if (!graph) return null;
  const name = raw.name && typeof raw.name === "object" ? raw.name as { en?: unknown; fa?: unknown } : {};
  const en = typeof name.en === "string" && name.en.trim().length > 0 ? name.en : "";
  const fa = typeof name.fa === "string" && name.fa.trim().length > 0 ? name.fa : "";
  if (!en && !fa) return null;
  const collection = typeof raw.collection === "string" && raw.collection.trim().length > 0 ? raw.collection.trim().slice(0, 40) : undefined;
  return {
    id: raw.id, graph, formula: typeof raw.formula === "string" ? raw.formula : "",
    name: { en: en || fa, fa: fa || en },
    savedAt: typeof raw.savedAt === "number" && Number.isFinite(raw.savedAt) ? raw.savedAt : Date.now(),
    ...(collection ? { collection } : {})
  };
}
export function loadGallery(): SavedMolecule[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(sanitizeSavedMolecule).filter((entry): entry is SavedMolecule => entry !== null);
  } catch { return []; }
}
export function persistGallery(items: SavedMolecule[]): boolean {
  if (typeof localStorage === "undefined") return false;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 500))); return true; } catch { return false; }
}
export function saveToGallery(graph: MoleculeGraph, formula: string, name: LocalizedText): { saved: boolean; items: SavedMolecule[] } {
  const items = loadGallery();
  const entry: SavedMolecule = { id: `mol-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, graph, formula, name, savedAt: Date.now() };
  const next = [entry, ...items].slice(0, 500);
  const saved = persistGallery(next);
  return { saved, items: saved ? next : items };
}
export function removeFromGallery(id: string): SavedMolecule[] { const next = loadGallery().filter((item) => item.id !== id); persistGallery(next); return next; }
export function renameInGallery(id: string, name: LocalizedText): SavedMolecule[] {
  const next = loadGallery().map((item) => item.id === id ? { ...item, name } : item);
  persistGallery(next);
  return next;
}
export function setMoleculeCollection(id: string, collection: string): SavedMolecule[] {
  const cleaned = collection.trim().slice(0, 40);
  const next = loadGallery().map((item) => {
    if (item.id !== id) return item;
    if (!cleaned) { const copy = { ...item }; delete copy.collection; return copy; }
    return { ...item, collection: cleaned };
  });
  persistGallery(next);
  return next;
}
export function clearGallery(): void { if (typeof localStorage === "undefined") return; try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ } }
export function duplicateInGallery(id: string): SavedMolecule[] {
  const items = loadGallery();
  const found = items.find((item) => item.id === id);
  if (!found) return items;
  const copy: SavedMolecule = {
    ...found,
    id: `mol-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    savedAt: Date.now(),
    name: { en: `${found.name.en} (copy)`, fa: `${found.name.fa} (کپی)` }
  };
  const next = [copy, ...items].slice(0, 500);
  persistGallery(next);
  return next;
}
