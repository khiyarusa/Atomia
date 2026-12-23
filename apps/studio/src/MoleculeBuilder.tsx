import { useEffect, useMemo, useRef, useState } from "react";
import { checkValence, formulaOfGraph, molarMassOfGraph, moleculeGeometry, type BondOrder, type MoleculeGraph } from "@atomia/chem";
import { compoundCategoryLabels, elementBySymbol, recognizeCompound } from "@atomia/data";
import { layoutMolecule, type MoleculeRenderer, type MoleculeVisual, type Vec3 } from "@atomia/render";
import { createMoleculeRenderer } from "@atomia/render/renderer";
import { formatNumber, isolateLtr, t, type Lang, type StringKey } from "@atomia/ui";
import { saveToGallery } from "./gallery";
import { builderDiscovered, markBuilderDiscovered } from "./modeProgress";
import { downloadGalleryJson, downloadShareCardPng, parseGalleryJson } from "./share";
import { useMoleculeStore } from "./store";
import { clearBuilderAutosave, loadBuilderAutosave, saveBuilderAutosave } from "./builderAutosave";
import { playSound } from "./sounds";
import { ErrorState } from "./Feedback";
import { pushToast } from "./toast";
import { GuidedHint } from "./GuidedHint";
const PALETTE = ["H", "C", "N", "O", "Na", "Cl", "S", "P", "F", "Ca", "Fe", "Mg", "K", "Cu", "Zn", "Ag", "He", "Ne", "Ar", "I"];
const PROPERTY_KEYS: Record<string, StringKey> = { state: "propState", melting: "propMelting", boiling: "propBoiling", odor: "propOdor" };
const TIER_KEYS: Record<string, StringKey> = { low: "tierLite", medium: "tierBalanced", high: "tierHigh", ultra: "tierUltra" };
const VALENCE_ELECTRONS: Record<string, number> = {
  H: 1, He: 2, B: 3, C: 4, N: 5, O: 6, F: 7, Ne: 8, Si: 4, P: 5, S: 6, Cl: 7, Ar: 8,
  Br: 7, Kr: 8, I: 7, Xe: 8, Se: 6, As: 5, Te: 6
};
export function MoleculeBuilder({ lang, tutorial = false, onTutorialComplete }: { lang: Lang; tutorial?: boolean; onTutorialComplete?: () => void }) {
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
  const [showOrbitals, setShowOrbitals] = useState(true);
  const [showParticles, setShowParticles] = useState(true);
  const [showCloud, setShowCloud] = useState(false);
  const [lifeEnabled, setLifeEnabled] = useState<boolean>(() => {
    try { return localStorage.getItem("atomia.life") !== "off"; } catch { return true; }
  });
  const [temperature, setTemperature] = useState(45);
  const [bondError, setBondError] = useState(false);
  const shakeTimer = useRef<number | null>(null);
  const [renderMode, setRenderMode] = useState<"3d" | "2d">("3d");
  const [fallbackReason, setFallbackReason] = useState<"unsupported" | "lost" | null>(null);
  const [discoveredCount, setDiscoveredCount] = useState<number>(() => builderDiscovered().length);
  const containerRef = useRef<HTMLDivElement>(null);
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
  useEffect(() => {
    if (renderMode !== "3d") return;
    const container = containerRef.current; if (!container) return;
    const reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: MoleculeRenderer | null = null;
    try {
      renderer = createMoleculeRenderer(container, {
        reducedMotion, onQualityChange: setQuality,
        onAtomClick: handleAtomClick,
        onSnapBond: (a, b) => { const ok = useMoleculeStore.getState().connect(a, b); if (ok) playSound("bond"); else reportBondFailed(); },
        onContextLost: () => { setFallbackReason("lost"); setRenderMode("2d"); }
      });
    } catch {
      setFallbackReason("unsupported");
      setRenderMode("2d");
      return;
    }
    rendererRef.current = renderer;
    renderer.setSelected(useMoleculeStore.getState().selectedAtom);
    if (showCloud) renderer.setCloud(true);
    renderer.setLife?.(lifeEnabled);
    renderer.setTemperature?.(temperature / 100);
    if (qualityMode !== "auto" && ["low", "medium", "high", "ultra"].includes(qualityMode)) renderer.setQuality(qualityMode as "low" | "medium" | "high" | "ultra", true);
    return () => { renderer?.dispose(); rendererRef.current = null; };
  }, [renderMode]);
  useEffect(() => { rendererRef.current?.setMolecule(visual); }, [visual]);
  useEffect(() => { rendererRef.current?.setSelected(selectedAtom); }, [selectedAtom]);
  useEffect(() => { rendererRef.current?.setLife?.(lifeEnabled); }, [lifeEnabled]);
  useEffect(() => { rendererRef.current?.setTemperature?.(temperature / 100); }, [temperature]);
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
    const renderer = rendererRef.current; if (!renderer) return;
    if (value === "auto") renderer.setQuality(renderer.getQuality() as "low" | "medium" | "high" | "ultra", false);
    else if (["low", "medium", "high", "ultra"].includes(value)) renderer.setQuality(value as "low" | "medium" | "high" | "ultra", true);
  }
  function toggleOrbitals(next: boolean) { setShowOrbitals(next); rendererRef.current?.setOrbitals?.(next); }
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
        <section className="stage-panel" aria-label={t("builderTitle", lang)}>
          <div className="lab-ambience" aria-hidden="true"><span className="glassware glassware-1" /><span className="glassware glassware-2" /></div>
          {renderMode === "3d"
            ? <div ref={containerRef} className="molecule-canvas" dir="ltr" />
            : <SchematicMolecule graph={graph} positions={layout.positions} selectedAtom={selectedAtom} onAtomClick={handleAtomClick} lang={lang} />}
          {renderMode === "2d" && (
            <div className="fallback-banner" role="status">
              <strong>{fallbackReason === "lost" ? t("webglContextLost", lang) : t("webglFallbackTitle", lang)}</strong>
              {fallbackReason !== "lost" && <span>{t("webglFallbackBody", lang)}</span>}
              {fallbackReason === "lost" && (
                <button className="chip small-chip" onClick={() => { setFallbackReason(null); setRenderMode("3d"); }}>{t("retry3d", lang)}</button>
              )}
            </div>
          )}
          {graph.atoms.length === 0 && (
            <div className="empty-stage">
              <p>{t("emptyBuilderHint", lang)}</p>
              <button className="primary" onClick={() => { useMoleculeStore.getState().addAtom("O"); playSound("pop"); }}>{t("startWithO", lang)}</button>
            </div>
          )}
          <div className="stage-vignette" aria-hidden="true" />
          <div className="stage-tools">
            <button className="chip small-chip" data-action="reset-view" onClick={() => rendererRef.current?.resetView?.()} aria-label={t("resetView", lang)}>{t("resetView", lang)}</button>
          </div>
          <p className="canvas-hint">{t("dragBondHint", lang)}</p>
        </section>
        <aside className="builder-side">
          <section className="panel-card">
            <h2>{t("palette", lang)}</h2>
            <div className="palette">
              {PALETTE.map((symbol) => {
                const info = elementBySymbol(symbol);
                return (
                  <button key={symbol} className="atom-button" onClick={() => { addAtom(symbol); playSound("pop"); }}
                    aria-label={`${t("addAtom", lang)} ${info?.name[lang] ?? symbol}`} title={info?.name[lang] ?? symbol}>
                    <span className="atom-dot" style={{ background: info?.color ?? "#94a3b8" }}>{symbol}</span>
                    <span className="atom-name">{info?.name[lang] ?? symbol}</span>
                  </button>
                );
              })}
            </div>
          </section>
          <section className={`panel-card status-card ${bondError ? "bond-shake" : ""}`}>
            <h2>{t("valence", lang)}</h2>
            {shownStatus ? (
              <p className={`valence-message ${shownStatus.satisfied ? "ok" : shownStatus.over ? "danger" : "warn"}`}>{shownStatus.message[lang]}</p>
            ) : <p className="muted">{t("emptyBuilderHint", lang)}</p>}
            {graph.atoms.length > 0 && (
              <dl className="mini-stats">
                <div><dt>{t("formula", lang)}</dt><dd dir="ltr">{formula}</dd></div>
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
            <div className="builder-actions">
              <button className="primary save-button" onClick={handleSave} disabled={graph.atoms.length === 0}>{t("saveToGallery", lang)}</button>
              <button className="chip" onClick={() => void handleShare()} disabled={graph.atoms.length === 0}>{t("shareCard", lang)}</button>
            </div>
            <div className="builder-actions">
              <button className="chip small-chip" onClick={handleExportJson} disabled={graph.atoms.length === 0}>{t("exportJson", lang)}</button>
              <button className="chip small-chip" onClick={() => fileRef.current?.click()}>{t("importJson", lang)}</button>
              <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void handleImportJson(file); event.target.value = ""; }} />
            </div>
          </section>
          {graph.bonds.length > 0 && (
            <section className="panel-card bond-list-card">
              <h2>{t("bondsList", lang)}</h2>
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
            </section>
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
            <button className="chip" onClick={clear} disabled={graph.atoms.length === 0}>{t("reset", lang)}</button>
          </div>
        </aside>
      </div>
    </main>
  );
}
function SchematicMolecule({ graph, positions, selectedAtom, onAtomClick, lang }: {
  graph: MoleculeGraph; positions: Vec3[]; selectedAtom: number | null;
  onAtomClick: (index: number) => void; lang: Lang;
}) {
  const width = 560; const height = 360;
  let maxRadius = 1;
  for (const pos of positions) maxRadius = Math.max(maxRadius, Math.hypot(pos[0], pos[1], pos[2]));
  const scale = Math.min(120, 150 / maxRadius);
  const project = (index: number) => {
    const pos = positions[index] ?? [0, 0, 0];
    return { x: width / 2 + pos[0] * scale, y: height / 2 - pos[1] * scale };
  };
  return (
    <div className="schematic-wrap" dir="ltr" role="img" aria-label={t("schematicLabel", lang)}>
      <svg viewBox={`0 0 ${width} ${height}`} className="schematic-svg">
        {graph.bonds.map((bond, bondIndex) => {
          const a = project(bond.a); const b = project(bond.b);
          const dx = b.x - a.x; const dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len; const ny = dx / len;
          const count = bond.aromatic ? 2 : bond.order;
          const lines = [];
          for (let k = 0; k < count; k++) {
            const offset = (k - (count - 1) / 2) * 7;
            lines.push(<line key={`${bondIndex}-${k}`} x1={a.x + nx * offset} y1={a.y + ny * offset} x2={b.x + nx * offset} y2={b.y + ny * offset} className="schematic-bond" />);
          }
          return lines;
        })}
        {graph.atoms.map((atom, index) => {
          const p = project(index);
          const info = elementBySymbol(atom.element);
          const color = info?.color ?? "#94a3b8";
          return (
            <g key={index} className={`schematic-atom ${selectedAtom === index ? "selected" : ""}`} onClick={() => onAtomClick(index)} role="button" tabIndex={0} aria-label={info?.name[lang] ?? atom.element} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onAtomClick(index); } }}>
              <circle cx={p.x} cy={p.y} r={18} fill={color} stroke={selectedAtom === index ? "#38bdf8" : "rgba(148,163,184,0.8)"} strokeWidth={selectedAtom === index ? 4 : 1.5} />
              <text x={p.x} y={p.y + 4} textAnchor="middle" className="schematic-symbol">{atom.element}</text>
            </g>
          );
        })}
      </svg>
    </div>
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
