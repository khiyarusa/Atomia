import { useEffect, useMemo, useRef, useState } from "react";
import { checkValence, formulaOfGraph, molarMassOfGraph, type BondOrder } from "@atomia/chem";
import { elementBySymbol } from "@atomia/data";
import { createMoleculeRenderer, layoutMolecule, type MoleculeRenderer, type MoleculeVisual } from "@atomia/render";
import { formatNumber, isolateLtr, t, type Lang } from "@atomia/ui";
import { useMoleculeStore } from "./store";
const PALETTE = ["H", "C", "N", "O", "Na", "Cl", "S", "P", "F", "Ca", "Fe", "Mg", "K", "Cu", "Zn", "Ag", "He", "Ne", "Ar", "I"];
export function MoleculeBuilder({ lang }: { lang: Lang }) {
  const graph = useMoleculeStore((state) => state.graph);
  const selectedAtom = useMoleculeStore((state) => state.selectedAtom);
  const bondOrder = useMoleculeStore((state) => state.bondOrder);
  const history = useMoleculeStore((state) => state.history);
  const addAtom = useMoleculeStore((state) => state.addAtom);
  const connect = useMoleculeStore((state) => state.connect);
  const removeAtom = useMoleculeStore((state) => state.removeAtom);
  const clear = useMoleculeStore((state) => state.clear);
  const undo = useMoleculeStore((state) => state.undo);
  const setBondOrderChoice = useMoleculeStore((state) => state.setBondOrderChoice);
  const [bondMode, setBondMode] = useState(false);
  const [quality, setQuality] = useState("medium");
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<MoleculeRenderer | null>(null);
  const bondModeRef = useRef(bondMode);
  bondModeRef.current = bondMode;
  const layout = useMemo(() => layoutMolecule(graph), [graph]);
  const visual = useMemo<MoleculeVisual>(() => ({
    atoms: graph.atoms.map((atom, index) => {
      const info = elementBySymbol(atom.element);
      return { element: atom.element, color: info?.color, position: (layout.positions[index] ?? [0, 0, 0]) as [number, number, number], label: atom.element };
    }),
    bonds: graph.bonds.map((bond) => ({ a: bond.a, b: bond.b, order: bond.order }))
  }), [graph, layout]);
  useEffect(() => {
    const container = containerRef.current; if (!container) return;
    const reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = createMoleculeRenderer(container, {
      reducedMotion, onQualityChange: setQuality,
      onAtomClick: (index) => {
        const state = useMoleculeStore.getState();
        if (bondModeRef.current && state.selectedAtom !== null && state.selectedAtom !== index) state.connect(state.selectedAtom, index);
        else state.selectAtom(index);
      },
      onSnapBond: (a, b) => { useMoleculeStore.getState().connect(a, b); }
    });
    rendererRef.current = renderer;
    renderer.setSelected(useMoleculeStore.getState().selectedAtom);
    return () => { renderer.dispose(); rendererRef.current = null; };
  }, []);
  useEffect(() => { rendererRef.current?.setMolecule(visual); }, [visual]);
  useEffect(() => { rendererRef.current?.setSelected(selectedAtom); }, [selectedAtom]);
  const formula = formulaOfGraph(graph);
  const mass = graph.atoms.length > 0 ? molarMassOfGraph(graph) : 0;
  const statuses = useMemo(() => checkValence(graph), [graph]);
  const selectedStatus = selectedAtom !== null ? statuses[selectedAtom] : undefined;
  const firstIssue = statuses.find((status) => !status.satisfied);
  const shownStatus = selectedStatus ?? firstIssue;
  return (
    <main className="builder">
      <div className="builder-head">
        <div><h1>{t("builderTitle", lang)}</h1><p className="muted">{t("builderHint", lang)}</p></div>
        <div className="builder-stats">
          <span className="stat">{t("atoms", lang)}: {formatNumber(graph.atoms.length, lang)}</span>
          <span className="stat">{t("bonds", lang)}: {formatNumber(graph.bonds.length, lang)}</span>
          <span className="stat quality-chip">{t("quality", lang)}: {quality}</span>
        </div>
      </div>
      <div className="builder-layout">
        <section className="stage-panel" aria-label={t("builderTitle", lang)}>
          <div ref={containerRef} className="molecule-canvas" dir="ltr" />
          {graph.atoms.length === 0 && (
            <div className="empty-stage">
              <p>{t("emptyBuilderHint", lang)}</p>
              <button className="primary" onClick={() => { useMoleculeStore.getState().addAtom("O"); }}>{t("startWithO", lang)}</button>
            </div>
          )}
          <p className="canvas-hint">{t("dragBondHint", lang)}</p>
        </section>
        <aside className="builder-side">
          <section className="panel-card">
            <h2>{t("palette", lang)}</h2>
            <div className="palette">
              {PALETTE.map((symbol) => {
                const info = elementBySymbol(symbol);
                return (
                  <button key={symbol} className="atom-button" onClick={() => addAtom(symbol)}
                    aria-label={`${t("addAtom", lang)} ${info?.name[lang] ?? symbol}`} title={info?.name[lang] ?? symbol}>
                    <span className="atom-dot" style={{ background: info?.color ?? "#94a3b8" }}>{symbol}</span>
                    <span className="atom-name">{info?.name[lang] ?? symbol}</span>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="panel-card status-card">
            <h2>{t("valence", lang)}</h2>
            {shownStatus ? (
              <p className={`valence-message ${shownStatus.satisfied ? "ok" : shownStatus.over ? "danger" : "warn"}`}>{shownStatus.message[lang]}</p>
            ) : <p className="muted">{t("emptyBuilderHint", lang)}</p>}
            {graph.atoms.length > 0 && (
              <dl className="mini-stats">
                <div><dt>{t("formula", lang)}</dt><dd dir="ltr">{formula}</dd></div>
                <div><dt>{t("molarMass", lang)}</dt><dd>{formatNumber(mass, lang, 2)} g/mol</dd></div>
              </dl>
            )}
            {selectedAtom !== null && graph.atoms[selectedAtom] && (
              <div className="selected-info">
                <p>{t("selectedAtom", lang)}: <strong>{isolateLtr(graph.atoms[selectedAtom].element)}</strong> · #{formatNumber(selectedAtom + 1, lang)}</p>
                <div className="row-actions">
                  <button className={`chip ${bondMode ? "active" : ""}`} onClick={() => setBondMode((value) => !value)} aria-pressed={bondMode}>{t("bondMode", lang)}</button>
                  <button className="chip danger-chip" onClick={() => removeAtom(selectedAtom)}>{t("removeAtom", lang)}</button>
                </div>
                {graph.atoms.length >= 2 && (
                  <div className="keyboard-connect">
                    <label><span>{t("connectTo", lang)}</span>
                      <select value="" onChange={(event) => {
                        const other = Number.parseInt(event.target.value, 10);
                        if (!Number.isNaN(other)) connect(selectedAtom, other);
                        event.target.value = "";
                      }}>
                        <option value="">—</option>
                        {graph.atoms.map((atom, index) => index === selectedAtom ? null : (
                          <option key={index} value={index}>#{index + 1} {atom.element}</option>
                        ))}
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
          <details className="panel-card advanced">
            <summary>{t("advanced", lang)}</summary>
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
            <button className="chip" onClick={clear} disabled={graph.atoms.length === 0}>{t("reset", lang)}</button>
          </div>
        </aside>
      </div>
    </main>
  );
}
function ConnectPair({ lang, atoms, onConnect }: { lang: Lang; atoms: string[]; onConnect: (a: number, b: number) => boolean; }) {
  const [a, setA] = useState(""); const [b, setB] = useState("");
  return (
    <span className="pair-select">
      <select value={a} onChange={(event) => setA(event.target.value)} aria-label={t("firstAtom", lang)}>
        <option value="">1</option>
        {atoms.map((element, index) => <option key={index} value={index}>#{index + 1} {element}</option>)}
      </select>
      <select value={b} onChange={(event) => setB(event.target.value)} aria-label={t("secondAtom", lang)}>
        <option value="">2</option>
        {atoms.map((element, index) => <option key={index} value={index}>#{index + 1} {element}</option>)}
      </select>
      <button className="chip" disabled={a === "" || b === "" || a === b} onClick={() => {
        const first = Number.parseInt(a, 10); const second = Number.parseInt(b, 10);
        if (!Number.isNaN(first) && !Number.isNaN(second)) onConnect(first, second);
      }}>{t("bond", lang)}</button>
    </span>
  );
}
