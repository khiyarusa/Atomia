import { useMemo, useState } from "react";
import { compoundByFormula, findReaction, reactantFormulas, type ReactionDataLike } from "@atomia/data";
import { isolateLtr, t, type Lang } from "@atomia/ui";
import { playSound } from "./sounds";
const SUGGESTIONS: Array<[string, string]> = [["H2", "O2"], ["HCl", "NaOH"], ["Zn", "HCl"], ["AgNO3", "NaCl"]];
export function ReactionsLab({ lang }: { lang: Lang }) {
  const formulas = useMemo(() => reactantFormulas(), []);
  const [first, setFirst] = useState("H2");
  const [second, setSecond] = useState("O2");
  const [result, setResult] = useState<ReactionDataLike | null>(null);
  const [tried, setTried] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  function nameFor(formula: string): string { return compoundByFormula(formula)?.name[lang] ?? formula; }
  function mix(a = first, b = second) {
    if (!a || !b) return;
    const found = findReaction([a, b]) ?? null;
    playSound(found ? "mix" : "soft");
    setResult(found); setTried(true); setAnimationKey((key) => key + 1);
  }
  function pick(a: string, b: string) { setFirst(a); setSecond(b); mix(a, b); }
  const effect = result?.effects[0] ?? "none";
  const primaryColor = effect === "color" ? "#a855f7" : effect === "precipitate" ? "#fbbf24" : effect === "bubbles" ? "#38bdf8" : effect === "flame" ? "#f97316" : "#60a5fa";
  return (
    <main className="reactions">
      <div className="explorer-head">
        <div><h1>{t("reactionsTitle", lang)}</h1><p className="muted">{t("reactionsHint", lang)}</p></div>
      </div>
      <div className="reaction-layout">
        <section className="stage-panel reaction-stage" aria-label={t("reactionsTitle", lang)}>
          <div className="flasks" key={animationKey} dir="ltr">
            <div className="flask">
              <div className="flask-neck" />
              <div className="flask-body">
                <div className="liquid" style={{ background: `linear-gradient(180deg, ${primaryColor}55, ${primaryColor})` }} />
                {result && (effect === "bubbles" || result.effects.includes("bubbles")) && (
                  <div className="bubbles" aria-hidden="true">{Array.from({ length: 7 }).map((_, i) => <span key={i} style={{ left: `${12 + i * 11}%`, animationDelay: `${i * 0.16}s` }} />)}</div>
                )}
              </div>
              <span className="flask-label">{isolateLtr(first)}</span>
            </div>
            <div className={`mix-symbol ${result ? "active" : ""}`} aria-hidden="true">{result ? "✦" : "+"}</div>
            <div className="flask">
              <div className="flask-neck" />
              <div className="flask-body">
                <div className="liquid" style={{ background: `linear-gradient(180deg, ${primaryColor}44, ${primaryColor}cc)` }} />
                {result && result.effects.includes("flame") && <div className="flame" aria-hidden="true" />}
              </div>
              <span className="flask-label">{isolateLtr(second)}</span>
            </div>
          </div>
          {result && (
            <div className="effect-badges" aria-hidden="true">
              {result.effects.map((item) => <span key={item} className="effect-badge">{t(`effect_${item}` as Parameters<typeof t>[0], lang)}</span>)}
            </div>
          )}
        </section>
        <aside className="builder-side">
          <section className="panel-card">
            <h2>{t("pickReactants", lang)}</h2>
            <label className="flask-select"><span>{t("flaskA", lang)}</span>
              <select value={first} onChange={(event) => { setFirst(event.target.value); setResult(null); setTried(false); }}>
                {formulas.map((formula) => <option key={formula} value={formula}>{formula} — {nameFor(formula)}</option>)}
              </select>
            </label>
            <label className="flask-select"><span>{t("flaskB", lang)}</span>
              <select value={second} onChange={(event) => { setSecond(event.target.value); setResult(null); setTried(false); }}>
                {formulas.map((formula) => <option key={formula} value={formula}>{formula} — {nameFor(formula)}</option>)}
              </select>
            </label>
            <button className="primary" onClick={() => mix()} disabled={!first || !second}>{t("mix", lang)}</button>
            <p className="muted small">{t("mixHint", lang)}</p>
          </section>
          <section className="panel-card">
            <h2>{t("tryThese", lang)}</h2>
            <div className="suggestion-row">
              {SUGGESTIONS.map(([a, b]) => <button key={`${a}-${b}`} className="chip small-chip" onClick={() => pick(a, b)}><span dir="ltr">{a} + {b}</span></button>)}
            </div>
          </section>
        </aside>
      </div>
      {result ? (
        <section className="panel-card reaction-result" aria-live="polite">
          <div className="reaction-result-head">
            <h2>{result.name[lang]}</h2>
            <span className={`hazard-chip ${result.hazardLevel}`}>{t(`hazard_${result.hazardLevel}` as Parameters<typeof t>[0], lang)}</span>
          </div>
          <p className="equation" dir="ltr">{isolateLtr(result.equation)}</p>
          <div className="result-grid">
            <div><h3>{t("conditions", lang)}</h3><p>{result.conditions[lang]}</p></div>
            <div><h3>{t("observations", lang)}</h3><ul className="compact-list">{result.observations.map((item, index) => <li key={index}>{item[lang]}</li>)}</ul></div>
            <div><h3>{t("explanation", lang)}</h3><p>{result.explanation[lang]}</p></div>
          </div>
          <div className="compound-props hazard-box"><h3>{t("safetyInfo", lang)}</h3><p>{result.safety[lang]}</p></div>
          <p className="muted small"><strong>{t("sourceNote", lang)}:</strong> {result.sourceNote[lang]}</p>
        </section>
      ) : tried ? (
        <section className="panel-card reaction-result" role="status"><h2>{t("noReaction", lang)}</h2><p className="muted">{t("noReactionHint", lang)}</p></section>
      ) : (
        <p className="empty">{t("mixHint", lang)}</p>
      )}
    </main>
  );
}
