import type { MoleculeGraph } from "@atomia/chem";
import { elementBySymbol, type LocalizedText } from "@atomia/data";
import { layoutMolecule } from "@atomia/render";
import type { SavedMolecule } from "./gallery";
export function exportGalleryJson(items: SavedMolecule[]): string { return JSON.stringify({ app: "Atomia", version: 1, items }, null, 2); }
export function parseGalleryJson(text: string): SavedMolecule[] {
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { throw new Error("File is not valid JSON."); }
  if (!parsed || typeof parsed !== "object") throw new Error("File is not an Atomia gallery.");
  const rawItems = Array.isArray(parsed) ? parsed : Array.isArray((parsed as { items?: unknown }).items) ? (parsed as { items: unknown[] }).items : null;
  if (!rawItems) throw new Error("No molecules found in this file.");
  const items: SavedMolecule[] = [];
  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") continue;
    const entry = raw as Partial<SavedMolecule>;
    if (typeof entry.id !== "string" || entry.id.length === 0) continue;
    if (!entry.graph || typeof entry.graph !== "object" || !Array.isArray(entry.graph.atoms) || !Array.isArray(entry.graph.bonds)) continue;
    if (entry.graph.atoms.length > 500 || entry.graph.bonds.length > 1000) continue;
    const atomsValid = entry.graph.atoms.every((atom) => atom && typeof atom === "object" && typeof atom.element === "string" && atom.element.length > 0 && atom.element.length <= 3);
    if (!atomsValid) continue;
    const bondsValid = entry.graph.bonds.every((bond) => bond && typeof bond === "object" && Number.isInteger(bond.a) && Number.isInteger(bond.b) &&
      bond.a >= 0 && bond.b >= 0 && bond.a < entry.graph!.atoms.length && bond.b < entry.graph!.atoms.length && bond.a !== bond.b &&
      (bond.order === 1 || bond.order === 2 || bond.order === 3));
    if (!bondsValid) continue;
    if (!entry.name || typeof entry.name.en !== "string" || typeof entry.name.fa !== "string") continue;
    const graph: MoleculeGraph = {
      atoms: entry.graph.atoms.map((atom) => typeof atom.charge === "number" && Number.isFinite(atom.charge)
        ? { element: atom.element, charge: Math.max(-3, Math.min(3, Math.round(atom.charge))) } : { element: atom.element }),
      bonds: entry.graph.bonds.map((bond) => bond.aromatic === true
        ? { a: bond.a, b: bond.b, order: bond.order as 1 | 2 | 3, aromatic: true }
        : { a: bond.a, b: bond.b, order: bond.order as 1 | 2 | 3 })
    };
    const collection = typeof (entry as { collection?: unknown }).collection === "string" && (entry as { collection?: string }).collection!.trim()
      ? (entry as { collection: string }).collection.trim().slice(0, 40) : undefined;
    items.push({ id: entry.id, graph, formula: typeof entry.formula === "string" ? entry.formula : "", name: entry.name as LocalizedText, savedAt: typeof entry.savedAt === "number" && Number.isFinite(entry.savedAt) ? entry.savedAt : Date.now(), ...(collection ? { collection } : {}) });
  }
  if (items.length === 0) throw new Error("No valid molecules found in this file.");
  return items;
}
export interface ShareCardData { name: LocalizedText; formula: string; graph: MoleculeGraph; lang: "en" | "fa"; }
export function drawShareCard(canvas: HTMLCanvasElement, data: ShareCardData): void {
  const size = 720; canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d"); if (!ctx) return;
  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, "#142044"); bg.addColorStop(0.55, "#0b1020"); bg.addColorStop(1, "#070b16");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "rgba(148, 163, 184, 0.35)"; ctx.lineWidth = 2; ctx.strokeRect(24, 24, size - 48, size - 48);
  const layout = layoutMolecule(data.graph);
  const centerX = size / 2; const centerY = 260;
  const maxExtent = Math.max(1, layout.boundingRadius);
  const scale = Math.min(170, 190 / maxExtent * 1.4) / Math.max(1, maxExtent / 2.4);
  const toPoint = (pos: [number, number, number]) => ({ x: centerX + pos[0] * scale, y: centerY - pos[1] * scale });
  ctx.lineWidth = 7; ctx.strokeStyle = "rgba(203, 213, 225, 0.75)";
  for (const bond of data.graph.bonds) {
    const pa = layout.positions[bond.a]; const pb = layout.positions[bond.b]; if (!pa || !pb) continue;
    const a = toPoint(pa); const b = toPoint(pb);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  data.graph.atoms.forEach((atom, index) => {
    const pos = layout.positions[index]; if (!pos) return;
    const p = toPoint(pos); const info = elementBySymbol(atom.element);
    const color = info?.color ?? "#94a3b8"; const r = ["H", "He"].includes(atom.element) ? 18 : 26;
    const gradient = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, 2, p.x, p.y, r);
    gradient.addColorStop(0, "#ffffff"); gradient.addColorStop(0.35, color); gradient.addColorStop(1, "#0b1020");
    ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0b1020"; ctx.font = `800 ${Math.max(11, r * 0.75)}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(atom.element, p.x, p.y + 1);
  });
  ctx.textAlign = "center";
  ctx.fillStyle = "#eef2ff"; ctx.font = "700 44px Inter, system-ui, sans-serif"; ctx.fillText(data.formula || "?", centerX, 500);
  ctx.fillStyle = "#a8b3cf"; ctx.font = data.lang === "fa" ? "26px Vazirmatn, Tahoma, sans-serif" : "600 28px Inter, system-ui, sans-serif"; ctx.fillText(data.name[data.lang], centerX, 548);
  ctx.fillStyle = "#38bdf8"; ctx.font = "600 20px Inter, system-ui, sans-serif"; ctx.fillText("Atomia · chemistry you can touch", centerX, 620);
  ctx.fillStyle = "#64748b"; ctx.font = "16px Inter, system-ui, sans-serif"; ctx.fillText("Amin · @mozrd", centerX, 652);
}
export function downloadGalleryJson(items: SavedMolecule[], filename = "atomia-gallery.json"): boolean {
  if (typeof document === "undefined" || typeof URL === "undefined") return false;
  try {
    const blob = new Blob([exportGalleryJson(items)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click();
    URL.revokeObjectURL(url); return true;
  } catch { return false; }
}
export function downloadShareCardPng(card: ShareCardData, filename: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof document === "undefined") { resolve(false); return; }
    try {
      const canvas = document.createElement("canvas");
      drawShareCard(canvas, card);
      canvas.toBlob((blob) => {
        if (!blob || typeof URL === "undefined") { resolve(false); return; }
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click();
        URL.revokeObjectURL(url); resolve(true);
      }, "image/png");
    } catch { resolve(false); }
  });
}
export function downloadSharePng(item: SavedMolecule, lang: "en" | "fa"): Promise<boolean> {
  return downloadShareCardPng({ name: item.name, formula: item.formula, graph: item.graph, lang }, `atomia-${item.formula || "molecule"}.png`);
}
