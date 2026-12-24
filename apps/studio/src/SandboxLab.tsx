import { useEffect, useRef, useState } from "react";
import { elementBySymbol } from "@atomia/data";
import {
  addSandboxParticle, createSandbox, crystallizeSandbox, electrolyzeSandbox, evaporateSandbox,
  exciteSandbox, filterSandbox, hasBondBetweenElements, particleRadius, pourSandbox,
  removeLastSandboxParticle, resetSandboxState, restoreSandboxSnapshot, SANDBOX_CONTAINERS,
  SANDBOX_MAX_PARTICLES, sandboxAverageSpeed, sandboxBounds, sandboxComposition,
  sandboxQualityLevel, setSandboxContainer, shakeSandbox, snapshotSandbox, stepSandbox,
  stirSandbox, type SandboxContainer, type SandboxSnapshot, type SandboxState
} from "@atomia/render";
import { formatNumber, isolateLtr, t, type Lang, type StringKey } from "@atomia/ui";
import { analyzeSandboxSnapshot, toyPhEstimate, type ExperimentAnalysis } from "./experimentAnalysis";
import {
  loadAutosave, loadSlots, makeSlot, parseExperimentFile, saveAutosave, saveSlots,
  serializeExperimentFile, type ExperimentPayload, type SandboxSlot
} from "./experimentFile";
import { markSandboxSolved, sandboxSolved } from "./modeProgress";
import { playSound } from "./sounds";
import { pushToast } from "./toast";
import { GuidedHint } from "./GuidedHint";
import { isWeakDevice, preferredQuality } from "./MoleculeScene";
import { reportCensus } from "./sceneCensus";
import { createSandboxRenderer, type SandboxRenderer } from "@atomia/render/lab-renderer";

const ADDABLE = ["H", "C", "N", "O", "Cl", "Na", "S", "Mg", "Fe", "Cu", "He", "Ar"];
const TOOLS: Array<{ id: string; key: StringKey }> = [
  { id: "heat", key: "tool_heat" }, { id: "cool", key: "tool_cool" },
  { id: "stir", key: "tool_stir" }, { id: "shake", key: "tool_shake" },
  { id: "pressUp", key: "tool_pressUp" }, { id: "pressDown", key: "tool_pressDown" },
  { id: "light", key: "tool_light" }, { id: "electricity", key: "tool_electricity" },
  { id: "catalyst", key: "tool_catalyst" }, { id: "filter", key: "tool_filter" },
  { id: "evaporate", key: "tool_evaporate" }, { id: "crystallize", key: "tool_crystallize" }
];
const CONTAINER_KEYS: Record<SandboxContainer, StringKey> = {
  beaker: "container_beaker", flask: "container_flask", tube: "container_tube", petri: "container_petri"
};
interface TimelineEntry { snapshot: SandboxSnapshot; heat: number; gravity: number; }

export function SandboxLab({ lang }: { lang: Lang }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<SandboxRenderer | null>(null);
  const [renderFailed, setRenderFailed] = useState(false);
  const [renderRetryKey, setRenderRetryKey] = useState(0);
  const stateRef = useRef<SandboxState | null>(null);
  const paramsRef = useRef({ heat: 0.25, gravity: 0.15 });
  const pausedRef = useRef(false);
  const dirtyRef = useRef(true);
  const viewRef = useRef({ magnifier: false });
  const historyRef = useRef<TimelineEntry[]>([]);
  const futureRef = useRef<TimelineEntry[]>([]);
  const lastParamPushRef = useRef(0);
  const nameRef = useRef("");
  const [heat, setHeat] = useState(0.25);
  const [gravity, setGravity] = useState(0.15);
  const [pressure, setPressure] = useState(1);
  const [container, setContainer] = useState<SandboxContainer>("beaker");
  const [catalyst, setCatalyst] = useState(false);
  const [magnifier, setMagnifier] = useState(false);
  const [trails, setTrails] = useState<boolean>(() => preferredQuality() !== "low" && !isWeakDevice());
  const [paused, setPaused] = useState(false);
  const [stats, setStats] = useState<{ particles: number; bonds: number; speed: number; counts: Record<string, number> }>({ particles: 0, bonds: 0, speed: 0, counts: {} });
  const [elapsedMs, setElapsedMs] = useState(0);
  const [analysis, setAnalysis] = useState<ExperimentAnalysis | null>(null);
  const [solved, setSolved] = useState<string[]>(() => sandboxSolved());
  const [timeline, setTimeline] = useState({ undo: 0, redo: 0 });
  const [filterElement, setFilterElement] = useState("Cl");
  const [pourElement, setPourElement] = useState("H");
  const [experimentName, setExperimentName] = useState(() => loadAutosave()?.name ?? "");
  const [slots, setSlots] = useState<SandboxSlot[]>(() => loadSlots());
  const [lastDeletedSlot, setLastDeletedSlot] = useState<SandboxSlot | null>(null);
  const [renameSlotId, setRenameSlotId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  paramsRef.current = { heat, gravity };
  pausedRef.current = paused;
  viewRef.current = { magnifier };
  nameRef.current = experimentName;

  function currentEntry(): TimelineEntry | null {
    const state = stateRef.current;
    if (!state) return null;
    return { snapshot: snapshotSandbox(state), heat: paramsRef.current.heat, gravity: paramsRef.current.gravity };
  }
  function syncTimeline() { setTimeline({ undo: historyRef.current.length, redo: futureRef.current.length }); }
  function pushHistory() {
    const entry = currentEntry();
    if (!entry) return;
    historyRef.current.push(entry);
    futureRef.current = [];
    syncTimeline();
  }
  function pushParamHistory() {
    const now = Date.now();
    if (now - lastParamPushRef.current > 550) { pushHistory(); lastParamPushRef.current = now; }
  }
  function refreshStats() {
    const state = stateRef.current;
    if (!state) return;
    dirtyRef.current = true;
    setStats({ particles: state.particles.length, bonds: state.bonds.length, speed: sandboxAverageSpeed(state), counts: sandboxComposition(state) });
  }
  function applyEntry(entry: TimelineEntry) {
    const state = stateRef.current;
    if (!state) return;
    restoreSandboxSnapshot(state, entry.snapshot);
    paramsRef.current = { heat: entry.heat, gravity: entry.gravity };
    setHeat(entry.heat); setGravity(entry.gravity);
    setPressure(state.pressure ?? 1);
    setCatalyst(Boolean(state.catalyst));
    setContainer(state.container ?? "beaker");
    refreshStats();
  }
  function undo() {
    const state = stateRef.current;
    if (!state) return;
    const previous = historyRef.current.pop();
    if (!previous) return;
    const current = currentEntry();
    if (current) futureRef.current.unshift(current);
    applyEntry(previous);
    syncTimeline();
  }
  function redo() {
    const state = stateRef.current;
    if (!state) return;
    const next = futureRef.current.shift();
    if (!next) return;
    const current = currentEntry();
    if (current) historyRef.current.push(current);
    applyEntry(next);
    syncTimeline();
  }
  function buildPayload(name = nameRef.current || t("experimentNameDefault", lang)): ExperimentPayload | null {
    const state = stateRef.current;
    if (!state) return null;
    return {
      name: name.trim().slice(0, 80) || t("experimentNameDefault", lang),
      savedAt: Date.now(),
      snapshot: snapshotSandbox(state),
      heat: paramsRef.current.heat,
      gravity: paramsRef.current.gravity
    };
  }
  function applyPayload(payload: ExperimentPayload) {
    applyEntry({ snapshot: payload.snapshot, heat: payload.heat, gravity: payload.gravity });
    setExperimentName(payload.name);
  }

  useEffect(() => {
    const container = containerRef.current; if (!container) return;
    const reduced = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const initialWidth = container.clientWidth || 640;
    const initialHeight = container.clientHeight || 420;
    const state = createSandbox(initialWidth, initialHeight, 54, 2024);
    stateRef.current = state;
    const saved = loadAutosave();
    if (saved && saved.snapshot.particles.length > 0) {
      applyPayload(saved);
      if (!reduced) pushToast(t("experimentRestored", lang), "info");
    }
    if (reduced) setPaused(true);
    refreshStats();
    setAnalysis(analyzeSandboxSnapshot(snapshotSandbox(state)));
    let renderer: SandboxRenderer | null = null;
    try {
      const preference = preferredQuality();
      renderer = createSandboxRenderer(container, {
        reducedMotion: reduced,
        quality: preference === "auto" ? undefined : preference as "low" | "medium" | "high" | "ultra",
        trails,
        onContextLost: () => setRenderFailed(true)
      });
      rendererRef.current = renderer;
      renderer.setTrails?.(trails);
      setRenderFailed(false);
    } catch { setRenderFailed(true); }
    let last = performance.now(); let lastStats = 0; let lastAnalysis = 0; let raf = 0;
    let elapsedAcc = 0;
    let onScreen = true;
    const observer = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((entries) => { onScreen = entries[0]?.isIntersecting ?? true; if (onScreen) dirtyRef.current = true; })
      : null;
    if (observer) observer.observe(container);
    function loop(now: number) {
      // Stage 47 — visibility-aware idle loop: skip work when the tab or canvas is hidden.
      const hidden = typeof document !== "undefined" && document.hidden;
      if (hidden || !onScreen) {
        last = now;
        raf = requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!pausedRef.current) { stepSandbox(state, dt, paramsRef.current); elapsedAcc += dt * 1000; dirtyRef.current = true; }
      if (rendererRef.current && (!pausedRef.current || dirtyRef.current)) {
        try { rendererRef.current.render(state); } catch { setRenderFailed(true); }
        dirtyRef.current = false;
      }
      if (now - lastStats > 250) {
        lastStats = now;
        setStats({ particles: state.particles.length, bonds: state.bonds.length, speed: sandboxAverageSpeed(state), counts: sandboxComposition(state) });
        setElapsedMs(Math.round(elapsedAcc));
        const achieved: string[] = [];
        if (hasBondBetweenElements(state, "H", "H")) achieved.push("H2");
        if (hasBondBetweenElements(state, "Na", "Cl")) achieved.push("salt");
        if (paramsRef.current.heat < 0.3 && state.bonds.length >= 7) achieved.push("cold");
        if (achieved.length > 0) setSolved((prev) => {
          let next = prev;
          for (const goal of achieved) next = markSandboxSolved(goal);
          return next.length === prev.length ? prev : [...next];
        });
      }
      if (now - lastAnalysis > 500) {
        lastAnalysis = now;
        setAnalysis(analyzeSandboxSnapshot(snapshotSandbox(state)));
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    function resize() {
      if (!containerRef.current) return;
      const width = containerRef.current.clientWidth || 640;
      const height = containerRef.current.clientHeight || 420;
      state.width = width; state.height = height;
      rendererRef.current?.resize();
      dirtyRef.current = true;
    }
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      observer?.disconnect();
      rendererRef.current = null;
      renderer?.dispose();
    };
  }, [renderRetryKey]);

  useEffect(() => {
    rendererRef.current?.setTrails?.(trails);
    dirtyRef.current = true;
  }, [trails]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const state = stateRef.current; if (!state) return;
      const payload = buildPayload();
      if (payload) saveAutosave(payload);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [lang]);

  function addAtom(element: string) {
    const state = stateRef.current;
    if (!state) return;
    if (state.particles.length >= SANDBOX_MAX_PARTICLES) {
      pushToast(t("particleCapReached", lang).replace("{max}", formatNumber(SANDBOX_MAX_PARTICLES, lang)), "info");
      return;
    }
    pushHistory();
    addSandboxParticle(state, element);
    playSound("pop");
    refreshStats();
  }
  function pourAtoms() {
    const state = stateRef.current;
    if (!state) return;
    pushHistory();
    const added = pourSandbox(state, pourElement, 5);
    if (added === 0) pushToast(t("particleCapReached", lang).replace("{max}", formatNumber(SANDBOX_MAX_PARTICLES, lang)), "info");
    else playSound("bubble");
    refreshStats();
  }
  function stepOnce() {
    const state = stateRef.current;
    if (!state) return;
    stepSandbox(state, 1 / 60, paramsRef.current);
    refreshStats();
  }
  function undoAtom() {
    const state = stateRef.current;
    if (!state) return;
    pushHistory();
    removeLastSandboxParticle(state);
    refreshStats();
  }
  function resetSim() {
    const state = stateRef.current;
    if (!state) return;
    pushHistory();
    resetSandboxState(state, 54);
    setPressure(1); setCatalyst(false);
    refreshStats();
  }
  function changeHeat(value: number) { pushParamHistory(); setHeat(value); }
  function changeGravity(value: number) { pushParamHistory(); setGravity(value); }
  function changePressure(value: number) {
    pushParamHistory();
    const clamped = Math.max(0.5, Math.min(2.5, value));
    setPressure(clamped);
    if (stateRef.current) stateRef.current.pressure = clamped;
  }
  function changeContainer(next: SandboxContainer) {
    const state = stateRef.current;
    if (!state) return;
    pushHistory();
    setSandboxContainer(state, next);
    setContainer(state.container ?? "beaker");
    refreshStats();
  }
  function runTool(tool: string) {
    const state = stateRef.current;
    if (!state) return;
    if (tool === "heat") { changeHeat(Math.min(1, heat + 0.15)); return; }
    if (tool === "cool") { changeHeat(Math.max(0, heat - 0.15)); return; }
    if (tool === "pressUp") { changePressure(pressure + 0.25); return; }
    if (tool === "pressDown") { changePressure(pressure - 0.25); return; }
    pushHistory();
    if (tool === "stir") { stirSandbox(state); playSound("soft"); }
    else if (tool === "shake") { shakeSandbox(state); playSound("soft"); }
    else if (tool === "light") { exciteSandbox(state, 0.9); playSound("spark"); }
    else if (tool === "electricity") { electrolyzeSandbox(state); playSound("spark"); pushToast(t("toolDoneElectrolysis", lang), "info"); }
    else if (tool === "catalyst") { state.catalyst = !state.catalyst; setCatalyst(Boolean(state.catalyst)); playSound("pop"); }
    else if (tool === "filter") {
      const removed = filterSandbox(state, filterElement);
      pushToast(t("toolDoneFilter", lang).replace("{count}", formatNumber(removed, lang)), removed > 0 ? "success" : "info");
    } else if (tool === "evaporate") {
      const removed = evaporateSandbox(state);
      pushToast(t("toolDoneEvaporate", lang).replace("{count}", formatNumber(removed, lang)), removed > 0 ? "success" : "info");
    } else if (tool === "crystallize") {
      crystallizeSandbox(state);
      playSound("soft");
      pushToast(t("toolDoneCrystallize", lang), "info");
    }
    refreshStats();
  }

  function applyQuickMix(elements: Array<[string, number]>) {
    const state = stateRef.current;
    if (!state) return;
    pushHistory();
    resetSandboxState(state, 0);
    setPressure(1); setCatalyst(false);
    const bounds = sandboxBounds(state);
    let seed = 1;
    for (const [element, count] of elements) {
      for (let i = 0; i < count; i++) {
        const x = bounds.left + 12 + ((seed * 79) % Math.max(20, Math.round(bounds.right - bounds.left - 24)));
        const y = bounds.top + 12 + ((seed * 47) % Math.max(20, Math.round(bounds.bottom - bounds.top - 24)));
        addSandboxParticle(state, element, x, y);
        seed++;
      }
    }
    playSound("bubble");
    pushToast(t("presetLoaded", lang), "success");
    refreshStats();
  }
  function persistSlots(next: SandboxSlot[]) { setSlots(next); saveSlots(next); }
  function saveSnapshot() {
    const payload = buildPayload();
    if (!payload) return;
    const slot = makeSlot(payload.name, payload);
    persistSlots([slot, ...slots].slice(0, 60));
    setExperimentName(slot.name);
    playSound("pop");
    pushToast(t("slotSaved", lang).replace("{name}", slot.name), "success");
  }
  function loadSlot(slot: SandboxSlot) {
    pushHistory();
    applyPayload(slot.payload);
    pushToast(t("slotLoaded", lang), "success");
  }
  function branchSlot(slot: SandboxSlot) {
    pushHistory();
    applyPayload(slot.payload);
    pushToast(t("slotBranched", lang), "success");
  }
  function duplicateSlot(slot: SandboxSlot) {
    const copy = makeSlot(slot.name, { ...slot.payload, savedAt: Date.now() });
    persistSlots([copy, ...slots].slice(0, 60));
    pushToast(t("slotDuplicated", lang), "success");
  }
  function deleteSlot(slot: SandboxSlot) {
    setLastDeletedSlot(slot);
    persistSlots(slots.filter((item) => item.id !== slot.id));
    pushToast(t("slotDeleted", lang), "info");
  }
  function restoreDeletedSlot() {
    if (!lastDeletedSlot) return;
    persistSlots([lastDeletedSlot, ...slots].slice(0, 60));
    setLastDeletedSlot(null);
  }
  function confirmRenameSlot() {
    if (!renameSlotId) return;
    const trimmed = renameText.trim().slice(0, 80);
    if (!trimmed) return;
    persistSlots(slots.map((slot) => slot.id === renameSlotId ? { ...slot, name: trimmed, payload: { ...slot.payload, name: trimmed } } : slot));
    setRenameSlotId(null); setRenameText("");
    pushToast(t("slotRenamed", lang), "success");
  }
  function handleExport() {
    const payload = buildPayload();
    if (!payload) return;
    try {
      const blob = new Blob([serializeExperimentFile(payload)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url; anchor.download = `atomia-${payload.name.replace(/[^\w-]+/g, "-").slice(0, 40) || "experiment"}.json`;
      anchor.click(); URL.revokeObjectURL(url);
      pushToast(t("experimentExported", lang), "success");
    } catch { pushToast(t("exportFailed", lang), "error"); }
  }
  async function handleImport(file: File) {
    try {
      const payload = parseExperimentFile(await file.text());
      pushHistory();
      applyPayload(payload);
      pushToast(t("experimentImported", lang), "success");
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      const reasonKey: StringKey = /JSON/i.test(message) ? "fileNotJson" : /valid|not contain|not an Atomia/i.test(message) ? "fileNotExperiment" : "fileDamaged";
      pushToast(t("experimentImportFailed", lang).replace("{reason}", t(reasonKey, lang)), "error");
    }
  }
  function saveImage() {
    const renderer = rendererRef.current;
    if (!renderer) { pushToast(t("exportFailed", lang), "error"); return; }
    const name = (experimentName || t("experimentNameDefault", lang)).replace(/[^\w-]+/g, "-").slice(0, 40) || "experiment";
    try {
      const url = renderer.captureImage();
      const anchor = document.createElement("a");
      anchor.href = url; anchor.download = `atomia-${name}.png`;
      anchor.click();
      pushToast(t("shareReady", lang), "success");
    } catch { pushToast(t("exportFailed", lang), "error"); }
  }
  async function copyCard() {
    const payload = buildPayload();
    if (!payload) return;
    const info = analyzeSandboxSnapshot(payload.snapshot);
    const lines = [
      `Atomia — ${payload.name}`,
      `${t("formula", lang)}: ${info.formula || "—"}`,
      `${t("atoms", lang)}: ${info.atomCount} · ${t("bonds", lang)}: ${info.bondCount}`,
      `${t("molarMass", lang)}: ${info.molarMass.toFixed(2)} g/mol`,
      info.recognition ? `${t("structureMatch", lang)}: ${info.recognition[lang]}` : t("analysisUnknown", lang)
    ];
    try { await navigator.clipboard.writeText(lines.join("\n")); pushToast(t("copied", lang), "success"); }
    catch { pushToast(t("copyFailed", lang), "error"); }
  }

  const quality = stateRef.current ? sandboxQualityLevel(stateRef.current) : "full";
  const qualityLabel = quality === "full" ? t("sandboxQualityFull", lang) : quality === "reduced" ? t("sandboxQualityReduced", lang) : t("sandboxQualityMinimal", lang);
  const goals: Array<[string, string]> = [
    ["H2", t("sandboxGoalH2", lang)],
    ["salt", t("sandboxGoalSalt", lang)],
    ["cold", t("sandboxGoalCold", lang)]
  ];
  const massGrams = Object.entries(stats.counts).reduce((sum, [element, count]) => sum + (elementBySymbol(element)?.mass ?? 0) * count, 0);
  const phInfo = toyPhEstimate(stats.counts);
  const motionKey: StringKey = stats.speed < 25 ? "thermometerSlow" : stats.speed < 110 ? "thermometerWarm" : "thermometerHot";
  const phKindKey: StringKey = phInfo.kind === "acidic" ? "acidic" : phInfo.kind === "basic" ? "basic" : "neutral";
  const seconds = Math.floor(elapsedMs / 1000);
  useEffect(() => {
    reportCensus({
      scene: "sandbox", tier: preferredQuality() === "auto" ? "medium" : preferredQuality(),
      atoms: stats.particles, elements: Object.keys(stats.counts).length, bonds: stats.bonds,
      labels: 0, particles: 1, props: 5, lights: 4
    });
  }, [stats]);

  return (
    <main className="states sandbox-lab">
      <div className="explorer-head"><div><h1>{t("sandboxTitle", lang)}</h1><p className="muted">{t("sandboxHint", lang)}</p></div></div>
      <GuidedHint id="sandbox" lang={lang} messageKey="hintSandbox" />
      <div className="reaction-layout">
        <section className="stage-panel sandbox-stage" aria-label={t("sandboxTitle", lang)}>
          <div ref={containerRef} className={`sandbox-canvas molecule-scene ${magnifier ? "square-off" : ""}`} dir="ltr" role="img" aria-label={t("sandboxTitle", lang)} />
          {renderFailed && (
            <div className="molecule-scene molecule-fallback sandbox-fallback" role="status">
              <div className="molecule-fallback-card">
                <strong>{t("webglFallbackTitle", lang)}</strong>
                <span>{t("webglFallbackBody", lang)}</span>
                <p className="molecule-text-desc">{t("sandboxSceneText", lang).replace("{count}", formatNumber(stats.particles, lang)).replace("{bonds}", formatNumber(stats.bonds, lang))}</p>
                <button className="chip small-chip" onClick={() => setRenderRetryKey((key) => key + 1)}>{t("retry3d", lang)}</button>
              </div>
            </div>
          )}
          <div className="sandbox-stats">
            <span className="stat">{t("particlesLabel", lang)}: {formatNumber(stats.particles, lang)} / {formatNumber(SANDBOX_MAX_PARTICLES, lang)}</span>
            <span className="stat">{t("bondsLabel", lang)}: {formatNumber(stats.bonds, lang)}</span>
            <span className="stat">{t("sandboxLoad", lang)}: {qualityLabel}</span>
          </div>
          <div className="stage-tools sandbox-timeline-tools">
            <button className="chip small-chip" onClick={undo} disabled={timeline.undo === 0}>{t("undo", lang)}</button>
            <button className="chip small-chip" onClick={redo} disabled={timeline.redo === 0}>{t("redo", lang)}</button>
            <button className="chip small-chip" onClick={() => setPaused((value) => !value)}>{paused ? t("resume", lang) : t("pause", lang)}</button>
            <button className="chip small-chip" onClick={stepOnce} disabled={stats.particles === 0}>{t("stepSim", lang)}</button>
          </div>
        </section>
        <aside className="builder-side sandbox-panels">
          <section className="panel-card">
            <h2>{t("addParticle", lang)}</h2>
            <div className="palette">
              {ADDABLE.map((symbol) => { const info = elementBySymbol(symbol); return (
                <button key={symbol} className="atom-button" onClick={() => addAtom(symbol)} aria-label={`${t("addParticle", lang)} ${info?.name[lang] ?? symbol}`}>
                  <span className="atom-dot" style={{ background: info?.color ?? "#94a3b8" }}>{symbol}</span>
                  <span className="atom-name">{info?.name[lang] ?? symbol}</span>
                </button>
              ); })}
            </div>
            <div className="flask-select">
              <label htmlFor="sandbox-pour">{t("pourElement", lang)}</label>
              <div className="row-actions">
                <select id="sandbox-pour" value={pourElement} onChange={(event) => setPourElement(event.target.value)} aria-label={t("pourElement", lang)}>
                  {ADDABLE.map((symbol) => <option key={symbol} value={symbol}>{elementBySymbol(symbol)?.name[lang] ?? symbol} ({symbol})</option>)}
                </select>
                <button className="chip" onClick={pourAtoms}>{t("pourButton", lang)}</button>
              </div>
            </div>
          </section>

          <section className="panel-card">
            <h2>{t("physicsControls", lang)}</h2>
            <label className="flask-select"><span>{t("containerLabel", lang)}</span>
              <select value={container} onChange={(event) => changeContainer(event.target.value as SandboxContainer)} aria-label={t("containerLabel", lang)}>
                {SANDBOX_CONTAINERS.map((item) => <option key={item} value={item}>{t(CONTAINER_KEYS[item], lang)}</option>)}
              </select>
            </label>
            <label className="slider-row"><span>{t("heat", lang)}: <strong>{formatNumber(heat * 100, lang)}%</strong></span>
              <input type="range" min={0} max={1} step={0.05} value={heat} onChange={(event) => changeHeat(Number(event.target.value))} aria-label={t("heat", lang)} />
            </label>
            <label className="slider-row"><span>{t("gravity", lang)}: <strong>{formatNumber(gravity * 100, lang)}%</strong></span>
              <input type="range" min={0} max={1} step={0.05} value={gravity} onChange={(event) => changeGravity(Number(event.target.value))} aria-label={t("gravity", lang)} />
            </label>
            <label className="slider-row"><span>{t("pressure", lang)}: <strong>{isolateLtr(`${formatNumber(pressure, lang, 1)} atm`)}</strong></span>
              <input type="range" min={0.5} max={2.5} step={0.1} value={pressure} onChange={(event) => changePressure(Number(event.target.value))} aria-label={t("pressure", lang)} />
            </label>
            <div className="builder-actions">
              <button className={`chip ${catalyst ? "active" : ""}`} aria-pressed={catalyst} onClick={() => runTool("catalyst")}>{t("tool_catalyst", lang)}</button>
              <button className={`chip ${magnifier ? "active" : ""}`} aria-pressed={magnifier} onClick={() => setMagnifier((value) => !value)}>{t("magnifier", lang)}</button>
              <button className={`chip ${trails ? "active" : ""}`} aria-pressed={trails} onClick={() => setTrails((value) => !value)} title={t("trailsHint", lang)}>{t("trailsToggle", lang)}</button>
              <button className="chip" onClick={undoAtom} disabled={stats.particles === 0}>{t("undoAdd", lang)}</button>
              <button className="chip" onClick={resetSim}>{t("resetSim", lang)}</button>
            </div>
            <p className="muted small">{t("sandboxTip", lang)}</p>
          </section>

          <section className="panel-card">
            <h2>{t("presetsTitle", lang)}</h2>
            <div className="suggestion-row">
              <button className="chip small-chip" onClick={() => applyQuickMix([["N", 8], ["O", 2]])}>{t("presetAir", lang)}</button>
              <button className="chip small-chip" onClick={() => applyQuickMix([["Na", 3], ["Cl", 3]])}>{t("presetSaltBox", lang)}</button>
              <button className="chip small-chip" onClick={() => applyQuickMix([["H", 6], ["O", 3]])}>{t("presetWaterBox", lang)}</button>
              <button className="chip small-chip" onClick={() => applyQuickMix([["H", 12], ["O", 6]])}>{t("presetFizzBox", lang)}</button>
            </div>
          </section>

          <section className="panel-card">
            <h2>{t("toolBelt", lang)}</h2>
            <div className="tool-grid">
              {TOOLS.map((tool) => (
                <button key={tool.id} className={`chip small-chip ${tool.id === "catalyst" && catalyst ? "active" : ""}`}
                  aria-pressed={tool.id === "catalyst" ? catalyst : undefined} onClick={() => runTool(tool.id)}>
                  {t(tool.key, lang)}
                </button>
              ))}
            </div>
            <label className="flask-select"><span>{t("filterElement", lang)}</span>
              <select value={filterElement} onChange={(event) => setFilterElement(event.target.value)} aria-label={t("filterElement", lang)}>
                {ADDABLE.map((symbol) => <option key={symbol} value={symbol}>{elementBySymbol(symbol)?.name[lang] ?? symbol} ({symbol})</option>)}
              </select>
            </label>
          </section>

          <section className="panel-card">
            <h2>{t("instrumentsTitle", lang)}</h2>
            <dl className="mini-stats">
              <div><dt>{t("thermometer", lang)}</dt><dd>{t(motionKey, lang)}</dd></div>
              <div><dt>{t("phProbe", lang)}</dt><dd>{isolateLtr(String(phInfo.ph))} · {t(phKindKey, lang)}</dd></div>
              <div><dt>{t("balanceScale", lang)}</dt><dd>{isolateLtr(`${formatNumber(massGrams, lang, 2)} g`)}</dd></div>
              <div><dt>{t("timerLabel", lang)}</dt><dd>{isolateLtr(`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`)}</dd></div>
            </dl>
            <p className="muted small">{t("toyPhNote", lang)}</p>
          </section>

          <section className="panel-card analysis-card">
            <div className="reaction-result-head">
              <h2>{t("analysisTitle", lang)}</h2>
              <button className="chip small-chip" onClick={() => void copyCard()} disabled={stats.particles === 0}>{t("copyExperimentCard", lang)}</button>
            </div>
            {!analysis || analysis.atomCount === 0 ? (
              <p className="muted small">{t("analysisEmpty", lang)}</p>
            ) : (
              <>
                <p className="formula-line" dir="ltr" style={{ fontSize: "var(--text-lg)" }}>{isolateLtr(analysis.formula || "—")}</p>
                {analysis.recognition ? (
                  <p className="small"><span className="match-badge structure">{t(analysis.recognition.match === "structure" ? "structureMatch" : "formulaMatch", lang)}</span> {analysis.recognition[lang]}</p>
                ) : (
                  <p className="small"><strong>{t("analysisUnknown", lang)}</strong><br /><span className="muted">{t(analysis.whyUnknown === "no-bonds" ? "whyUnknownNoBonds" : "whyUnknownNotListed", lang)}</span></p>
                )}
                <p className="muted small">
                  {t("atoms", lang)}: {formatNumber(analysis.atomCount, lang)} · {t("bonds", lang)}: {formatNumber(analysis.bondCount, lang)} · {t("molarMass", lang)}: {isolateLtr(`${formatNumber(analysis.molarMass, lang, 2)} g/mol`)}
                </p>
                <p className={analysis.valenceOk ? "valence-message ok small" : "valence-message warn small"}>
                  {analysis.valenceOk ? `✓ ${t("valenceOk", lang)}` : t("valenceIssues", lang).replace("{count}", formatNumber(analysis.issues.length, lang))}
                </p>
              </>
            )}
          </section>

          <section className="panel-card">
            <h2>{t("sandboxGoals", lang)}</h2>
            <ul className="compact-list" aria-live="polite">
              {goals.map(([id, label]) => <li key={id} className={solved.includes(id) ? "goal-done" : ""}>{solved.includes(id) ? "✅" : "○"} {label}</li>)}
            </ul>
            <p className="muted small">{t("modeProgressSaved", lang)}</p>
          </section>

          <section className="panel-card slots-card">
            <h2>{t("timelineTitle", lang)}</h2>
            <label className="flask-select"><span>{t("snapshotName", lang)}</span>
              <input type="text" className="search" value={experimentName} onChange={(event) => setExperimentName(event.target.value)} placeholder={t("experimentNameDefault", lang)} aria-label={t("snapshotName", lang)} />
            </label>
            <div className="builder-actions">
              <button className="primary" onClick={saveSnapshot}>{t("saveSnapshot", lang)}</button>
              <button className="chip" onClick={handleExport}>{t("exportExperiment", lang)}</button>
              <button className="chip" onClick={() => fileRef.current?.click()}>{t("importExperiment", lang)}</button>
              <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void handleImport(file); event.target.value = ""; }} />
              <button className="chip" onClick={saveImage}>{t("saveImage", lang)}</button>
            </div>
            {lastDeletedSlot && (
              <div className="row-actions">
                <span className="muted small">{lastDeletedSlot.name}</span>
                <button className="chip small-chip" onClick={restoreDeletedSlot}>{t("undoDelete", lang)}</button>
              </div>
            )}
            {slots.length === 0 ? (
              <p className="muted small">{t("slotEmpty", lang)}</p>
            ) : (
              <ul className="slot-list">
                {slots.map((slot) => (
                  <li key={slot.id} className="slot-row">
                    {renameSlotId === slot.id ? (
                      <div className="rename-row">
                        <input type="text" className="search" value={renameText} onChange={(event) => setRenameText(event.target.value)} aria-label={t("slotRename", lang)} />
                        <div className="row-actions">
                          <button className="chip small-chip" onClick={confirmRenameSlot}>{t("saveRename", lang)}</button>
                          <button className="chip small-chip" onClick={() => { setRenameSlotId(null); setRenameText(""); }}>{t("dialogCancel", lang)}</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="slot-meta">
                          <strong>{slot.name}</strong>
                          <span className="muted small">{formatNumber(slot.payload.snapshot.particles.length, lang)} {t("atoms", lang)} · {formatNumber(slot.payload.snapshot.bonds.length, lang)} {t("bonds", lang)}</span>
                        </div>
                        <div className="row-actions">
                          <button className="chip small-chip" onClick={() => loadSlot(slot)}>{t("slotLoad", lang)}</button>
                          <button className="chip small-chip" onClick={() => branchSlot(slot)}>{t("slotBranch", lang)}</button>
                          <button className="chip small-chip" onClick={() => duplicateSlot(slot)}>{t("slotDuplicate", lang)}</button>
                          <button className="chip small-chip" onClick={() => { setRenameSlotId(slot.id); setRenameText(slot.name); }}>{t("slotRename", lang)}</button>
                          <button className="chip small-chip danger-chip" onClick={() => deleteSlot(slot)}>{t("slotDelete", lang)}</button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
