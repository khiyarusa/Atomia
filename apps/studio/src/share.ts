import type { MoleculeGraph } from "@atomia/chem";
import { elementBySymbol, type LocalizedText } from "@atomia/data";
import { renderMoleculeDataUrls } from "@atomia/render/thumbnail";
import { graphToVisual } from "./moleculeVisual";
import type { SavedMolecule } from "./gallery";
export const GALLERY_SCHEMA_VERSION = 3;
export function exportGalleryJson(items: SavedMolecule[]): string {
  return JSON.stringify({ app: "Atomia", version: GALLERY_SCHEMA_VERSION, schemaVersion: GALLERY_SCHEMA_VERSION, items: items.map((item) => ({ ...item, schemaVersion: GALLERY_SCHEMA_VERSION })) }, null, 2);
}
export function parseGalleryJson(text: string): SavedMolecule[] {
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { throw new Error("File is not valid JSON."); }
  if (!parsed || typeof parsed !== "object") throw new Error("File is not an Atomia gallery.");
  const meta = Array.isArray(parsed) ? null : parsed as { version?: unknown; schemaVersion?: unknown; items?: unknown };
  const fileVersion = typeof meta?.schemaVersion === "number" ? meta.schemaVersion : typeof meta?.version === "number" ? meta.version : 1;
  if (fileVersion > GALLERY_SCHEMA_VERSION) throw new Error("This file was saved by a newer Atomia version.");
  const rawItems = Array.isArray(parsed) ? parsed : Array.isArray(meta?.items) ? (meta as { items: unknown[] }).items : null;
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
    items.push({ id: entry.id, graph, formula: typeof entry.formula === "string" ? entry.formula : "", name: entry.name as LocalizedText, savedAt: typeof entry.savedAt === "number" && Number.isFinite(entry.savedAt) ? entry.savedAt : Date.now(), schemaVersion: GALLERY_SCHEMA_VERSION, ...(collection ? { collection } : {}) });
  }
  if (items.length === 0) throw new Error("No valid molecules found in this file.");
  return items;
}
export interface ShareCardData { name: LocalizedText; formula: string; graph: MoleculeGraph; lang: "en" | "fa"; }
export function drawShareCard(canvas: HTMLCanvasElement, data: ShareCardData, rendered?: HTMLImageElement | null): void {
  const size = 720; canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d"); if (!ctx) return;
  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, "#142044"); bg.addColorStop(0.55, "#0b1020"); bg.addColorStop(1, "#070b16");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "rgba(125, 211, 252, 0.35)"; ctx.lineWidth = 2; ctx.strokeRect(24, 24, size - 48, size - 48);
  if (rendered) {
    ctx.save();
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") ctx.roundRect(48, 48, size - 96, 380, 28); else ctx.rect(48, 48, size - 96, 380);
    ctx.clip();
    ctx.drawImage(rendered, 48, 48, size - 96, 380);
    ctx.restore();
  } else {
    const panel = ctx.createRadialGradient(size / 2, 220, 10, size / 2, 220, 320);
    panel.addColorStop(0, "rgba(56,189,248,0.28)"); panel.addColorStop(0.5, "rgba(168,85,247,0.18)"); panel.addColorStop(1, "rgba(7,11,22,0)");
    ctx.fillStyle = panel; ctx.fillRect(48, 48, size - 96, 380);
  }
  ctx.textAlign = "center";
  ctx.fillStyle = "#eef2ff"; ctx.font = "700 44px Inter, system-ui, sans-serif"; ctx.fillText(data.formula || "?", size / 2, 498);
  ctx.fillStyle = "#a8b3cf"; ctx.font = data.lang === "fa" ? "26px Vazirmatn, Tahoma, sans-serif" : "600 28px Inter, system-ui, sans-serif"; ctx.fillText(data.name[data.lang], size / 2, 546);
  ctx.fillStyle = "#38bdf8"; ctx.font = "600 20px Inter, system-ui, sans-serif"; ctx.fillText("Atomia · chemistry you can touch", size / 2, 620);
  ctx.fillStyle = "#64748b"; ctx.font = "16px Inter, system-ui, sans-serif"; ctx.fillText("Amin · @mozrd", size / 2, 652);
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
    let renderUrl = "";
    try {
      const rendered = renderMoleculeDataUrls([{ key: "share", visual: graphToVisual(card.graph) }], 720, 400);
      renderUrl = rendered.share ?? "";
    } catch { renderUrl = ""; }
    const finish = (image: HTMLImageElement | null) => {
      try {
        const canvas = document.createElement("canvas");
        drawShareCard(canvas, card, image);
        canvas.toBlob((blob) => {
          if (!blob || typeof URL === "undefined") { resolve(false); return; }
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click();
          URL.revokeObjectURL(url); resolve(true);
        }, "image/png");
      } catch { resolve(false); }
    };
    if (!renderUrl) { finish(null); return; }
    const image = new Image();
    image.onload = () => finish(image);
    image.onerror = () => finish(null);
    image.src = renderUrl;
  });
}
export function downloadSharePng(item: SavedMolecule, lang: "en" | "fa"): Promise<boolean> {
  return downloadShareCardPng({ name: item.name, formula: item.formula, graph: item.graph, lang }, `atomia-${item.formula || "molecule"}.png`);
}
