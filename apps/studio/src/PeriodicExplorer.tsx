import { useEffect, useMemo, useState } from "react";
import { categoryLabels, elements, type ElementData } from "@atomia/data";
import { formatNumber, isolateLtr, t, type Lang, type StringKey } from "@atomia/ui";
import { markPeriodicVisited, periodicVisited } from "./modeProgress";
const STATE_KEY: Record<string, StringKey> = { solid: "phase_solid", liquid: "phase_liquid", gas: "phase_gas", unknown: "phase_unknown" };

function num(value: number | null, lang: Lang, digits = 0): string {
  if (value === null || value === 0) return t("unknownValue", lang);
  return formatNumber(value, lang, digits);
}

function ElementDetail({ element, lang, onClose, onPrev, onNext }: { element: ElementData; lang: Lang; onClose: () => void; onPrev: () => void; onNext: () => void; }) {
  const [copied, setCopied] = useState(false);
  async function copyFact() {
    const text = `${element.name[lang]} (${element.symbol}) — ${element.funFact[lang]}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { setCopied(false); }
  }
  const family = categoryLabels[element.category]?.[lang] ?? element.category;
  const rows: Array<[string, string]> = [
    [t("atomicNumber", lang), formatNumber(element.z, lang)],
    [t("atomicMass", lang), formatNumber(element.mass, lang, 3)],
    [t("category", lang), family],
    [t("period", lang), formatNumber(element.period, lang)],
    [t("group", lang), element.group === null ? t("unknownValue", lang) : formatNumber(element.group, lang)],
    [t("electronShells", lang), element.shells.map((s) => formatNumber(s, lang)).join(" · ")],
    [t("oxidationStates", lang), element.oxidationStates.map((v) => formatNumber(v, lang)).join(", ")],
    [t("radius", lang), num(element.radius, lang)],
    [t("electronegativity", lang), num(element.electronegativity, lang, 2)],
    [t("meltingPoint", lang), num(element.melting, lang)],
    [t("boilingPoint", lang), num(element.boiling, lang)],
    [t("density", lang), num(element.density, lang, 3)],
    [t("electronConfiguration", lang), isolateLtr(element.electronConfiguration)],
    [t("standardState", lang), t(STATE_KEY[element.standardState] ?? "phase_unknown", lang)]
  ];
  const rings = Math.max(1, Math.min(element.shells.length, 7));
  return (
    <section className="element-detail" aria-label={element.name[lang]}>
      <div className="builder-actions">
        <button className="chip" onClick={onClose}>← {t("close", lang)}</button>
        <button className="chip" onClick={onPrev}>{t("previousElement", lang)}</button>
        <button className="chip" onClick={onNext}>{t("nextElement", lang)}</button>
        <button className="chip" onClick={() => void copyFact()}>{copied ? t("copied", lang) : t("copyText", lang)}</button>
      </div>
      <div className="element-hero">
        <div className="atom-model" dir="ltr" aria-hidden="true">
          {Array.from({ length: rings }).map((_, i) => (
            <span key={i} className="orbit" style={{ width: `${46 + i * 26}px`, height: `${46 + i * 26}px` }} />
          ))}
          <span className="nucleus" style={{ background: element.color }}>{element.symbol}</span>
        </div>
        <div>
          <div className="row-actions">
            <h2>{element.name[lang]}</h2>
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
    </section>
  );
}

export function PeriodicExplorer({ lang }: { lang: Lang }) {
  const [selectedZ, setSelectedZ] = useState<number | null>(null);
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [visited, setVisited] = useState<number[]>(() => periodicVisited());
  useEffect(() => {
    if (selectedZ !== null) setVisited(markPeriodicVisited(selectedZ));
  }, [selectedZ]);
  function stepSelection(delta: number) {
    if (selectedZ === null) return;
    const index = elements.findIndex((el) => el.z === selectedZ);
    const next = (index + delta + elements.length) % elements.length;
    setSelectedZ(elements[next].z);
  }
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return elements.filter((el) => {
      if (category !== "all" && el.category !== category) return false;
      if (!q) return true;
      return el.name.en.toLowerCase().includes(q) || el.name.fa.includes(query.trim()) ||
        el.symbol.toLowerCase().includes(q) || String(el.z) === q;
    });
  }, [category, query]);
  const selected = selectedZ === null ? null : elements.find((el) => el.z === selectedZ) ?? null;
  const categories = Array.from(new Set(elements.map((el) => el.category)));
  if (selected) {
    return (
      <main className="explorer"><ElementDetail element={selected} lang={lang} onClose={() => setSelectedZ(null)} onPrev={() => stepSelection(-1)} onNext={() => stepSelection(1)} /></main>
    );
  }
  return (
    <main className="explorer">
      <div className="explorer-head quests-head">
        <div><h1>{t("periodicTitle", lang)}</h1><p className="muted">{t("periodicHint", lang)}</p></div>
        <div className="builder-stats"><span className="stat">{t("periodicProgress", lang)}: {formatNumber(visited.length, lang)} / {formatNumber(elements.length, lang)}</span></div>
      </div>
      <div className="ds-progress" aria-label={t("periodicProgress", lang)}><span style={{ width: `${Math.round((visited.length / elements.length) * 100)}%` }} /></div>
      <div className="explorer-controls">
        <input className="search" type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          placeholder={t("searchElements", lang)} aria-label={t("searchElements", lang)} />
        <div className="chips" role="group" aria-label={t("category", lang)}>
          <button className={`pill ${category === "all" ? "active" : ""}`} onClick={() => setCategory("all")}>{t("allElements", lang)}</button>
          {categories.map((cat) => (
            <button key={cat} className={`pill ${category === cat ? "active" : ""}`} onClick={() => setCategory(cat)}>
              {categoryLabels[cat]?.[lang] ?? cat}
            </button>
          ))}
        </div>
      </div>
      {filtered.length === 0 ? (
        <p className="empty">{t("noElementsFound", lang)}</p>
      ) : (
        <div className="periodic-wrap" dir="ltr">
          <div className="periodic-grid">
            {filtered.map((el) => {
              const col = el.group ?? (el.z <= 71 ? el.z - 54 : el.z - 86);
              const row = el.group === null ? (el.z <= 71 ? 8 : 9) : el.period;
              return (
                <button key={el.z} className="element-tile" style={{ gridColumn: col, gridRow: row, borderColor: el.color }}
                  onClick={() => setSelectedZ(el.z)} aria-label={`${el.name.en} ${el.name.fa} ${el.symbol}`} title={`${el.name.en} · ${el.name.fa}`}>
                  <span className="tile-z">{el.z}</span>
                  <span className="tile-symbol" style={{ color: el.color }}>{el.symbol}</span>
                  <span className="tile-name">{el.name[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </main>
  );
}
