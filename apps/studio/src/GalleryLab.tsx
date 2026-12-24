import { useEffect, useMemo, useRef, useState } from "react";
import type { MoleculeGraph } from "@atomia/chem";
import { molarMassOfGraph } from "@atomia/chem";
import { compoundByFormula, type CompoundData } from "@atomia/data";
import { duplicateInGallery, loadGallery, persistGallery, removeFromGallery, renameInGallery, setMoleculeCollection, type SavedMolecule } from "./gallery";
import { downloadGalleryJson, downloadShareCardPng, downloadSharePng, parseGalleryJson } from "./share";
import { useMoleculeStore } from "./store";
import { formatNumber, isolateLtr, t, type Lang, type ModeId } from "@atomia/ui";
import { ConfirmDialog, EmptyState } from "./Feedback";
import { pushToast } from "./toast";
import { GuidedHint } from "./GuidedHint";
import { MoleculeScene } from "./MoleculeScene";
import { graphToVisual } from "./moleculeVisual";
import { renderMoleculeDataUrls } from "@atomia/render/thumbnail";
const SHOWCASE_FORMULAS = ["H2O","CH4","NH3","CO2","C2H6O","C6H12O6","C6H6","C8H10N4O2","C9H8O4","C6H8O7","C6H8O6","C5H5N5"];
function graphKey(graph: MoleculeGraph): string {
  return graph.atoms.map((a) => `${a.element}${a.charge ?? 0}`).join(",") + "|" + graph.bonds.map((b) => `${b.a}-${b.b}-${b.order}${b.aromatic ? "a" : ""}`).join(",");
}
const THUMB_CACHE = new Map<string, string>();

function MoleculeThumb({ graph, dataUrls }: { graph: MoleculeGraph; dataUrls: Record<string, string> }) {
  const src = dataUrls[graphKey(graph)] ?? THUMB_CACHE.get(graphKey(graph)) ?? "";
  return (
    <div className="molecule-thumb-wrap" data-gallery-3d>
      {src ? <img className="molecule-thumb-img" src={src} alt="" aria-hidden="true" draggable={false} /> : <div className="molecule-thumb-skeleton" aria-hidden="true" />}
    </div>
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
  const [collectionFilter, setCollectionFilter] = useState("all");
  const [collectionId, setCollectionId] = useState<string | null>(null);
  const [collectionText, setCollectionText] = useState("");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [dataUrls, setDataUrls] = useState<Record<string, string>>(() => Object.fromEntries(THUMB_CACHE));
  const [featuredKey, setFeaturedKey] = useState<string>("showcase-caffeine");
  const fileRef = useRef<HTMLInputElement>(null);
  const showcase = useMemo(() => SHOWCASE_FORMULAS.map((formula) => compoundByFormula(formula)).filter((c): c is CompoundData => Boolean(c)), []);
  const needle = query.trim().toLowerCase();
  const collections = useMemo(() => Array.from(new Set(items.map((item) => item.collection).filter((value): value is string => Boolean(value)))).sort(), [items]);
  const filteredItems = useMemo(() => items.filter((item) => {
    if (filter === "named" && item.name.en === item.formula) return false;
    if (filter === "custom" && item.name.en !== item.formula) return false;
    if (collectionFilter === "unsorted" && item.collection) return false;
    if (collectionFilter !== "all" && collectionFilter !== "unsorted" && item.collection !== collectionFilter) return false;
    return !needle || item.name[lang].toLowerCase().includes(needle) || item.formula.toLowerCase().includes(needle);
  }), [items, needle, lang, filter, collectionFilter]);
  const compareEntries = useMemo(() => compareIds.map((id) => {
    if (id.startsWith("showcase-")) {
      const compound = showcase.find((item) => `showcase-${item.id}` === id);
      return compound ? { key: id, name: compound.name, formula: compound.formula, graph: compound.graph, compound } : null;
    }
    const item = items.find((entry) => entry.id === id);
    if (!item) return null;
    return { key: id, name: item.name, formula: item.formula, graph: item.graph, compound: compoundByFormula(item.formula) };
  }).filter((entry): entry is { key: string; name: { en: string; fa: string }; formula: string; graph: MoleculeGraph; compound: CompoundData | undefined } => entry !== null), [compareIds, items, showcase]);
  function toggleCompare(id: string) {
    setCompareIds((prev) => prev.includes(id) ? prev.filter((key) => key !== id) : [...prev.slice(-1), id]);
  }
  const filteredShowcase = useMemo(() => showcase.filter((compound) => !needle || compound.name[lang].toLowerCase().includes(needle) || compound.formula.toLowerCase().includes(needle) || compound.name.en.toLowerCase().includes(needle)), [showcase, needle, lang]);
  const featuredCandidates = useMemo(() => [
    ...showcase.map((compound) => ({ key: `showcase-${compound.id}`, name: compound.name, formula: compound.formula, graph: compound.graph })),
    ...items.map((item) => ({ key: item.id, name: item.name, formula: item.formula, graph: item.graph }))
  ], [showcase, items]);
  const featured = featuredCandidates.find((entry) => entry.key === featuredKey) ?? featuredCandidates[0];
  const featuredVisual = useMemo(() => featured ? graphToVisual(featured.graph) : null, [featured]);
  useEffect(() => {
    const unique = new Map<string, MoleculeGraph>();
    for (const compound of showcase) unique.set(graphKey(compound.graph), compound.graph);
    for (const item of items) unique.set(graphKey(item.graph), item.graph);
    for (const entry of compareEntries) unique.set(graphKey(entry.graph), entry.graph);
    const pending = Array.from(unique.entries()).filter(([key]) => !THUMB_CACHE.has(key));
    if (pending.length === 0) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      try {
        const rendered = renderMoleculeDataUrls(pending.map(([key, graph]) => ({ key, visual: graphToVisual(graph) })), 360, 200);
        for (const [key, url] of Object.entries(rendered)) if (url) THUMB_CACHE.set(key, url);
        if (!cancelled) setDataUrls(Object.fromEntries(THUMB_CACHE));
      } catch { /* thumbnails stay as glossy skeletons; live 3D preview still works */ }
    }, 30);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [showcase, items, compareEntries]);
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
  function startCollection(item: SavedMolecule) { setCollectionId(item.id); setCollectionText(item.collection ?? ""); }
  function confirmCollection() {
    if (!collectionId) return;
    setItems(setMoleculeCollection(collectionId, collectionText));
    setCollectionId(null); setCollectionText("");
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
  function handleDuplicate(item: SavedMolecule) {
    setItems(duplicateInGallery(item.id));
    pushToast(t("duplicatedMolecule", lang), "success");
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
      <GuidedHint id="gallery" lang={lang} messageKey="hintGallery" />
      {featured && featuredVisual && (
        <section className="gallery-featured panel-card" aria-label={t("molecule3dView", lang)}>
          <div className="gallery-featured-copy">
            <span className="match-badge structure">{t("galleryFeatured", lang)}</span>
            <h2>{featured.name[lang]}</h2>
            <p className="formula-line" dir="ltr">{isolateLtr(featured.formula || "?")}</p>
            <p className="muted small">{t("galleryFeaturedHint", lang)}</p>
          </div>
          <div className="gallery-featured-stage">
            <MoleculeScene
              visual={featuredVisual}
              sceneId="gallery"
              lang={lang}
              showLabels
              showOrbitals={false}
              showParticles
              autoRotate
              ariaLabel={`${t("molecule3dView", lang)} ${featured.name[lang]}`}
            />
          </div>
        </section>
      )}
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
          {collections.length > 0 && (
            <div className="chips" role="group" aria-label={t("collectionLabel", lang)}>
              <button className={`pill ${collectionFilter === "all" ? "active" : ""}`} aria-pressed={collectionFilter === "all"} onClick={() => setCollectionFilter("all")}>{t("allCollections", lang)}</button>
              {collections.map((name) => (
                <button key={name} className={`pill ${collectionFilter === name ? "active" : ""}`} aria-pressed={collectionFilter === name} onClick={() => setCollectionFilter(name)}>{name}</button>
              ))}
              <button className={`pill ${collectionFilter === "unsorted" ? "active" : ""}`} aria-pressed={collectionFilter === "unsorted"} onClick={() => setCollectionFilter("unsorted")}>{t("unsortedCollection", lang)}</button>
            </div>
          )}
          {compareEntries.length > 0 && (
            <section className="panel-card" aria-labelledby="compare-molecules-title">
              <div className="reaction-result-head">
                <h2 id="compare-molecules-title">{t("compareTitle", lang)}</h2>
                <button className="chip small-chip" onClick={() => setCompareIds([])}>{t("compareClear", lang)}</button>
              </div>
              {compareEntries.length < 2 && <p className="muted small">{t("compareHint", lang)}</p>}
              <div className="molecule-compare">
                {compareEntries.map((entry) => (
                  <article key={entry.key} className="panel-card gallery-card">
                    <MoleculeThumb graph={entry.graph} dataUrls={dataUrls} />
                    <p className="formula-line" dir="ltr">{entry.formula || "?"}</p>
                    <h3>{entry.name[lang]}</h3>
                    <p className="muted small">{formatNumber(entry.graph.atoms.length, lang)} {t("atoms", lang)} · {formatNumber(entry.graph.bonds.length, lang)} {t("bonds", lang)} · {isolateLtr(`${formatNumber(molarMassOfGraph(entry.graph), lang, 2)} g/mol`)}</p>
                    {entry.compound && <p className="muted small">{entry.compound.funFact[lang]}</p>}
                    {entry.compound && <div className="compound-props"><h3>{t("properties", lang)}</h3>{Object.entries(entry.compound.properties).map(([key, value]) => <p key={key} className="small"><strong>{key}:</strong> {value[lang]}</p>)}</div>}
                  </article>
                ))}
              </div>
            </section>
          )}
          {filteredItems.length === 0 && items.length > 0 ? (
            <EmptyState title={t("noResults", lang)} />
          ) : items.length === 0 ? (
            <EmptyState title={t("emptyGallery", lang)} hint={t("emptyGalleryHint", lang)} action={<button className="primary" onClick={() => onNavigate("builder")}>{t("build", lang)}</button>} />
          ) : (
            <section className="gallery-grid">
              {filteredItems.map((item) => (
                <article key={item.id} className="panel-card gallery-card">
                  <MoleculeThumb graph={item.graph} dataUrls={dataUrls} />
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
                  {item.collection && <span className="match-badge formula">{item.collection}</span>}
                  <p className="muted small">{formatNumber(item.graph.atoms.length, lang)} {t("atoms", lang)} · {formatNumber(item.graph.bonds.length, lang)} {t("bonds", lang)}</p>
                  {collectionId === item.id && (
                    <div className="rename-row">
                      <input className="search" value={collectionText} onChange={(event) => setCollectionText(event.target.value)} aria-label={t("collectionLabel", lang)} placeholder={t("collectionLabel", lang)} />
                      <div className="row-actions">
                        <button className="chip small-chip" onClick={confirmCollection}>{t("collectionSave", lang)}</button>
                        <button className="chip small-chip" onClick={() => { setCollectionId(null); setCollectionText(""); }}>{t("dialogCancel", lang)}</button>
                      </div>
                    </div>
                  )}
                  <div className="row-actions">
                    <button className="chip" onClick={() => setFeaturedKey(item.id)}>{t("preview3d", lang)}</button>
                    <button className="chip" onClick={() => buildIt(item.graph)}>{t("openInBuilder", lang)}</button>
                    <button className="chip" onClick={() => void handleShare(item)}>{t("sharePng", lang)}</button>
                    <button className="chip" onClick={() => startRename(item)}>{t("renameMolecule", lang)}</button>
                    <button className="chip" onClick={() => handleDuplicate(item)}>{t("duplicateMolecule", lang)}</button>
                    <button className="chip" onClick={() => startCollection(item)}>{t("collectionLabel", lang)}</button>
                    <button className={`chip ${compareIds.includes(item.id) ? "active" : ""}`} aria-pressed={compareIds.includes(item.id)} onClick={() => toggleCompare(item.id)}>{t("compareAdd", lang)}</button>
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
              <MoleculeThumb graph={compound.graph} dataUrls={dataUrls} />
              <p className="formula-line" dir="ltr">{compound.formula}</p>
              <h2>{compound.name[lang]}</h2>
              <p className="muted small">{compound.funFact[lang]}</p>
              <div className="row-actions">
                <button className="chip" onClick={() => setFeaturedKey(`showcase-${compound.id}`)}>{t("preview3d", lang)}</button>
                <button className="chip" onClick={() => buildIt(compound.graph)}>{t("openInBuilder", lang)}</button>
                <button className="chip" onClick={() => void handleShareCompound(compound)}>{t("sharePng", lang)}</button>
                <button className={`chip ${compareIds.includes(`showcase-${compound.id}`) ? "active" : ""}`} aria-pressed={compareIds.includes(`showcase-${compound.id}`)} onClick={() => toggleCompare(`showcase-${compound.id}`)}>{t("compareAdd", lang)}</button>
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
