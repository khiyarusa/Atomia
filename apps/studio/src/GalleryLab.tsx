import { useMemo, useRef, useState } from "react";
import type { MoleculeGraph } from "@atomia/chem";
import { compoundByFormula, elementBySymbol, type CompoundData } from "@atomia/data";
import { layoutMolecule } from "@atomia/render";
import { loadGallery, persistGallery, removeFromGallery, renameInGallery, type SavedMolecule } from "./gallery";
import { downloadGalleryJson, downloadShareCardPng, downloadSharePng, parseGalleryJson } from "./share";
import { useMoleculeStore } from "./store";
import { formatNumber, t, type Lang, type ModeId } from "@atomia/ui";
import { ConfirmDialog, EmptyState } from "./Feedback";
import { pushToast } from "./toast";
const SHOWCASE_FORMULAS = ["H2O","CH4","NH3","CO2","C2H6O","C6H12O6","C6H6","C8H10N4O2","C9H8O4","C6H8O7","C6H8O6","C5H5N5"];
function MoleculeThumb({ graph }: { graph: MoleculeGraph }) {
  const layout = useMemo(() => layoutMolecule(graph), [graph]);
  const scale = Math.min(42, 70 / Math.max(1, layout.boundingRadius));
  const project = (index: number) => {
    const pos = layout.positions[index] ?? [0, 0, 0];
    return { x: 100 + pos[0] * scale, y: 60 - pos[1] * scale };
  };
  return (
    <svg className="molecule-thumb" viewBox="0 0 200 120" aria-hidden="true">
      {graph.bonds.map((bond, index) => {
        const a = project(bond.a); const b = project(bond.b);
        return <line key={index} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={Math.max(1.5, bond.order * 1.2)} />;
      })}
      {graph.atoms.map((atom, index) => {
        const p = project(index);
        const color = elementBySymbol(atom.element)?.color ?? "#94a3b8";
        const radius = atom.element === "H" ? 6 : 9;
        return (
          <g key={index}>
            <circle cx={p.x} cy={p.y} r={radius} fill={color} stroke="rgba(15,23,42,0.35)" strokeWidth={1} />
            <text x={p.x} y={p.y + 3} textAnchor="middle" className="thumb-symbol">{atom.element}</text>
          </g>
        );
      })}
    </svg>
  );
}
export function GalleryLab({ lang, onNavigate }: { lang: Lang; onNavigate: (mode: ModeId) => void }) {
  const [tab, setTab] = useState<"mine" | "showcase">("mine");
  const [items, setItems] = useState<SavedMolecule[]>(() => loadGallery());
  const [pendingDelete, setPendingDelete] = useState<SavedMolecule | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "named" | "custom">("all");
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");
  const [lastDeleted, setLastDeleted] = useState<{ item: SavedMolecule; index: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const showcase = useMemo(() => SHOWCASE_FORMULAS.map((formula) => compoundByFormula(formula)).filter((c): c is CompoundData => Boolean(c)), []);
  const needle = query.trim().toLowerCase();
  const filteredItems = useMemo(() => items.filter((item) => {
    if (filter === "named" && item.name.en === item.formula) return false;
    if (filter === "custom" && item.name.en !== item.formula) return false;
    return !needle || item.name[lang].toLowerCase().includes(needle) || item.formula.toLowerCase().includes(needle);
  }), [items, needle, lang, filter]);
  const filteredShowcase = useMemo(() => showcase.filter((compound) => !needle || compound.name[lang].toLowerCase().includes(needle) || compound.formula.toLowerCase().includes(needle) || compound.name.en.toLowerCase().includes(needle)), [showcase, needle, lang]);
  function handleExport() {
    const ok = downloadGalleryJson(items);
    pushToast(ok ? t("exportedGallery", lang) : t("exportFailed", lang), ok ? "success" : "error");
  }
  async function handleImportFile(file: File) {
    try {
      const text = await file.text(); const imported = parseGalleryJson(text);
      const existing = loadGallery(); const seen = new Set(existing.map((item) => item.id));
      const mergedAll = [...existing, ...imported.filter((item) => !seen.has(item.id))];
      const merged = mergedAll.slice(0, 500);
      persistGallery(merged); setItems(merged);
      if (merged.length < mergedAll.length) {
        pushToast(t("galleryImportTrimmed", lang).replace("{imported}", formatNumber(imported.length, lang)).replace("{total}", formatNumber(merged.length, lang)), "info");
      } else {
        pushToast(t("importedCount", lang).replace("{count}", formatNumber(imported.length, lang)), "success");
      }
    } catch { pushToast(t("importFailed", lang), "error"); }
  }
  function startRename(item: SavedMolecule) { setRenameId(item.id); setRenameText(item.name[lang]); }
  function confirmRename() {
    if (!renameId) return;
    const trimmed = renameText.trim();
    if (!trimmed) return;
    setItems(renameInGallery(renameId, { en: trimmed, fa: trimmed }));
    setRenameId(null); setRenameText("");
    pushToast(t("renamedMolecule", lang), "success");
  }
  function confirmDelete() {
    if (!pendingDelete) return;
    const index = items.findIndex((item) => item.id === pendingDelete.id);
    setItems(removeFromGallery(pendingDelete.id));
    setLastDeleted({ item: pendingDelete, index: Math.max(0, index) });
    setPendingDelete(null);
    pushToast(t("deletedMolecule", lang), "success");
  }
  function undoDelete() {
    if (!lastDeleted) return;
    const current = loadGallery();
    const next = [...current.slice(0, lastDeleted.index), lastDeleted.item, ...current.slice(lastDeleted.index)].slice(0, 500);
    persistGallery(next);
    setItems(next);
    setLastDeleted(null);
    pushToast(t("deletedMolecule", lang), "info");
  }
  async function handleShare(item: SavedMolecule) {
    const ok = await downloadSharePng(item, lang);
    pushToast(ok ? t("shareReady", lang) : t("exportFailed", lang), ok ? "success" : "error");
  }
  async function handleShareCompound(compound: CompoundData) {
    const ok = await downloadShareCardPng({ name: compound.name, formula: compound.formula, graph: compound.graph, lang }, `atomia-${compound.formula}.png`);
    pushToast(ok ? t("shareReady", lang) : t("exportFailed", lang), ok ? "success" : "error");
  }
  function buildIt(graph: CompoundData["graph"] | SavedMolecule["graph"]) { useMoleculeStore.getState().loadGraph(graph); onNavigate("builder"); }
  return (
    <main className="gallery">
      <div className="explorer-head quests-head">
        <div><h1>{t("galleryTitle", lang)}</h1><p className="muted">{t("galleryHint", lang)}</p></div>
        <div className="chips" role="tablist" aria-label={t("galleryTitle", lang)}>
          <button role="tab" aria-selected={tab === "mine"} className={`pill ${tab === "mine" ? "active" : ""}`} onClick={() => setTab("mine")}>{t("myMolecules", lang)}</button>
          <button role="tab" aria-selected={tab === "showcase"} className={`pill ${tab === "showcase" ? "active" : ""}`} onClick={() => setTab("showcase")}>{t("showcase", lang)}</button>
        </div>
      </div>
      <input className="search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("gallerySearch", lang)} aria-label={t("gallerySearch", lang)} />
      {tab === "mine" ? (
        <>
          <div className="builder-actions">
            <button className="chip" onClick={handleExport} disabled={items.length === 0}>{t("exportJson", lang)}</button>
            <button className="chip" onClick={() => fileRef.current?.click()}>{t("importJson", lang)}</button>
            {lastDeleted && <button className="chip small-chip" onClick={undoDelete}>{t("undoDelete", lang)}: {lastDeleted.item.name[lang]}</button>}
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void handleImportFile(file); event.target.value = ""; }} />
          </div>
          <div className="chips" role="group" aria-label={t("filterLabel", lang)}>
            {([["all", "filterAll"], ["named", "filterNamed"], ["custom", "filterCustom"]] as Array<["all" | "named" | "custom", "filterAll" | "filterNamed" | "filterCustom"]>).map(([value, key]) => (
              <button key={value} className={`pill ${filter === value ? "active" : ""}`} aria-pressed={filter === value} onClick={() => setFilter(value)}>{t(key, lang)}</button>
            ))}
          </div>
          {filteredItems.length === 0 && items.length > 0 ? (
            <EmptyState title={t("noResults", lang)} />
          ) : items.length === 0 ? (
            <EmptyState title={t("emptyGallery", lang)} hint={t("emptyGalleryHint", lang)} action={<button className="primary" onClick={() => onNavigate("builder")}>{t("build", lang)}</button>} />
          ) : (
            <section className="gallery-grid">
              {filteredItems.map((item) => (
                <article key={item.id} className="panel-card gallery-card">
                  <MoleculeThumb graph={item.graph} />
                  <p className="formula-line" dir="ltr">{item.formula || "?"}</p>
                  {renameId === item.id ? (
                    <div className="rename-row">
                      <input className="search" value={renameText} onChange={(event) => setRenameText(event.target.value)} aria-label={t("renameMolecule", lang)} autoFocus />
                      <div className="row-actions">
                        <button className="chip small-chip" onClick={confirmRename}>{t("saveRename", lang)}</button>
                        <button className="chip small-chip" onClick={() => { setRenameId(null); setRenameText(""); }}>{t("dialogCancel", lang)}</button>
                      </div>
                    </div>
                  ) : <h2>{item.name[lang]}</h2>}
                  <p className="muted small">{formatNumber(item.graph.atoms.length, lang)} {t("atoms", lang)} · {formatNumber(item.graph.bonds.length, lang)} {t("bonds", lang)}</p>
                  <div className="row-actions">
                    <button className="chip" onClick={() => buildIt(item.graph)}>{t("openInBuilder", lang)}</button>
                    <button className="chip" onClick={() => void handleShare(item)}>{t("sharePng", lang)}</button>
                    <button className="chip" onClick={() => startRename(item)}>{t("renameMolecule", lang)}</button>
                    <button className="chip danger-chip" onClick={() => setPendingDelete(item)}>{t("deleteMolecule", lang)}</button>
                  </div>
                </article>
              ))}
            </section>
          )}
        </>
      ) : filteredShowcase.length === 0 ? (
        <EmptyState title={t("noResults", lang)} />
      ) : (
        <section className="gallery-grid">
          {filteredShowcase.map((compound) => (
            <article key={compound.id} className="panel-card gallery-card">
              <MoleculeThumb graph={compound.graph} />
              <p className="formula-line" dir="ltr">{compound.formula}</p>
              <h2>{compound.name[lang]}</h2>
              <p className="muted small">{compound.funFact[lang]}</p>
              <div className="row-actions">
                <button className="chip" onClick={() => buildIt(compound.graph)}>{t("openInBuilder", lang)}</button>
                <button className="chip" onClick={() => void handleShareCompound(compound)}>{t("sharePng", lang)}</button>
              </div>
            </article>
          ))}
        </section>
      )}
      <ConfirmDialog
        open={pendingDelete !== null}
        lang={lang}
        title={t("confirmDeleteTitle", lang)}
        body={t("confirmDeleteBody", lang)}
        confirmLabel={t("deleteMolecule", lang)}
        danger
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </main>
  );
}
