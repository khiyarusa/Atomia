import type { MoleculeGraph } from "@atomia/chem";
import type { LocalizedText } from "@atomia/data";
export interface SavedMolecule { id: string; graph: MoleculeGraph; formula: string; name: LocalizedText; savedAt: number; }
const STORAGE_KEY = "atomia.gallery.v1";
export function loadGallery(): SavedMolecule[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry) => entry && typeof entry.id === "string" && entry.graph);
  } catch { return []; }
}
export function persistGallery(items: SavedMolecule[]): boolean {
  if (typeof localStorage === "undefined") return false;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 100))); return true; } catch { return false; }
}
export function saveToGallery(graph: MoleculeGraph, formula: string, name: LocalizedText): { saved: boolean; items: SavedMolecule[] } {
  const items = loadGallery();
  const entry: SavedMolecule = { id: `mol-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, graph, formula, name, savedAt: Date.now() };
  const next = [entry, ...items].slice(0, 100);
  const saved = persistGallery(next);
  return { saved, items: saved ? next : items };
}
export function removeFromGallery(id: string): SavedMolecule[] { const next = loadGallery().filter((item) => item.id !== id); persistGallery(next); return next; }
export function renameInGallery(id: string, name: LocalizedText): SavedMolecule[] {
  const next = loadGallery().map((item) => item.id === id ? { ...item, name } : item);
  persistGallery(next);
  return next;
}
export function clearGallery(): void { if (typeof localStorage === "undefined") return; try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ } }
