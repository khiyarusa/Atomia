import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { checkValence, formulaOfGraph, molarMassOfGraph, moleculeGeometry, type BondOrder, type MoleculeGraph } from "@atomia/chem";
import { compoundByFormula, compoundCategoryLabels, elementBySymbol, everydayBridgeFor, recognizeCompound } from "@atomia/data";
import { layoutMolecule, type MoleculeRenderer, type MoleculeVisual } from "@atomia/render";
import { formatNumber, isolateLtr, t, type Lang, type ModeId, type StringKey } from "@atomia/ui";
import { saveToGallery } from "./gallery";
import { builderDiscovered, markBuilderDiscovered } from "./modeProgress";
import { downloadGalleryJson, downloadShareCardPng, parseGalleryJson } from "./share";
import { useMoleculeStore } from "./store";
import { clearBuilderAutosave, loadBuilderAutosave, saveBuilderAutosave } from "./builderAutosave";
import { playSound } from "./sounds";
import { ConfirmDialog, ErrorState } from "./Feedback";
import { pushToast } from "./toast";
import { GuidedHint } from "./GuidedHint";
import { MoleculeScene, preferredQuality } from "./MoleculeScene";
import { graphToVisual } from "./moleculeVisual";
import { filterPalette, formulaTokens, loadRecentAtoms, recordRecentAtom, valencePercent } from "./builderExtras";
import { explainStructure } from "./explain";
import { BUILDER_MAX_ATOMS } from "./store";
const PALETTE = ["H", "C", "N", "O", "Na", "Cl", "S", "P", "F", "Ca", "Fe", "Mg", "K", "Cu", "Zn", "Ag", "He", "Ne", "Ar", "I"];
const PROPERTY_KEYS: Record<string, StringKey> = { state: "propState", melting: "propMelting", boiling: "propBoiling", odor: "propOdor" };
const TIER_KEYS: Record<string, StringKey> = { low: "tierLite", medium: "tierBalanced", high: "tierHigh", ultra: "tierUltra" };
const VALENCE_ELECTRONS: Record<string, number> = {
  H: 1, He: 2, B: 3, C: 4, N: 5, O: 6, F: 7, Ne: 8, Si: 4, P: 5, S: 6, Cl: 7, Ar: 8,
  Br: 7, Kr: 8, I: 7, Xe: 8, Se: 6, As: 5, Te: 6
};
const TEMPLATE_FORMULAS = ["H2O", "CH4", "CO2", "NH3", "C2H6O"];
export function MoleculeBuilder({ lang, tutorial = false, onTutorialComplete, onNavigate }: { lang: Lang; tutorial?: boolean; onTutorialComplete?: () => void; onNavigate?: (mode: ModeId) => void }) {
  const graph = useMoleculeStore((state) => state.graph);
  const selectedAtom = useMoleculeStore((state) => state.selectedAtom);
  const bondOrder = useMoleculeStore((state) => state.bondOrder);
  const history = useMoleculeStore((state) => state.history);
  const future = useMoleculeStore((state) => state.future);
  const addAtom = useMoleculeStore((state) => state.addAtom);
  const connect = useMoleculeStore((state) => state.connect);
  const removeAtom = useMoleculeStore((state) => state.removeAtom);
  const clear = useMoleculeStore((state) => state.clear);
  const undo = useMoleculeStore((state) => state.undo);
  const redo = useMoleculeStore((state) => state.redo);
  const setBondOrderChoice = useMoleculeStore((state) => state.setBondOrderChoice);
  const setAtomCharge = useMoleculeStore((state) => state.setAtomCharge);
  const changeBondOrder = useMoleculeStore((state) => state.changeBondOrder);
  const removeBond = useMoleculeStore((state) => state.removeBond);
  const loadGraph = useMoleculeStore((state) => state.loadGraph);
  const [bondMode, setBondMode] = useState(false);
  const [quality, setQuality] = useState("medium");
  const [qualityMode, setQualityMode] = useState<string>(() => {
    if (typeof window === "undefined") return "auto";
    const query = new URLSearchParams(window.location.search).get("quality");
    if (query && ["low", "medium", "high", "ultra"].includes(query)) return query;
    try { return localStorage.getItem("atomia.quality") ?? "auto"; } catch { return "auto"; }
  });
  const [showOrbitals, setShowOrbitals] = useState<boolean>(() => preferredQuality() !== "low");
  const orbitalsTouched = useRef(false);
  const [showParticles, setShowParticles] = useState(true);
  const [representation, setRepresentation] = useState<"ball-stick" | "space-filling" | "stick">("ball-stick");
  const [showCloud, setShowCloud] = useState(false);
  const [lifeEnabled, setLifeEnabled] = useState<boolean>(() => {
    try { return localStorage.getItem("atomia.life") !== "off"; } catch { return true; }
  });
  const [temperature, setTemperature] = useState(45);
  const [bondError, setBondError] = useState(false);
  const shakeTimer = useRef<number | null>(null);
  const [discoveredCount, setDiscoveredCount] = useState<number>(() => builderDiscovered().length);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [recentAtoms, setRecentAtoms] = useState<string[]>(() => loadRecentAtoms());
  const [clearOpen, setClearOpen] = useState(false);
  const [celebrate, setCelebrate] = useState<string | null>(null);
  const [dragGhost, setDragGhost] = useState<{ symbol: string; x: number; y: number } | null>(null);
  const [showMeasure, setShowMeasure] = useState(false);
  const [tidyPulse, setTidyPulse] = useState(false);
  const dragRef = useRef<{ symbol: string; startX: number; startY: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);
  const previousMatchRef = useRef<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const rendererRef = useRef<MoleculeRenderer | null>(null);
  const bondModeRef = useRef(bondMode);
  bondModeRef.current = bondMode;
  const [workerLayout, setWorkerLayout] = useState<{ graph: typeof graph; result: ReturnType<typeof layoutMolecule> } | null>(null);
  const layout = useMemo(() => workerLayout && workerLayout.graph === graph ? workerLayout.result : layoutMolecule(graph), [graph, workerLayout]);
  useEffect(() => {
    if (graph.atoms.length <= 8 || typeof Worker === "undefined") return;
    const graphSnapshot = graph;
    let cancelled = false;
    const worker = new Worker(new URL("./layout.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (event: MessageEvent<{ result: ReturnType<typeof layoutMolecule> }>) => {
      if (!cancelled) setWorkerLayout({ graph: graphSnapshot, result: event.data.result });
      worker.terminate();
    };
    worker.onerror = () => worker.terminate();
    worker.postMessage({ graph: graphSnapshot });
    return () => { cancelled = true; worker.terminate(); };
  }, [graph]);
  const visual = useMemo<MoleculeVisual>(() => ({
    atoms: graph.atoms.map((atom, index) => {
      const info = elementBySymbol(atom.element);
      let bound = 0;
      for (const bond of graph.bonds) if (bond.a === index || bond.b === index) bound += bond.order;
      const electrons = (VALENCE_ELECTRONS[atom.element] ?? 0) - (atom.charge ?? 0);
      const lonePairs = Math.floor(Math.max(0, electrons - bound) / 2);
      return {
        element: atom.element, color: info?.color, position: (layout.positions[index] ?? [0, 0, 0]) as [number, number, number],
        label: atom.element, charge: atom.charge ?? 0, lonePairs
      };
    }),
    bonds: graph.bonds.map((bond) => ({ a: bond.a, b: bond.b, order: bond.order, aromatic: bond.aromatic }))
  }), [graph, layout]);
  function reportBondFailed() {
    playSound("wrong");
    rendererRef.current?.shake?.();
    setBondError(true);
    pushToast(t("bondFailedHint", lang), "info");
    if (shakeTimer.current !== null) window.clearTimeout(shakeTimer.current);
    shakeTimer.current = window.setTimeout(() => setBondError(false), 520);
  }
  function handleAtomClick(index: number) {
    const state = useMoleculeStore.getState();
    if (bondModeRef.current && state.selectedAtom !== null && state.selectedAtom !== index) {
      const ok = state.connect(state.selectedAtom, index);
      if (ok) playSound("bond"); else reportBondFailed();
    } else state.selectAtom(index);
  }
  useEffect(() => () => { if (shakeTimer.current !== null) window.clearTimeout(shakeTimer.current); }, []);
  useEffect(() => () => { rendererRef.current = null; }, []);
  const prevAtomCountRef = useRef(0);
  useEffect(() => {
    if (useMoleculeStore.getState().graph.atoms.length > 0) return;
    const saved = loadBuilderAutosave();
    if (saved && saved.atoms.length > 0) {
      loadGraph(saved);
      pushToast(t("builderRecovered", lang), "info");
    }
  }, []);
  useEffect(() => {
    if (graph.atoms.length > 0) {
      saveBuilderAutosave(graph);
      prevAtomCountRef.current = graph.atoms.length;
    } else if (prevAtomCountRef.current > 0) {
      clearBuilderAutosave();
      prevAtomCountRef.current = 0;
    }
  }, [graph]);
  function toggleLife(next: boolean) {
    setLifeEnabled(next);
    try { localStorage.setItem("atomia.life", next ? "on" : "off"); } catch { /* ignore */ }
  }
  function changeQuality(value: string) {
    setQualityMode(value);
    try { localStorage.setItem("atomia.quality", value); } catch { /* ignore */ }
    if (typeof window !== "undefined") window.dispatchEvent(new Event("atomia-quality-change"));
    const renderer = rendererRef.current; if (!renderer) return;
    if (value === "auto") renderer.setQuality(renderer.getQuality() as "low" | "medium" | "high" | "ultra", false);
    else if (["low", "medium", "high", "ultra"].includes(value)) renderer.setQuality(value as "low" | "medium" | "high" | "ultra", true);
  }
  function toggleOrbitals(next: boolean) { orbitalsTouched.current = true; setShowOrbitals(next); rendererRef.current?.setOrbitals?.(next); }
  useEffect(() => {
    if (qualityMode === "auto" && quality === "low" && !orbitalsTouched.current) setShowOrbitals(false);
  }, [quality, qualityMode]);
  function toggleParticles(next: boolean) { setShowParticles(next); rendererRef.current?.setParticles?.(next); }
  function toggleCloud(next: boolean) { setShowCloud(next); rendererRef.current?.setCloud?.(next); }
  const formula = formulaOfGraph(graph);
  const mass = graph.atoms.length > 0 ? molarMassOfGraph(graph) : 0;
  const statuses = useMemo(() => checkValence(graph), [graph]);
  const selectedStatus = selectedAtom !== null ? statuses[selectedAtom] : undefined;
  const firstIssue = statuses.find((status) => !status.satisfied);
  const shownStatus = selectedStatus ?? firstIssue;
  const geometry = useMemo(() => moleculeGeometry(graph), [graph]);
  const recognition = useMemo(() => recognizeCompound(graph), [graph]);
  const waterBuilt = Boolean(recognition && recognition.compound.name.en === "Water" && recognition.match === "structure");
  const oxygenCount = graph.atoms.filter((atom) => atom.element === "O").length;
  const hydrogenCount = graph.atoms.filter((atom) => atom.element === "H").length;
  const tourStep = waterBuilt ? 3 : oxygenCount === 0 ? 0 : hydrogenCount < 2 ? 1 : 2;
  const formulaTokenList = useMemo(() => formulaTokens(formula), [formula]);
  const filteredPalette = useMemo(() => filterPalette(PALETTE, paletteQuery, (symbol) => elementBySymbol(symbol), lang), [paletteQuery, lang]);
  const meterPercent = valencePercent(statuses);
  const templateCompounds = useMemo(() => TEMPLATE_FORMULAS.map((formula) => compoundByFormula(formula)).filter((item): item is NonNullable<typeof item> => Boolean(item)), []);
  // Stage 74 — an empty builder still shows the lab with an example molecule hologram (ethanol, 9 atoms).
  const emptyGhostVisual = useMemo<MoleculeVisual | null>(() => {
    const example = compoundByFormula("C2H6O");
    return example ? graphToVisual(example.graph, undefined, true) : null;
  }, []);
  const displayVisual = useMemo(() => (graph.atoms.length === 0 && emptyGhostVisual ? emptyGhostVisual : visual), [graph.atoms.length, emptyGhostVisual, visual]);
  const measureData = useMemo(() => {
    if (!showMeasure || graph.atoms.length < 2) return null;
    const lengths = graph.bonds.map((bond, index) => {
      const a = layout.positions[bond.a] ?? [0, 0, 0];
      const b = layout.positions[bond.b] ?? [0, 0, 0];
      const distance = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      return { key: `${bond.a}-${bond.b}-${index}`, label: `${graph.atoms[bond.a]?.element ?? "?"}–${graph.atoms[bond.b]?.element ?? "?"}`, value: distance.toFixed(2) };
    });
    const angles: Array<{ key: string; label: string; value: string }> = [];
    for (let center = 0; center < graph.atoms.length; center++) {
      const neighbors = graph.bonds.filter((bond) => bond.a === center || bond.b === center).map((bond) => bond.a === center ? bond.b : bond.a);
      if (neighbors.length < 2) continue;
      const origin = layout.positions[center] ?? [0, 0, 0];
      for (let i = 0; i < neighbors.length; i++) {
        for (let j = i + 1; j < neighbors.length; j++) {
          const p1 = layout.positions[neighbors[i]] ?? [0, 0, 0];
          const p2 = layout.positions[neighbors[j]] ?? [0, 0, 0];
          const v1 = [p1[0] - origin[0], p1[1] - origin[1], p1[2] - origin[2]];
          const v2 = [p2[0] - origin[0], p2[1] - origin[1], p2[2] - origin[2]];
          const d1 = Math.hypot(v1[0], v1[1], v1[2]);
          const d2 = Math.hypot(v2[0], v2[1], v2[2]);
          if (d1 < 1e-6 || d2 < 1e-6) continue;
          const cosine = Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / (d1 * d2)));
          const degrees = Math.round((Math.acos(cosine) * 180) / Math.PI);
          angles.push({ key: `${center}-${i}-${j}`, label: `${graph.atoms[neighbors[i]]?.element ?? "?"}–${graph.atoms[center]?.element ?? "?"}–${graph.atoms[neighbors[j]]?.element ?? "?"}`, value: `${degrees}°` });
        }
      }
    }
    return { lengths, angles };
  }, [showMeasure, graph, layout]);
  function loadTemplate(formula: string) {
    const compound = compoundByFormula(formula);
    if (!compound) return;
    loadGraph(compound.graph);
    rendererRef.current?.resetView?.();
    playSound("pop");
  }
  function tidyLayout() {
    loadGraph({ atoms: graph.atoms.map((atom) => ({ ...atom })), bonds: graph.bonds.map((bond) => ({ ...bond })) });
    rendererRef.current?.resetView?.();
    setTidyPulse(true);
    window.setTimeout(() => setTidyPulse(false), 520);
  }
  function addFromPalette(symbol: string) {
    if (useMoleculeStore.getState().graph.atoms.length >= BUILDER_MAX_ATOMS) {
      pushToast(t("atomCapReached", lang).replace("{max}", formatNumber(BUILDER_MAX_ATOMS, lang)), "info");
      return;
    }
    addAtom(symbol);
    setRecentAtoms(recordRecentAtom(symbol));
    playSound("pop");
  }
  useEffect(() => {
    function onPointerMove(event: PointerEvent) {
      const drag = dragRef.current;
      if (!drag) return;
      const moved = drag.moved || Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 6;
      dragRef.current = { ...drag, moved };
      setDragGhost({ symbol: drag.symbol, x: event.clientX, y: event.clientY });
    }
    function onPointerUp(event: PointerEvent) {
      const drag = dragRef.current;
      dragRef.current = null;
      setDragGhost(null);
      if (!drag) return;
      if (!drag.moved) return;
      suppressClickRef.current = true;
      const stage = document.querySelector(".stage-panel")?.getBoundingClientRect();
      if (stage && event.clientX >= stage.left && event.clientX <= stage.right && event.clientY >= stage.top && event.clientY <= stage.bottom) {
        addFromPalette(drag.symbol);
      }
      window.setTimeout(() => { suppressClickRef.current = false; }, 50);
    }
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);
  useEffect(() => {
    const id = recognition?.match === "structure" ? recognition.compound.id : null;
    if (!id) { previousMatchRef.current = null; return undefined; }
    if (previousMatchRef.current === id) return undefined;
    previousMatchRef.current = id;
    setCelebrate(recognition!.compound.name[lang]);
    const timer = window.setTimeout(() => setCelebrate(null), 2200);
    return () => window.clearTimeout(timer);
  }, [recognition, lang]);
  function beginPaletteDrag(symbol: string, event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    dragRef.current = { symbol, startX: event.clientX, startY: event.clientY, moved: false };
  }
  function handlePaletteClick(symbol: string) {
    if (suppressClickRef.current) { suppressClickRef.current = false; return; }
    addFromPalette(symbol);
  }
  useEffect(() => {
    if (recognition?.match === "structure") {
      const next = markBuilderDiscovered(recognition.compound.id);
      setDiscoveredCount(next.length);
    }
  }, [recognition]);
  async function handleShare() {
    if (graph.atoms.length === 0) return;
    const name = recognition?.compound.name ?? { en: formula, fa: formula };
    const ok = await downloadShareCardPng({ name, formula: recognition?.compound.formula ?? formula, graph, lang }, `atomia-${formula || "molecule"}.png`);
    pushToast(ok ? t("shareReady", lang) : t("exportFailed", lang), ok ? "success" : "error");
  }
  function handleSave() {
    if (graph.atoms.length === 0) return;
    const result = saveToGallery(graph, recognition?.compound.formula ?? formula, recognition?.compound.name ?? { en: formula, fa: formula });
    pushToast(t(result.saved ? "savedToGallery" : "saveFailed", lang).replace("{count}", formatNumber(result.items.length, lang)), result.saved ? "success" : "error");
  }
  function handleExportJson() {
    if (graph.atoms.length === 0) return;
    const ok = downloadGalleryJson([{
      id: `builder-${Date.now().toString(36)}`, graph, formula: recognition?.compound.formula ?? formula,
      name: recognition?.compound.name ?? { en: formula, fa: formula }, savedAt: Date.now()
    }], `atomia-${formula || "molecule"}.json`);
    pushToast(ok ? t("moleculeExported", lang) : t("exportFailed", lang), ok ? "success" : "error");
  }
  async function handleImportJson(file: File) {
    try {
      const items = parseGalleryJson(await file.text());
      if (items.length === 0) throw new Error("empty");
      loadGraph(items[0].graph);
      pushToast(t("moleculeImported", lang), "success");
    } catch {
      pushToast(t("importFailed", lang), "error");
    }
  }
  return (
    <main className="builder">
      <p className="sr-only" role="status" aria-live="polite">
        {t("narrationMolecule", lang).replace("{atoms}", String(graph.atoms.length)).replace("{bonds}", String(graph.bonds.length))} {recognition ? t("narrationRecognized", lang).replace("{name}", recognition.compound.name[lang]) : graph.atoms.length > 0 ? t("narrationUnrecognized", lang) : ""}
      </p>
      <div className="builder-head">
        <div><h1>{t("builderTitle", lang)}</h1><p className="muted">{t("builderHint", lang)}</p></div>
        <div className="builder-stats">
          <span className="stat">{t("atoms", lang)}: {formatNumber(graph.atoms.length, lang)}</span>
          <span className="stat">{t("bonds", lang)}: {formatNumber(graph.bonds.length, lang)}</span>
          <span className="stat">{t("progressDiscovered", lang)}: {formatNumber(discoveredCount, lang)}</span>
          <span className="stat quality-chip">{t("quality", lang)}: {t(TIER_KEYS[qualityMode === "auto" ? quality : qualityMode] ?? "tierBalanced", lang)}{qualityMode === "auto" ? ` (${t("autoQuality", lang)})` : ""}</span>
        </div>
      </div>
      {tutorial && (
        <section className="tutorial-banner" aria-live="polite">
          {waterBuilt ? (
            <><div><strong>🎉 {t("tourSuccess", lang)}</strong><p className="small">{t("tourSuccessHint", lang)}</p></div><button className="primary" onClick={() => onTutorialComplete?.()}>{t("tourFinish", lang)}</button></>
          ) : (
            <div><strong>{t("tourTitle", lang)}</strong><p className="small">{t(tourStep === 0 ? "tourStep1" : tourStep === 1 ? "tourStep2" : "tourStep3", lang)}{" "}{t(tourStep === 0 ? "tourStep1Hint" : tourStep === 1 ? "tourStep2Hint" : "tourStep3Hint", lang)}</p><div className="tour-dots" aria-hidden="true">{[0,1,2].map((i) => <span key={i} className={i <= tourStep ? "on" : ""} />)}</div></div>
          )}
        </section>
      )}
      <GuidedHint id="builder" lang={lang} messageKey="hintBuilder" />
      <div className="builder-layout">
        <section className={`stage-panel ${tidyPulse ? "tidy-pulse" : ""}`} aria-label={t("builderTitle", lang)} onDoubleClick={(event) => { if ((event.target as HTMLElement).tagName === "CANVAS") rendererRef.current?.resetView?.(); }}>
          <div className="lab-ambience" aria-hidden="true"><span className="glassware glassware-1" /><span className="glassware glassware-2" /></div>
          <MoleculeScene
            visual={displayVisual}
            sceneId="builder"
            selectedAtom={selectedAtom}
            lang={lang}
            quality={qualityMode}
            showOrbitals={showOrbitals}
            showParticles={showParticles}
            showCloud={showCloud}
            lifeEnabled={lifeEnabled}
            representation={representation}
            narrate={false}
            temperature={temperature / 100}
            onAtomClick={handleAtomClick}
            onSnapBond={(a, b) => { const ok = useMoleculeStore.getState().connect(a, b); if (ok) playSound("bond"); else reportBondFailed(); }}
            onQualityChange={setQuality}
            rendererRef={rendererRef}
          />
          {graph.atoms.length === 0 && (
            <div className="empty-stage">
              <p>{t("emptyBuilderHint", lang)}</p>
              <button className="primary" onClick={() => addFromPalette("O")}>{t("startWithO", lang)}</button>
            </div>
          )}
          <div className="stage-vignette" aria-hidden="true" />
          <div className="stage-tools">
            <button className={`chip small-chip ${showMeasure ? "active" : ""}`} aria-pressed={showMeasure} data-action="measure" onClick={() => setShowMeasure((value) => !value)}>{t("measureToggle", lang)}</button>
            <button className="chip small-chip" data-action="reset-view" onClick={() => rendererRef.current?.resetView?.()} aria-label={t("resetView", lang)}>{t("resetView", lang)}</button>
          </div>
          {measureData && (
            <aside className="measure-panel" aria-label={t("measureToggle", lang)}>
              <strong>{t("measureBondLabel", lang)}</strong>
              {measureData.lengths.length === 0 ? <span>—</span> : measureData.lengths.slice(0, 4).map((item) => <div key={item.key}><span dir="ltr">{item.label}</span>: <span dir="ltr">{item.value}</span></div>)}
              {measureData.angles.length > 0 && <><strong>{t("measureAngleLabel", lang)}</strong>{measureData.angles.slice(0, 3).map((item) => <div key={item.key}><span dir="ltr">{item.label}</span>: <span dir="ltr">{item.value}</span></div>)}</>}
              <span>{t("measureNote", lang)}</span>
            </aside>
          )}
          <p className="canvas-hint">{t("dragBondHint", lang)}</p>
        </section>
        <aside className="builder-side">
          <section className="panel-card">
            <h2>{t("palette", lang)}</h2>
            <label className="palette-search-row">
              <span className="sr-only">{t("paletteSearch", lang)}</span>
              <input className="search" type="search" value={paletteQuery} onChange={(event) => setPaletteQuery(event.target.value)}
                placeholder={t("paletteSearch", lang)} aria-label={t("paletteSearch", lang)} />
            </label>
            {recentAtoms.length > 0 && (
              <div className="recent-atoms" role="group" aria-label={t("recentAtomsTitle", lang)}>
                <span className="muted small">{t("recentAtomsTitle", lang)}</span>
                <div className="chips">
                  {recentAtoms.map((symbol) => {
                    const info = elementBySymbol(symbol);
                    return (
                      <button key={symbol} className="chip small-chip recent-atom" onClick={() => handlePaletteClick(symbol)}
                        aria-label={`${t("addRecentAtom", lang)} ${info?.name[lang] ?? symbol}`} title={info?.name[lang] ?? symbol}>
                        <span className="recent-atom-dot" style={{ background: info?.color ?? "#94a3b8" }} aria-hidden="true" />
                        <span dir="ltr">{symbol}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="template-row" role="group" aria-label={t("templatesTitle", lang)}>
              {templateCompounds.map((compound) => (
                <button key={compound.id} className="chip small-chip" onClick={() => loadTemplate(compound.formula)}>{compound.name[lang]} <span dir="ltr" className="muted">{isolateLtr(compound.formula)}</span></button>
              ))}
            </div>
            {filteredPalette.length === 0 ? (
              <p className="muted small">{t("noAtomsFound", lang)}</p>
            ) : (
              <div className="palette">
                {filteredPalette.map((symbol) => {
                  const info = elementBySymbol(symbol);
                  return (
                    <button key={symbol} className="atom-button" style={{ borderColor: `color-mix(in srgb, ${info?.color ?? "#94a3b8"} 42%, var(--border))` }}
                      onPointerDown={(event) => beginPaletteDrag(symbol, event)}
                      onClick={() => handlePaletteClick(symbol)}
                      aria-label={`${t("addAtom", lang)} ${info?.name[lang] ?? symbol}`} title={info?.name[lang] ?? symbol}>
                      <span className="atom-dot" style={{ background: info?.color ?? "#94a3b8" }}>{symbol}</span>
                      <span className="atom-name">{info?.name[lang] ?? symbol}</span>
                    </button>
                  );
                })}
              </div>
            )}
            <p className="muted small">{t("dragAtomHint", lang)}</p>
          </section>
          <section className={`panel-card status-card ${bondError ? "bond-shake" : ""}`}>
            <h2>{t("valence", lang)}</h2>
            {shownStatus ? (
              <p className={`valence-message ${shownStatus.satisfied ? "ok" : shownStatus.over ? "danger" : "warn"}`}>{shownStatus.message[lang]}</p>
            ) : <p className="muted">{t("emptyBuilderHint", lang)}</p>}
            {graph.atoms.length > 0 && (
              <div className="valence-meter-wrap">
                <div className="valence-meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={meterPercent} aria-label={t("valenceMeter", lang)}>
                  <span style={{ width: `${meterPercent}%` }} />
                </div>
                <span className="muted small" dir="ltr">{meterPercent}%</span>
              </div>
            )}
            {graph.atoms.length > 0 && (
              <div className="charge-legend" aria-label={t("chargeLegendPositive", lang)}>
                <span className="legend-item"><span className="halo-dot halo-positive" aria-hidden="true">+</span>{t("chargeLegendPositive", lang)}</span>
                <span className="legend-item"><span className="halo-dot halo-negative" aria-hidden="true">−</span>{t("chargeLegendNegative", lang)}</span>
              </div>
            )}
            {graph.atoms.length > 0 && (
              <dl className="mini-stats">
                <div><dt>{t("formula", lang)}</dt><dd dir="ltr" className="formula-tokens">{formulaTokenList.map((token) => (
                  <span key={`${formula}-${token.key}`} className="formula-token">{token.symbol}{token.count && <sub>{token.count}</sub>}</span>
                ))}</dd></div>
                <div><dt>{t("molarMass", lang)}</dt><dd>{isolateLtr(`${formatNumber(mass, lang, 2)} g/mol`)}</dd></div>
                {geometry && <div><dt>{t("geometryTitle", lang)}</dt><dd>{t(`geometry_${geometry.key}` as StringKey, lang)}</dd></div>}
              </dl>
            )}
            {geometry && <p className="muted small">{t("geometryHint", lang)}</p>}
            {selectedAtom !== null && graph.atoms[selectedAtom] && (
              <div className="selected-info">
                <p>{t("selectedAtom", lang)}: <strong>{isolateLtr(graph.atoms[selectedAtom].element)}</strong> · #{formatNumber(selectedAtom + 1, lang)}</p>
                <div className="row-actions">
                  <button className={`chip ${bondMode ? "active" : ""}`} onClick={() => setBondMode((value) => !value)} aria-pressed={bondMode}>{t("bondMode", lang)}</button>
                  <button className="chip" onClick={() => addFromPalette(graph.atoms[selectedAtom].element)}>{t("duplicateAtom", lang)}</button>
                  <button className="chip danger-chip" onClick={() => { removeAtom(selectedAtom); playSound("break"); }}>{t("removeAtom", lang)}</button>
                </div>
                <div className="charge-row">
                  <span className="muted small">{t("chargeLabel", lang)}: <strong dir="ltr">{formatNumber(graph.atoms[selectedAtom].charge ?? 0, lang)}</strong></span>
                  <div className="segmented" role="group" aria-label={t("chargeLabel", lang)}>
                    {[-2, -1, 0, 1, 2].map((value) => (
                      <button key={value} className={(graph.atoms[selectedAtom].charge ?? 0) === value ? "active" : ""} aria-pressed={(graph.atoms[selectedAtom].charge ?? 0) === value}
                        onClick={() => setAtomCharge(selectedAtom, value)}>{value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : "0"}</button>
                    ))}
                  </div>
                </div>
                {graph.atoms.length >= 2 && (
                  <div className="keyboard-connect">
                    <label><span>{t("connectTo", lang)}</span>
                      <select value="" onChange={(event) => { const other = Number.parseInt(event.target.value, 10); if (!Number.isNaN(other)) connect(selectedAtom, other); event.target.value = ""; }}>
                        <option value="">—</option>
                        {graph.atoms.map((atom, index) => index === selectedAtom ? null : <option key={index} value={index}>#{index + 1} {atom.element}</option>)}
                      </select>
                    </label>
                  </div>
                )}
              </div>
            )}
            {selectedAtom === null && graph.atoms.length > 1 && (
              <div className="keyboard-connect">
                <label><span>{t("connectAtoms", lang)}</span>
                  <ConnectPair lang={lang} atoms={graph.atoms.map((a) => a.element)} onConnect={connect} />
                </label>
              </div>
            )}
          </section>
          <section className="panel-card compound-card">
            {celebrate && recognition && (
              <div className="celebration-banner celebrate" role="status">🎉 {t("compoundDiscovered", lang).replace("{name}", celebrate)}</div>
            )}
            {recognition ? (
              <>
                <span className={`match-badge ${recognition.match}`}>{t(recognition.match === "structure" ? "structureMatch" : "formulaMatch", lang)}</span>
                <h2>{recognition.compound.name[lang]}</h2>
                <p className="formula-line" dir="ltr">{isolateLtr(recognition.compound.formula)}</p>
                {recognition.formulaMatches && recognition.formulaMatches.length > 1 && (
                  <div className="ambiguity-box" role="note">
                    <strong>{t("ambiguousFormulaTitle", lang)}:</strong>{" "}
                    {recognition.formulaMatches.map((item) => item.name[lang]).join(" · ")}
                    <p className="muted small">{t("ambiguousFormulaHint", lang)}</p>
                  </div>
                )}
                <p className="muted small">{compoundCategoryLabels[recognition.compound.category]?.[lang] ?? recognition.compound.category}</p>
                {Object.keys(recognition.compound.properties).length > 0 && (
                  <div className="compound-props">
                    <h3>{t("properties", lang)}</h3>
                    {Object.entries(recognition.compound.properties).map(([key, value]) => {
                      const labelKey = PROPERTY_KEYS[key];
                      return <p key={key} className="small"><strong>{labelKey ? t(labelKey, lang) : key}:</strong> {value[lang]}</p>;
                    })}
                  </div>
                )}
                {recognition.compound.uses.length > 0 && (
                  <div className="compound-props"><h3>{t("uses", lang)}</h3>
                    <ul className="compact-list">{recognition.compound.uses.map((use, index) => <li key={index}>{use[lang]}</li>)}</ul>
                  </div>
                )}
                {recognition.compound.hazards.length > 0 && (
                  <div className="compound-props hazard-box"><h3>{t("hazards", lang)}</h3>
                    <ul className="compact-list">{recognition.compound.hazards.map((hazard, index) => <li key={index}>{hazard[lang]}</li>)}</ul>
                  </div>
                )}
                <p className="detail-fact small">{recognition.compound.funFact[lang]}</p>
                {recognition.compound.sourceNote && <p className="muted small"><strong>{t("sourceNote", lang)}:</strong> {recognition.compound.sourceNote[lang]}</p>}
              </>
            ) : graph.atoms.length > 0 ? (
              statuses.some((status) => status.over) ? (
                <ErrorState
                  title={t("invalidMoleculeTitle", lang)}
                  message={t("invalidMoleculeHint", lang)}
                  action={<button className="chip" onClick={undo} disabled={history.length === 0}>{t("undo", lang)}</button>}
                />
              ) : (
                <><h2>{isolateLtr(formula)}</h2><p className="muted small">{t("notInDatabase", lang)}</p><p className="muted small">{t("notInDatabaseHint", lang)}</p></>
              )
            ) : (
              <><h2>{t("compoundCard", lang)}</h2><p className="muted small">{t("emptyBuilderHint", lang)}</p></>
            )}
            {graph.atoms.length > 0 && (
              <details className="advanced explanation-block">
                <summary>{t("whyThisResult", lang)}</summary>
                <p className="muted small">{explainStructure(graph, recognition, lang)}</p>
              </details>
            )}
            {recognition && (() => {
              const bridge = everydayBridgeFor(recognition.compound.id);
              if (!bridge) return null;
              return (
                <div className="everyday-card">
                  <h3>{t("whereYouSeeIt", lang)}</h3>
                  <p className="small">{bridge.where[lang]}</p>
                  <p className="muted small">{bridge.example[lang]}</p>
                  {onNavigate && (
                    <div className="row-actions">
                      <button className="chip small-chip" onClick={() => onNavigate("quests")}>{t("seeInMissions", lang)}</button>
                      <button className="chip small-chip" onClick={() => onNavigate("gallery")}>{t("seeInGallery", lang)}</button>
                    </div>
                  )}
                </div>
              );
            })()}
            <div className="builder-actions">
              <button className="primary save-button" onClick={handleSave} disabled={graph.atoms.length === 0}>{t("saveToGallery", lang)}</button>
              <button className="chip" onClick={() => void handleShare()} disabled={graph.atoms.length === 0}>{t("shareCard", lang)}</button>
            </div>
            <details className="advanced export-import">
              <summary>{t("exportImportTitle", lang)}</summary>
              <div className="builder-actions">
                <button className="chip small-chip" onClick={handleExportJson} disabled={graph.atoms.length === 0}>{t("exportJson", lang)}</button>
                <button className="chip small-chip" onClick={() => fileRef.current?.click()}>{t("importJson", lang)}</button>
                <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void handleImportJson(file); event.target.value = ""; }} />
              </div>
            </details>
          </section>
          {graph.bonds.length > 0 && (
            <details className="panel-card bond-list-card">
              <summary>{t("bondsList", lang)}</summary>
              <div className="bond-list">
                {graph.bonds.map((bond, index) => {
                  const atomA = graph.atoms[bond.a]; const atomB = graph.atoms[bond.b];
                  if (!atomA || !atomB) return null;
                  const label = `${atomA.element}–${atomB.element}`;
                  return (
                    <div key={`${bond.a}-${bond.b}-${index}`} className="bond-row">
                      <span dir="ltr" className="bond-label">{isolateLtr(label)}</span>
                      <div className="segmented" role="group" aria-label={`${t("newBondOrder", lang)} ${label}`}>
                        {([1, 2, 3] as BondOrder[]).map((order) => (
                          <button key={order} className={bond.order === order ? "active" : ""} aria-pressed={bond.order === order}
                            onClick={() => changeBondOrder(bond.a, bond.b, order)}>
                            {order === 1 ? t("singleBond", lang) : order === 2 ? t("doubleBond", lang) : t("tripleBond", lang)}
                          </button>
                        ))}
                      </div>
                      <button className="chip small-chip danger-chip" onClick={() => removeBond(bond.a, bond.b)} aria-label={`${t("removeBond", lang)} ${label}`}>{t("removeBond", lang)}</button>
                    </div>
                  );
                })}
              </div>
            </details>
          )}
          <details className="panel-card advanced">
            <summary>{t("advanced", lang)}</summary>
            <div className="bond-order-row">
              <span>{t("quality", lang)}</span>
              <div className="segmented quality-select" role="group" aria-label={t("quality", lang)}>
                {["auto", "low", "medium", "high", "ultra"].map((option) => (
                  <button key={option} className={qualityMode === option ? "active" : ""} onClick={() => changeQuality(option)} aria-pressed={qualityMode === option}>
                    {option === "auto" ? t("autoQuality", lang) : t(TIER_KEYS[option] ?? "tierBalanced", lang)}
                  </button>
                ))}
              </div>
            </div>
            <div className="bond-order-row">
              <span>{t("visualEffects", lang)}</span>
              <div className="row-actions">
                <button className={`chip ${showOrbitals ? "active" : ""}`} aria-pressed={showOrbitals} onClick={() => toggleOrbitals(!showOrbitals)}>{t("orbitalsToggle", lang)}</button>
                <button className={`chip ${showParticles ? "active" : ""}`} aria-pressed={showParticles} onClick={() => toggleParticles(!showParticles)}>{t("particlesToggle", lang)}</button>
                <button className={`chip ${showCloud ? "active" : ""}`} aria-pressed={showCloud} onClick={() => toggleCloud(!showCloud)}>{t("orbitalCloudToggle", lang)}</button>
                <button className={`chip ${lifeEnabled ? "active" : ""}`} aria-pressed={lifeEnabled} onClick={() => toggleLife(!lifeEnabled)}>{t("livingAtoms", lang)}</button>
              </div>
            </div>
            <div className="bond-order-row">
              <span>{t("modelStyle", lang)}</span>
              <div className="segmented" role="group" aria-label={t("modelStyle", lang)}>
                {(["ball-stick", "space-filling", "stick"] as const).map((mode) => (
                  <button key={mode} className={representation === mode ? "active" : ""} aria-pressed={representation === mode} onClick={() => setRepresentation(mode)}>
                    {t(mode === "ball-stick" ? "styleBallStick" : mode === "space-filling" ? "styleSpaceFilling" : "styleStick", lang)}
                  </button>
                ))}
              </div>
            </div>
            <label className="slider-row">
              <span>{t("motionEnergy", lang)}: <strong>{formatNumber(temperature, lang)}%</strong></span>
              <input type="range" min={0} max={100} step={5} value={temperature} onChange={(event) => setTemperature(Number(event.target.value))} aria-label={t("motionEnergy", lang)} />
            </label>
            <p className="muted small">{t("motionEnergyHint", lang)}</p>
            <div className="bond-order-row">
              <span>{t("newBondOrder", lang)}</span>
              <div className="segmented" role="group" aria-label={t("newBondOrder", lang)}>
                {([1, 2, 3] as BondOrder[]).map((order) => (
                  <button key={order} className={bondOrder === order ? "active" : ""} onClick={() => setBondOrderChoice(order)} aria-pressed={bondOrder === order}>
                    {order === 1 ? t("singleBond", lang) : order === 2 ? t("doubleBond", lang) : t("tripleBond", lang)}
                  </button>
                ))}
              </div>
            </div>
          </details>
          <div className="builder-actions">
            <button className="chip" onClick={undo} disabled={history.length === 0}>{t("undo", lang)}</button>
            <button className="chip" onClick={redo} disabled={future.length === 0}>{t("redo", lang)}</button>
            <button className="chip" onClick={tidyLayout} disabled={graph.atoms.length < 2} title={t("tidyHint", lang)}>{t("tidyLayout", lang)}</button>
            <button className="chip" onClick={() => { if (graph.atoms.length > 0) setClearOpen(true); }} disabled={graph.atoms.length === 0}>{t("reset", lang)}</button>
          </div>
        </aside>
      </div>
      {dragGhost && (() => {
        const ghostInfo = elementBySymbol(dragGhost.symbol);
        return (
          <span className="palette-drag-ghost" aria-hidden="true" style={{ left: dragGhost.x + 12, top: dragGhost.y + 12, background: ghostInfo?.color ?? "#94a3b8" }}>
            {dragGhost.symbol}
          </span>
        );
      })()}
      <ConfirmDialog
        open={clearOpen}
        lang={lang}
        title={t("clearConfirmTitle", lang)}
        body={t("clearConfirmBody", lang)}
        confirmLabel={t("reset", lang)}
        danger
        onConfirm={() => { clear(); setClearOpen(false); }}
        onCancel={() => setClearOpen(false)}
      />
    </main>
  );
}
function ConnectPair({ lang, atoms, onConnect }: { lang: Lang; atoms: string[]; onConnect: (a: number, b: number) => boolean; }) {
  const [a, setA] = useState(""); const [b, setB] = useState("");
  return (
    <span className="pair-select">
      <select value={a} onChange={(event) => setA(event.target.value)} aria-label={t("firstAtom", lang)}>
        <option value="">1</option>{atoms.map((element, index) => <option key={index} value={index}>#{index + 1} {element}</option>)}
      </select>
      <select value={b} onChange={(event) => setB(event.target.value)} aria-label={t("secondAtom", lang)}>
        <option value="">2</option>{atoms.map((element, index) => <option key={index} value={index}>#{index + 1} {element}</option>)}
      </select>
      <button className="chip" disabled={a === "" || b === "" || a === b} onClick={() => {
        const first = Number.parseInt(a, 10); const second = Number.parseInt(b, 10);
        if (!Number.isNaN(first) && !Number.isNaN(second)) onConnect(first, second);
      }}>{t("bond", lang)}</button>
    </span>
  );
}
