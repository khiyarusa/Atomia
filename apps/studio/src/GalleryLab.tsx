import { useMemo, useRef, useState } from "react";
import { compoundByFormula, type CompoundData } from "@atomia/data";
import { loadGallery, persistGallery, removeFromGallery, type SavedMolecule } from "./gallery";
import { downloadGalleryJson, downloadShareCardPng, downloadSharePng, parseGalleryJson } from "./share";
import { useMoleculeStore } from "./store";
import { formatNumber, t, type Lang, type ModeId } from "@atomia/ui";
import { ConfirmDialog, EmptyState } from "./Feedback";
import { pushToast } from "./toast";
const SHOWCASE_FORMULAS = ["H2O","CH4","NH3","CO2","C2H6O","C6H12O6","C6H6","C8H10N4O2","C9H8O4","C6H8O7","C6H8O6","C5H5N5"];
export function GalleryLab({ lang, onNavigate }: { lang: Lang; onNavigate: (mode: ModeId) => void }) {
  const [tab, setTab] = useState<"mine" | "showcase">("mine");
  const [items, setItems] = useState<SavedMolecule[]>(() => loadGallery());
  const [pendingDelete, setPendingDelete] = useState<SavedMolecule | null>(null);
  const [query, setQuery] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const showcase = useMemo(() => SHOWCASE_FORMULAS.map((formula) => compoundByFormula(formula)).filter((c): c is CompoundData => Boolean(c)), []);
  const needle = query.trim().toLowerCase();
  const filteredItems = useMemo(() => items.filter((item) => !needle || item.name[lang].toLowerCase().includes(needle) || item.formula.toLowerCase().includes(needle)), [items, needle, lang]);
  const filteredShowcase = useMemo(() => showcase.filter((compound) => !needle || compound.name[lang].toLowerCase().includes(needle) || compound.formula.toLowerCase().includes(needle) || compound.name.en.toLowerCase().includes(needle)), [showcase, needle, lang]);
  function handleExport() {
    const ok = downloadGalleryJson(items);
    pushToast(ok ? t("exportedGallery", lang) : t("exportFailed", lang), ok ? "success" : "error");
  }
  async function handleImportFile(file: File) {
    try {
      const text = await file.text(); const imported = parseGalleryJson(text);
      const existing = loadGallery(); const seen = new Set(existing.map((item) => item.id));
      const merged = [...existing, ...imported.filter((item) => !seen.has(item.id))].slice(0, 100);
      persistGallery(merged); setItems(merged);
      pushToast(t("importedCount", lang).replace("{count}", formatNumber(imported.length, lang)), "success");
    } catch { pushToast(t("importFailed", lang), "error"); }
  }
  function confirmDelete() {
    if (!pendingDelete) return;
    setItems(removeFromGallery(pendingDelete.id));
    setPendingDelete(null);
    pushToast(t("deletedMolecule", lang), "success");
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
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void handleImportFile(file); event.target.value = ""; }} />
          </div>
          {filteredItems.length === 0 && items.length > 0 ? (
            <EmptyState title={t("noResults", lang)} />
          ) : items.length === 0 ? (
            <EmptyState title={t("emptyGallery", lang)} hint={t("emptyGalleryHint", lang)} action={<button className="primary" onClick={() => onNavigate("builder")}>{t("build", lang)}</button>} />
          ) : (
            <section className="gallery-grid">
              {filteredItems.map((item) => (
                <article key={item.id} className="panel-card gallery-card">
                  <p className="formula-line" dir="ltr">{item.formula || "?"}</p>
                  <h2>{item.name[lang]}</h2>
                  <p className="muted small">{formatNumber(item.graph.atoms.length, lang)} {t("atoms", lang)} · {formatNumber(item.graph.bonds.length, lang)} {t("bonds", lang)}</p>
                  <div className="row-actions">
                    <button className="chip" onClick={() => buildIt(item.graph)}>{t("openInBuilder", lang)}</button>
                    <button className="chip" onClick={() => void handleShare(item)}>{t("sharePng", lang)}</button>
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
