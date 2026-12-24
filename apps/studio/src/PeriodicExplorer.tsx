import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { categoryLabels, elements, periodicTrendNotes, type ElementData } from "@atomia/data";
import { formatNumber, isolateLtr, t, type Lang, type ModeId, type StringKey } from "@atomia/ui";
import { markPeriodicVisited, periodicVisited } from "./modeProgress";
import { GuidedHint } from "./GuidedHint";
import { MoleculeScene } from "./MoleculeScene";
import { useMoleculeStore } from "./store";

const STATE_KEY: Record<string, StringKey> = { solid: "phase_solid", liquid: "phase_liquid", gas: "phase_gas", unknown: "phase_unknown" };
const METAL_KEY: Record<string, StringKey> = { metal: "metalTypeMetal", metalloid: "metalTypeMetalloid", nonmetal: "metalTypeNonmetal", "noble-gas": "metalTypeNobleGas" };
type HeatmapMode = "family" | "electronegativity" | "radius" | "ionization" | "melting";
type MetalType = "metal" | "metalloid" | "nonmetal" | "noble-gas";

function num(value: number | null, lang: Lang, digits = 0): string {
  if (value === null || value === 0) return t("unknownValue", lang);
  return formatNumber(value, lang, digits);
}

function metalTypeOf(element: ElementData): MetalType {
  if (element.category === "noble-gas") return "noble-gas";
  if (element.category === "metalloid") return "metalloid";
  if (element.category === "nonmetal" || element.category === "halogen") return "nonmetal";
  return "metal";
}

function heatValue(element: ElementData, mode: Exclude<HeatmapMode, "family">): number | null {
  if (mode === "electronegativity") return element.electronegativity;
  if (mode === "radius") return element.radius > 0 ? element.radius : null;
  if (mode === "ionization") return element.ionization ?? null;
  return element.melting;
}

function baseRows(element: ElementData, lang: Lang): Array<[string, string]> {
  const family = categoryLabels[element.category]?.[lang] ?? element.category;
  return [
    [t("atomicNumber", lang), formatNumber(element.z, lang)],
    [t("nucleusNote", lang).split(":")[0], t("nucleusNote", lang).replace("{protons}", formatNumber(element.z, lang)).replace("{neutrons}", formatNumber(commonIsotopeNeutrons(element), lang))],
    [t("atomicMass", lang), formatNumber(element.mass, lang, 3)],
    [t("category", lang), family],
    [t("period", lang), formatNumber(element.period, lang)],
    [t("group", lang), element.group === null ? t("unknownValue", lang) : formatNumber(element.group, lang)],
    [t("electronShells", lang), element.shells.map((s) => formatNumber(s, lang)).join(" · ")],
    [t("oxidationStates", lang), element.oxidationStates.map((v) => formatNumber(v, lang)).join(", ")],
    [t("radius", lang), num(element.radius, lang)],
    [t("electronegativity", lang), num(element.electronegativity, lang, 2)],
    [t("ionizationEnergy", lang), element.ionization ? formatNumber(element.ionization, lang) : t("unknownValue", lang)],
    [t("meltingPoint", lang), num(element.melting, lang)],
    [t("boilingPoint", lang), num(element.boiling, lang)],
    [t("density", lang), num(element.density, lang, 3)],
    [t("electronConfiguration", lang), isolateLtr(element.electronConfiguration)],
    [t("standardState", lang), t(STATE_KEY[element.standardState] ?? "phase_unknown", lang)]
  ];
}

export function commonIsotopeNeutrons(element: ElementData): number {
  return Math.max(0, Math.round(element.mass) - element.z);
}

function ElementAtom3D({ element, lang }: { element: ElementData; lang: Lang }) {
  const visual = useMemo(() => ({
    atoms: [{
      element: element.symbol, color: element.color, position: [0, 0, 0] as [number, number, number], radius: 0.62, label: element.symbol,
      atomicNumber: element.z, neutrons: commonIsotopeNeutrons(element), electronShells: element.shells
    }],
    bonds: []
  }), [element]);
  return <MoleculeScene className="atom-3d" visual={visual} sceneId="periodic-detail" lang={lang} accentColor={element.color}
    ariaLabel={`${t("atom3dView", lang)} ${element.name[lang]} — ${t("nucleusNote", lang).replace("{protons}", String(element.z)).replace("{neutrons}", String(commonIsotopeNeutrons(element)))}`}
    showLabels showOrbitals autoRotate />;
}

function ElementDetail({ element, lang, onClose, onPrev, onNext, compareZ, onCompareChange, onAddToBuilder, onQuizMe }: {
  element: ElementData; lang: Lang; onClose: () => void; onPrev: () => void; onNext: () => void;
  compareZ: number | null; onCompareChange: (z: number | null) => void;
  onAddToBuilder: () => void; onQuizMe: () => void;
}) {
  const [copied, setCopied] = useState(false);
  async function copyFact() {
    const text = `${element.name[lang]} (${element.symbol}) — ${element.funFact[lang]}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { setCopied(false); }
  }
  const family = categoryLabels[element.category]?.[lang] ?? element.category;
  const rows = baseRows(element, lang);
  const other = compareZ === null ? null : elements.find((item) => item.z === compareZ) ?? null;
  const otherRows = other ? baseRows(other, lang) : [];
  return (
    <section className="element-detail" aria-label={element.name[lang]}>
      <div className="builder-actions">
        <button className="primary" onClick={onAddToBuilder}>{t("addToBuilder", lang)}</button>
        <button className="chip" onClick={onQuizMe}>{t("quizMe", lang)}</button>
        <button className="chip" onClick={onPrev}>{t("previousElement", lang)}</button>
        <button className="chip" onClick={onNext}>{t("nextElement", lang)}</button>
        <button className="chip" onClick={() => void copyFact()}>{copied ? t("copied", lang) : t("copyText", lang)}</button>
        <button className="chip" data-action="close-element" onClick={onClose}>← {t("close", lang)}</button>
      </div>
      <div className="element-hero">
        <ElementAtom3D element={element} lang={lang} />
        <div>
          <p className="muted small">{t("atomStudyHint", lang)}</p>
          <div className="row-actions">
            <h1 tabIndex={-1}>{element.name[lang]}</h1>
            {element.propertyStatus === "predicted" && <span className="match-badge formula">{t("predictedValues", lang)}</span>}
          </div>
          <p className="muted">{isolateLtr(element.symbol)} · {family}</p>
          {element.propertyNote && <p className="muted small">{element.propertyNote[lang]}</p>}
        </div>
      </div>
      <dl className="detail-grid">
        {rows.map(([label, value]) => (
          <div key={label} className="detail-row"><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <div className="result-grid">
        <div><h3>{t("elementUses", lang)}</h3><ul className="compact-list">{element.uses.map((use, index) => <li key={index}>{use[lang]}</li>)}</ul></div>
        <div className="hazard-box"><h3>{t("elementHazards", lang)}</h3><ul className="compact-list">{element.hazards.map((hazard, index) => <li key={index}>{hazard[lang]}</li>)}</ul></div>
      </div>
      <p className="detail-fact"><strong>{t("funFact", lang)}:</strong> {element.funFact[lang]}</p>
      <p className="muted small"><strong>{t("discovery", lang)}:</strong> {element.discovery[lang]}</p>
      <section className="compare-section" aria-labelledby="compare-title">
        <h3 id="compare-title">{t("compareElements", lang)}</h3>
        <label className="flask-select compare-select">
          <span>{t("compareWith", lang)}</span>
          <select value={compareZ ?? ""} onChange={(event) => onCompareChange(event.target.value ? Number(event.target.value) : null)} aria-label={t("compareWith", lang)}>
            <option value="">{t("chooseElement", lang)}</option>
            {elements.filter((item) => item.z !== element.z).map((item) => (
              <option key={item.z} value={item.z}>{item.symbol} — {item.name[lang]}</option>
            ))}
          </select>
        </label>
        {other && (
          <div className="compare-wrap">
            <table className="compare-table">
              <thead><tr><th>{t("propertyColumn", lang)}</th><th>{element.name[lang]}</th><th>{other.name[lang]}</th></tr></thead>
              <tbody>
                {rows.map(([label, value], index) => (
                  <tr key={label}><th>{label}</th><td>{value}</td><td>{otherRows[index]?.[1] ?? t("unknownValue", lang)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

export function PeriodicExplorer({ lang, initialZ = null, onNavigate }: { lang: Lang; initialZ?: number | null; onNavigate?: (mode: ModeId) => void }) {
  const [selectedZ, setSelectedZ] = useState<number | null>(initialZ);
  useEffect(() => { if (initialZ !== null) setSelectedZ(initialZ); }, [initialZ]);
  const [category, setCategory] = useState<string>("all");
  const [quickFilter, setQuickFilter] = useState<"all" | "metal" | "nonmetal" | "gas">("all");
  const [query, setQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState("all");
  const [blockFilter, setBlockFilter] = useState("all");
  const [stateFilter, setStateFilter] = useState("all");
  const [metalFilter, setMetalFilter] = useState("all");
  const [heatmap, setHeatmap] = useState<HeatmapMode>("family");
  const [compareZ, setCompareZ] = useState<number | null>(null);
  const [chartAxis, setChartAxis] = useState<"period" | "group">("period");
  const [chartIndex, setChartIndex] = useState(2);
  const [chartProperty, setChartProperty] = useState<"radius" | "electronegativity" | "ionization" | "melting">("electronegativity");
  const [visited, setVisited] = useState<number[]>(() => periodicVisited());
  const [previewZ, setPreviewZ] = useState<number>(8);
  const lastTileZ = useRef<number | null>(null);
  useEffect(() => {
    if (selectedZ !== null) {
      setVisited(markPeriodicVisited(selectedZ));
      lastTileZ.current = selectedZ;
      const timer = setTimeout(() => { document.querySelector<HTMLElement>(".element-detail h1")?.focus(); }, 0);
      return () => clearTimeout(timer);
    }
    if (lastTileZ.current !== null) {
      const tile = document.querySelector<HTMLElement>(`.element-tile[data-z="${lastTileZ.current}"]`);
      tile?.focus();
      lastTileZ.current = null;
    }
    return undefined;
  }, [selectedZ]);
  function stepSelection(delta: number) {
    if (selectedZ === null) return;
    const index = elements.findIndex((el) => el.z === selectedZ);
    const next = (index + delta + elements.length) % elements.length;
    setCompareZ(null);
    setSelectedZ(elements[next].z);
  }
  const heatRange = useMemo(() => {
    if (heatmap === "family") return { min: 0, max: 1 };
    const values = elements.map((el) => heatValue(el, heatmap)).filter((value): value is number => value !== null && value > 0);
    if (values.length === 0) return { min: 0, max: 1 };
    return { min: Math.min(...values), max: Math.max(...values) };
  }, [heatmap]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return elements.filter((el) => {
      if (quickFilter === "metal" && metalTypeOf(el) !== "metal") return false;
      if (quickFilter === "nonmetal" && !(metalTypeOf(el) === "nonmetal" || metalTypeOf(el) === "noble-gas")) return false;
      if (quickFilter === "gas" && el.standardState !== "gas") return false;
      if (category !== "all" && el.category !== category) return false;
      if (groupFilter !== "all" && el.group !== Number(groupFilter)) return false;
      if (blockFilter !== "all" && el.block !== blockFilter) return false;
      if (stateFilter !== "all" && el.standardState !== stateFilter) return false;
      if (metalFilter !== "all" && metalTypeOf(el) !== metalFilter) return false;
      if (!q) return true;
      return el.name.en.toLowerCase().includes(q) || el.name.fa.includes(query.trim()) ||
        el.symbol.toLowerCase().includes(q) || String(el.z) === q;
    });
  }, [category, query, groupFilter, blockFilter, stateFilter, metalFilter, quickFilter]);
  const trendChart = useMemo(() => {
    const pool = elements.filter((el) => chartAxis === "period" ? el.period === chartIndex : el.group === chartIndex).sort((a, b) => a.z - b.z);
    const values = pool.map((el) => ({ symbol: el.symbol, value: heatValue(el, chartProperty) }));
    const valid = values.filter((item): item is { symbol: string; value: number } => item.value !== null && item.value > 0);
    const min = valid.length > 0 ? Math.min(...valid.map((item) => item.value)) : 0;
    const max = valid.length > 0 ? Math.max(...valid.map((item) => item.value)) : 1;
    const span = Math.max(1e-9, max - min);
    const step = values.length > 1 ? 280 / (values.length - 1) : 0;
    const points = values.map((item, index) => item.value === null || item.value <= 0 ? null : {
      x: 20 + index * step,
      y: 120 - ((item.value - min) / span) * 100,
      symbol: item.symbol, value: item.value
    }).filter((point): point is { x: number; y: number; symbol: string; value: number } => point !== null);
    return { pool, points, min, max };
  }, [chartAxis, chartIndex, chartProperty]);
  const selected = selectedZ === null ? null : elements.find((el) => el.z === selectedZ) ?? null;
  const categories = Array.from(new Set(elements.map((el) => el.category)));
  if (selected) {
    return (
      <main className="explorer">
        <ElementDetail
          element={selected} lang={lang}
          onClose={() => { setCompareZ(null); setSelectedZ(null); }}
          onPrev={() => stepSelection(-1)} onNext={() => stepSelection(1)}
          compareZ={compareZ} onCompareChange={setCompareZ}
          onAddToBuilder={() => { useMoleculeStore.getState().addAtom(selected.symbol); onNavigate?.("builder"); }}
          onQuizMe={() => onNavigate?.("quiz")}
        />
      </main>
    );
  }
  const previewElement = elements.find((item) => item.z === previewZ) ?? elements[7];
  return (
    <main className="explorer">
      <div className="explorer-head quests-head">
        <div><h1>{t("periodicTitle", lang)}</h1><p className="muted">{t("periodicHint", lang)}</p></div>
        <div className="builder-stats"><span className="stat">{t("periodicProgress", lang)}: {formatNumber(visited.length, lang)} / {formatNumber(elements.length, lang)}</span></div>
      </div>
      <GuidedHint id="periodic" lang={lang} messageKey="hintPeriodic" />
      {previewElement && (
        <section className="periodic-spotlight panel-card" aria-label={t("periodicSpotlight", lang)}>
          <div className="periodic-spotlight-stage">
            <ElementAtom3D element={previewElement} lang={lang} />
          </div>
          <div className="periodic-spotlight-copy">
            <span className="match-badge structure">{t("periodicSpotlight", lang)}</span>
            <p className="spotlight-name"><strong dir="ltr">{previewElement.symbol}</strong> · {previewElement.name[lang]}</p>
            <p className="muted small">{t("periodicSpotlightHint", lang)}</p>
            <p className="muted small" dir="ltr">Z = {previewElement.z} · {formatNumber(previewElement.mass, lang, 2)}</p>
          </div>
        </section>
      )}
      <div className="ds-progress" aria-label={t("periodicProgress", lang)}><span style={{ width: `${Math.round((visited.length / elements.length) * 100)}%` }} /></div>
      <div className="explorer-controls">
        <input className="search" type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          placeholder={t("searchElements", lang)} aria-label={t("searchElements", lang)} />
        <div className="quick-filters" role="group" aria-label={t("quickFilters", lang)}>
          {(["all", "metal", "nonmetal", "gas"] as const).map((kind) => (
            <button key={kind} className={`pill ${quickFilter === kind ? "active" : ""}`} aria-pressed={quickFilter === kind} onClick={() => setQuickFilter(kind)}>
              {t(kind === "all" ? "filterQuickAll" : kind === "metal" ? "filterQuickMetals" : kind === "nonmetal" ? "filterQuickNonmetals" : "filterQuickGases", lang)}
            </button>
          ))}
        </div>
      </div>
      <details className="panel-card periodic-more">
        <summary>{t("periodicMore", lang)}</summary>
        <div className="filter-grid">
          <label className="flask-select"><span>{t("filterGroup", lang)}</span>
            <select value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)} aria-label={t("filterGroup", lang)}>
              <option value="all">{t("allElements", lang)}</option>
              {Array.from({ length: 18 }, (_, index) => index + 1).map((group) => <option key={group} value={group}>{formatNumber(group, lang)}</option>)}
            </select>
          </label>
          <label className="flask-select"><span>{t("filterBlock", lang)}</span>
            <select value={blockFilter} onChange={(event) => setBlockFilter(event.target.value)} aria-label={t("filterBlock", lang)}>
              <option value="all">{t("allElements", lang)}</option>
              {["s", "p", "d", "f"].map((block) => <option key={block} value={block}>{isolateLtr(block)}</option>)}
            </select>
          </label>
          <label className="flask-select"><span>{t("filterState", lang)}</span>
            <select value={stateFilter} onChange={(event) => setStateFilter(event.target.value)} aria-label={t("filterState", lang)}>
              <option value="all">{t("allElements", lang)}</option>
              {["solid", "liquid", "gas", "unknown"].map((state) => <option key={state} value={state}>{t(STATE_KEY[state] ?? "phase_unknown", lang)}</option>)}
            </select>
          </label>
          <label className="flask-select"><span>{t("filterMetalType", lang)}</span>
            <select value={metalFilter} onChange={(event) => setMetalFilter(event.target.value)} aria-label={t("filterMetalType", lang)}>
              <option value="all">{t("allElements", lang)}</option>
              {(["metal", "metalloid", "nonmetal", "noble-gas"] as MetalType[]).map((metal) => <option key={metal} value={metal}>{t(METAL_KEY[metal] ?? "filterMetalType", lang)}</option>)}
            </select>
          </label>
        </div>
      <div className="heatmap-controls">
        <span className="muted small">{t("heatmap", lang)}:</span>
        <div className="segmented" role="group" aria-label={t("heatmap", lang)}>
          {([
            ["family", "heatmapFamily"],
            ["electronegativity", "heatmapElectronegativity"],
            ["radius", "heatmapRadius"],
            ["ionization", "heatmapIonization"],
            ["melting", "heatmapMelting"]
          ] as Array<[HeatmapMode, StringKey]>).map(([mode, key]) => (
            <button key={mode} className={heatmap === mode ? "active" : ""} aria-pressed={heatmap === mode} onClick={() => setHeatmap(mode)}>
              {t(key, lang)}
            </button>
          ))}
        </div>
      </div>
      </details>
      <div className="chips" role="group" aria-label={t("category", lang)}>
        <button className={`pill ${category === "all" ? "active" : ""}`} onClick={() => setCategory("all")}>{t("allElements", lang)}</button>
        {categories.map((cat) => (
          <button key={cat} className={`pill ${category === cat ? "active" : ""}`} onClick={() => setCategory(cat)}>
            {categoryLabels[cat]?.[lang] ?? cat}
          </button>
        ))}
      </div>
      {heatmap !== "family" && (
        <div className="heat-legend" aria-hidden="true">
          <span>{t("heatmapLegendLow", lang)} {formatNumber(heatRange.min, lang, heatmap === "electronegativity" ? 2 : 0)}</span>
          <div className="heat-gradient" />
          <span>{t("heatmapLegendHigh", lang)} {formatNumber(heatRange.max, lang, heatmap === "electronegativity" ? 2 : 0)}</span>
        </div>
      )}
      {filtered.length === 0 ? (
        <p className="empty">{t("noElementsFound", lang)}</p>
      ) : (
        <div className="periodic-wrap" dir="ltr">
          <div className="periodic-grid" key={`${category}-${quickFilter}-${heatmap}-${metalFilter}-${stateFilter}`}>
            {filtered.map((el, tileIndex) => {
              const col = el.group ?? (el.z <= 71 ? el.z - 54 : el.z - 86);
              const row = el.group === null ? (el.z <= 71 ? 9 : 10) : el.period;
              const rawHeat = heatmap === "family" ? null : heatValue(el, heatmap);
              const intensity = rawHeat === null || rawHeat <= 0 ? null : Math.max(0, Math.min(1, (rawHeat - heatRange.min) / Math.max(1e-9, heatRange.max - heatRange.min)));
              const tileStyle = {
                gridColumn: col, gridRow: row, borderColor: el.color, "--tile-i": tileIndex,
                ...(heatmap !== "family" ? {
                  background: intensity === null
                    ? "repeating-linear-gradient(45deg, var(--panel), var(--panel) 6px, color-mix(in srgb, var(--text) 10%, var(--panel)) 6px, color-mix(in srgb, var(--text) 10%, var(--panel)) 12px)"
                    : `color-mix(in srgb, var(--accent-explore) ${Math.round(14 + intensity * 66)}%, var(--panel))`
                } : {})
              } as CSSProperties;
              return (
                <button key={el.z} data-z={el.z} className={`element-tile ${heatmap !== "family" ? "heat-tile" : ""}`} style={tileStyle}
                  onMouseEnter={() => setPreviewZ(el.z)} onFocus={() => setPreviewZ(el.z)}
                  onClick={() => { setCompareZ(null); setSelectedZ(el.z); }} aria-label={`${el.name.en} ${el.name.fa} ${el.symbol}`} title={`${el.name.en} · ${el.name.fa}`}>
                  <span className="tile-z">{formatNumber(el.z, lang)}</span>
                  <span className="tile-symbol" style={heatmap === "family" ? { color: el.color } : undefined}>{el.symbol}</span>
                  <span className="tile-name">{el.name[lang]}</span>
                  {heatmap !== "family" && (
                    <span className="tile-heat-value">{rawHeat === null || rawHeat <= 0 ? "—" : formatNumber(rawHeat, lang, heatmap === "electronegativity" ? 2 : 0)}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
      {heatmap === "ionization" && <p className="muted small">{t("trendsScopeNote", lang)}</p>}
      <section className="panel-card chemistry-depth" aria-labelledby="trends-title">
        <h2 id="trends-title">{t("trendsTitle", lang)}</h2>
        <h3>{t("trendChartTitle", lang)}</h3>
        <div className="trend-controls">
          <label className="flask-select"><span>{t("trendProperty", lang)}</span>
            <select value={chartProperty} onChange={(event) => setChartProperty(event.target.value as typeof chartProperty)} aria-label={t("trendProperty", lang)}>
              <option value="electronegativity">{t("electronegativity", lang)}</option>
              <option value="radius">{t("radius", lang)}</option>
              <option value="ionization">{t("ionizationEnergy", lang)}</option>
              <option value="melting">{t("meltingPoint", lang)}</option>
            </select>
          </label>
          <label className="flask-select"><span>{t("trendAxisPeriod", lang)}</span>
            <select value={chartAxis === "period" ? String(chartIndex) : "p"} onChange={(event) => { setChartAxis("period"); setChartIndex(Number(event.target.value.replace("p", "")) || 1); }} aria-label={t("trendAxisPeriod", lang)}>
              {[1, 2, 3, 4, 5, 6, 7].map((period) => <option key={period} value={`p${period}`}>{formatNumber(period, lang)}</option>)}
            </select>
          </label>
          <label className="flask-select"><span>{t("trendAxisGroup", lang)}</span>
            <select value={chartAxis === "group" ? String(chartIndex) : "g"} onChange={(event) => { setChartAxis("group"); setChartIndex(Number(event.target.value.replace("g", "")) || 1); }} aria-label={t("trendAxisGroup", lang)}>
              {Array.from({ length: 18 }, (_, i) => i + 1).map((group) => <option key={group} value={`g${group}`}>{formatNumber(group, lang)}</option>)}
            </select>
          </label>
        </div>
        <svg className="trend-chart" viewBox="0 0 320 140" role="img" aria-label={t("trendChartTitle", lang)}>
          <polyline points={trendChart.points.map((point) => `${point.x},${point.y}`).join(" ")} fill="none" stroke="var(--accent-explore)" strokeWidth="2" />
          {trendChart.points.map((point) => (
            <circle key={point.symbol} cx={point.x} cy={point.y} r="3.5" fill="var(--accent-build)">
              <title>{`${point.symbol}: ${point.value}`}</title>
            </circle>
          ))}
          {trendChart.points.map((point) => (
            <text key={`label-${point.symbol}`} x={point.x} y={134} textAnchor="middle" fontSize="8" fill="var(--text-muted)">{point.symbol}</text>
          ))}
        </svg>
        <div className="depth-grid">
          {periodicTrendNotes.map((note) => (
            <article key={note.id} className="depth-card">
              <h3>{note.title[lang]}</h3>
              <p>{note.body[lang]}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
