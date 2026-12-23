import { useMemo, useState } from "react";
import { compoundByFormula, findReaction, reactantFormulas, reactions, type ReactionDataLike } from "@atomia/data";
import { formatNumber, isolateLtr, t, type Lang } from "@atomia/ui";
import { markReactionDiscovered, reactionsDiscovered } from "./modeProgress";
import { playSound } from "./sounds";
import { pushToast } from "./toast";
const SUGGESTIONS: Array<[string, string]> = [["H2", "O2"], ["HCl", "NaOH"], ["Zn", "HCl"], ["AgNO3", "NaCl"], ["H2O2", ""]];
export function ReactionsLab({ lang }: { lang: Lang }) {
  const formulas = useMemo(() => reactantFormulas(), []);
  const [first, setFirst] = useState("H2");
  const [second, setSecond] = useState("O2");
  const [result, setResult] = useState<ReactionDataLike | null>(null);
  const [tried, setTried] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const [discovered, setDiscovered] = useState<string[]>(() => reactionsDiscovered().filter((id) => reactions.some((reaction) => reaction.id === id)));
  const [copied, setCopied] = useState(false);
  function nameFor(formula: string): string { return compoundByFormula(formula)?.name[lang] ?? formula; }
  function mix(a = first, b = second) {
    if (!a) return;
    const found = (b && b !== a ? findReaction([a, b]) : undefined) ?? findReaction([a]) ?? null;
    playSound(found ? "mix" : "soft");
    setResult(found); setTried(true); setAnimationKey((key) => key + 1); setCopied(false);
    if (found) setDiscovered(markReactionDiscovered(found.id).filter((id) => reactions.some((reaction) => reaction.id === id)));
  }
  function pick(a: string, b: string) { setFirst(a); setSecond(b); mix(a, b); }
  function surprise() {
    const twoReactant = reactions.filter((reaction) => reaction.reactants.length === 2);
    const single = reactions.filter((reaction) => reaction.reactants.length === 1);
    const pool = Math.random() > 0.2 || single.length === 0 ? twoReactant : single;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    pick(chosen.reactants[0], chosen.reactants[1] ?? "");
  }
  async function copySummary() {
    if (!result) return;
    const text = `${result.name[lang]}\n${result.equation}\n${result.explanation[lang]}\n${t("safetyInfo", lang)}: ${result.safety[lang]}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      pushToast(t("copied", lang), "success");
    } catch {
      setCopied(false);
      pushToast(t("copyFailed", lang), "error");
    }
  }
  const recent = reactions.filter((reaction) => discovered.includes(reaction.id)).slice(-5).reverse();
  const effect = result?.effects[0] ?? "none";
  const primaryColor = effect === "color" ? "#a855f7" : effect === "precipitate" ? "#fbbf24" : effect === "bubbles" ? "#38bdf8" : effect === "flame" ? "#f97316" : "#60a5fa";
  return (
    <main className="reactions">
      <div className="explorer-head quests-head">
        <div><h1>{t("reactionsTitle", lang)}</h1><p className="muted">{t("reactionsHint", lang)}</p></div>
        <div className="builder-stats">
          <span className="stat">{t("reactionCatalog", lang)}: {formatNumber(discovered.length, lang)} / {formatNumber(reactions.length, lang)}</span>
        </div>
      </div>
      <div className="ds-progress" aria-label={t("reactionCatalog", lang)}><span style={{ width: `${Math.round((discovered.length / Math.max(1, reactions.length)) * 100)}%` }} /></div>
      <div className="reaction-layout">
        <section className="stage-panel reaction-stage" aria-label={t("reactionsTitle", lang)}>
          <div className="flasks" key={animationKey} dir="ltr">
            <div className="flask">
              <div className="flask-neck" />
              <div className="flask-body">
                <div className="liquid" style={{ background: `linear-gradient(180deg, ${primaryColor}55, ${primaryColor})` }} />
                {result && result.effects.includes("bubbles") && (
                  <div className="bubbles" aria-hidden="true">{Array.from({ length: 7 }).map((_, i) => <span key={i} style={{ left: `${12 + i * 11}%`, animationDelay: `${i * 0.16}s` }} />)}</div>
                )}
                {result && result.effects.includes("precipitate") && (
                  <div className="precipitate" aria-hidden="true">{Array.from({ length: 9 }).map((_, i) => <span key={i} style={{ left: `${8 + i * 10}%`, animationDelay: `${i * 0.18}s` }} />)}</div>
                )}
                {result && result.effects.includes("heat") && <div className="heat-shimmer" aria-hidden="true" />}
              </div>
              <span className="flask-label">{isolateLtr(first)}</span>
            </div>
            <div className={`mix-symbol ${result ? "active" : ""}`} aria-hidden="true">{result ? "✦" : "+"}</div>
            <div className="flask">
              <div className="flask-neck" />
              <div className="flask-body">
                <div className="liquid" style={{ background: `linear-gradient(180deg, ${primaryColor}44, ${primaryColor}cc)` }} />
                {result && (result.effects.includes("flame") || result.effects.includes("heat")) && <div className="flame" aria-hidden="true" />}
                {result && result.effects.includes("bubbles") && (
                  <div className="bubbles" aria-hidden="true">{Array.from({ length: 5 }).map((_, i) => <span key={i} style={{ left: `${18 + i * 14}%`, animationDelay: `${0.1 + i * 0.2}s` }} />)}</div>
                )}
                {result && result.effects.includes("heat") && <div className="heat-shimmer" aria-hidden="true" />}
              </div>
              {result && (result.effects.includes("smoke") || effect === "color") && (
                <div className="smoke" aria-hidden="true">{Array.from({ length: 5 }).map((_, i) => <span key={i} style={{ left: `${20 + i * 14}%`, animationDelay: `${i * 0.22}s` }} />)}</div>
              )}
              <span className="flask-label">{second ? isolateLtr(second) : "—"}</span>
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
                <option value="">{t("singleSubstance", lang)}</option>
                {formulas.map((formula) => <option key={formula} value={formula}>{formula} — {nameFor(formula)}</option>)}
              </select>
            </label>
            <div className="builder-actions">
              <button className="primary" onClick={() => mix()} disabled={!first}>{t("mix", lang)}</button>
              <button className="chip" onClick={surprise}>{t("surpriseMe", lang)}</button>
            </div>
            <p className="muted small">{t("reactionProgressHint", lang)}</p>
          </section>
          <section className="panel-card">
            <h2>{t("tryThese", lang)}</h2>
            <div className="suggestion-row">
              {SUGGESTIONS.map(([a, b]) => <button key={`${a}-${b}`} className="chip small-chip" onClick={() => pick(a, b)}><span dir="ltr">{b ? `${a} + ${b}` : a}</span></button>)}
            </div>
          </section>
          {recent.length > 0 && (
            <section className="panel-card">
              <h2>{t("recentDiscoveries", lang)}</h2>
              <div className="suggestion-row">
                {recent.map((reaction) => <button key={reaction.id} className="chip small-chip" onClick={() => pick(reaction.reactants[0], reaction.reactants[1] ?? "")}><span dir="ltr">{reaction.equation}</span></button>)}
              </div>
            </section>
          )}
        </aside>
      </div>
      {result ? (
        <section className="panel-card reaction-result" aria-live="polite">
          <div className="reaction-result-head">
            <h2>{result.name[lang]}</h2>
            <div className="row-actions">
              <button className="chip small-chip" onClick={() => void copySummary()}>{copied ? t("copied", lang) : t("copyText", lang)}</button>
              <span className={`hazard-chip ${result.hazardLevel}`}>{t(`hazard_${result.hazardLevel}` as Parameters<typeof t>[0], lang)}</span>
            </div>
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
