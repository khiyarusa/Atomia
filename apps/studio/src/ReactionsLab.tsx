import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { balanceEquation, humanizeMessage, rateFactor, stoichiometry } from "@atomia/chem";
import { compoundByFormula, electrochemistryBasics, findReactions, organicFunctionalGroups, reactantFormulas, reactionCategories, reactions, solubilityExamples, solubilityRules, hazardStyle, type ReactionDataLike } from "@atomia/data";
import { formatNumber, isolateLtr, t, type Lang, type StringKey } from "@atomia/ui";
import { markReactionDiscovered, reactionsDiscovered } from "./modeProgress";
import { playSound } from "./sounds";
import { pushToast } from "./toast";
import { SolutionTools } from "./SolutionTools";
import { reactionVisuals } from "./reactionEffects";
import { GuidedHint } from "./GuidedHint";
const SUGGESTIONS: Array<[string, string]> = [["H2", "O2"], ["HCl", "NaOH"], ["Zn", "HCl"], ["AgNO3", "NaCl"], ["H2O2", ""]];
export function ReactionsLab({ lang }: { lang: Lang }) {
  const formulas = useMemo(() => reactantFormulas(), []);
  const [first, setFirst] = useState("H2");
  const [second, setSecond] = useState("O2");
  const [result, setResult] = useState<ReactionDataLike | null>(null);
  const [pathways, setPathways] = useState<ReactionDataLike[]>([]);
  const [tried, setTried] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const [discovered, setDiscovered] = useState<string[]>(() => reactionsDiscovered().filter((id) => reactions.some((reaction) => reaction.id === id)));
  const [copied, setCopied] = useState(false);
  const [prediction, setPrediction] = useState<"yes" | "no" | null>(null);
  const [temperature, setTemperature] = useState(298);
  const [catalogCategory, setCatalogCategory] = useState("all");
  function nameFor(formula: string): string { return compoundByFormula(formula)?.name[lang] ?? formula; }
  function mix(a = first, b = second) {
    if (!a) return;
    const candidates = b && b !== a ? findReactions([a, b]) : (!b ? findReactions([a]) : []);
    const found = candidates[0] ?? null;
    playSound(found ? "mix" : "soft");
    setResult(found); setPathways(candidates); setTried(true); setAnimationKey((key) => key + 1); setCopied(false);
    if (found) setDiscovered(markReactionDiscovered(found.id).filter((id) => reactions.some((reaction) => reaction.id === id)));
  }
  function pick(a: string, b: string) { setFirst(a); setSecond(b); setPrediction(null); mix(a, b); }
  function replayAnimation() {
    if (!result) return;
    playSound("mix");
    setAnimationKey((key) => key + 1);
  }
  function choosePathway(reaction: ReactionDataLike) {
    setResult(reaction);
    setAnimationKey((key) => key + 1);
    setCopied(false);
    setDiscovered(markReactionDiscovered(reaction.id).filter((id) => reactions.some((item) => item.id === id)));
  }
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
  const fx = useMemo(() => reactionVisuals({
    effects: result?.effects ?? [], energyDirection: result?.energyDirection ?? "neutral", temperature, category: result?.category
  }), [result, temperature]);
  const fxStyle = { "--fx-rate": fx.rate, "--fx-glow": fx.glow, "--fx-shimmer": fx.shimmer } as CSSProperties;
  return (
    <main className="reactions">
      <div className="explorer-head quests-head">
        <div><h1>{t("reactionsTitle", lang)}</h1><p className="muted">{t("reactionsHint", lang)}</p></div>
        <div className="builder-stats">
          <span className="stat">{t("reactionCatalog", lang)}: {formatNumber(discovered.length, lang)} / {formatNumber(reactions.length, lang)}</span>
        </div>
      </div>
      <GuidedHint id="reactions" lang={lang} messageKey="hintReactions" />
      <div className="ds-progress" aria-label={t("reactionCatalog", lang)}><span style={{ width: `${Math.round((discovered.length / Math.max(1, reactions.length)) * 100)}%` }} /></div>
      <div className="reaction-layout">
        <section className={`stage-panel reaction-stage phase-${fx.pace}`} style={fxStyle} data-fx-rate={fx.rate} data-fx-glow={fx.glow} aria-label={t("reactionsTitle", lang)}>
          {result && <div className="reaction-glow" style={{ opacity: fx.glow }} aria-hidden="true" />}
          {result && fx.colorWave && <div className="color-wave" style={{ animationDuration: `${Math.max(0.5, 1.8 / fx.rate)}s` }} aria-hidden="true" />}
          <div className="flasks" key={animationKey} dir="ltr">
            <div className="flask">
              <div className="flask-neck" />
              <div className="flask-body">
                <div className="liquid" style={{ background: `linear-gradient(180deg, ${primaryColor}55, ${primaryColor})` }} />
                {result && result.effects.includes("bubbles") && (
                  <div className="bubbles" aria-hidden="true">{Array.from({ length: fx.fizzCount }).map((_, i) => <span key={i} style={{ left: `${8 + (i * 84) / Math.max(1, fx.fizzCount)}%`, animationDelay: `${(i * 0.11) / fx.rate}s`, animationDuration: `${fx.bubbleDuration * (0.8 + (i % 4) * 0.12)}s` }} />)}</div>
                )}
                {result && result.effects.includes("precipitate") && (
                  <div className="precipitate" aria-hidden="true">{Array.from({ length: Math.min(14, 8 + Math.round(fx.rate * 3)) }).map((_, i) => <span key={i} style={{ left: `${7 + i * 6.5}%`, animationDelay: `${(i * 0.16) / fx.rate}s`, animationDuration: `${Math.max(0.9, 1.8 / fx.rate)}s` }} />)}</div>
                )}
                {result && result.effects.includes("heat") && <div className="heat-shimmer" style={{ opacity: fx.shimmer, animationDuration: `${Math.max(0.5, 1.6 / fx.rate)}s` }} aria-hidden="true" />}
              </div>
              <span className="flask-label">{isolateLtr(first)}</span>
            </div>
            <div className={`mix-symbol ${result ? "active" : ""}`} aria-hidden="true">{result ? "✦" : "+"}</div>
            <div className="flask">
              <div className="flask-neck" />
              <div className="flask-body">
                <div className="liquid" style={{ background: `linear-gradient(180deg, ${primaryColor}44, ${primaryColor}cc)` }} />
                {result && (result.effects.includes("flame") || result.effects.includes("heat")) && <div className="flame" style={{ animationDuration: `${Math.max(180, 520 / Math.max(0.5, fx.rate))}ms` }} aria-hidden="true" />}
                {result && result.effects.includes("bubbles") && (
                  <div className="bubbles" aria-hidden="true">{Array.from({ length: Math.max(3, Math.round(fx.fizzCount * 0.6)) }).map((_, i) => <span key={i} style={{ left: `${14 + (i * 72) / Math.max(1, Math.round(fx.fizzCount * 0.6))}%`, animationDelay: `${(0.1 + i * 0.13) / fx.rate}s`, animationDuration: `${fx.bubbleDuration * (0.85 + (i % 3) * 0.14)}s` }} />)}</div>
                )}
                {result && result.effects.includes("heat") && <div className="heat-shimmer" style={{ opacity: fx.shimmer, animationDuration: `${Math.max(0.5, 1.6 / fx.rate)}s` }} aria-hidden="true" />}
              </div>
              {result && result.effects.includes("smoke") && (
                <div className="smoke" aria-hidden="true">{Array.from({ length: 5 }).map((_, i) => <span key={i} style={{ left: `${20 + i * 14}%`, animationDelay: `${(i * 0.22) / fx.rate}s`, animationDuration: `${Math.max(1, 2.4 / fx.rate)}s` }} />)}</div>
              )}
              {result && fx.steam && (
                <div className="steam" aria-hidden="true">{Array.from({ length: 3 }).map((_, i) => <span key={i} style={{ left: `${30 + i * 20}%`, animationDelay: `${(i * 0.3) / fx.rate}s`, animationDuration: `${Math.max(1.1, 2.8 / fx.rate)}s` }} />)}</div>
              )}
              <span className="flask-label">{second ? isolateLtr(second) : "—"}</span>
            </div>
          </div>
          {result && (
            <div className="effect-badges" aria-hidden="true">
              {result.effects.map((item) => <span key={item} className="effect-badge">{t(`effect_${item}` as StringKey, lang)}</span>)}
              <span className="effect-badge pace-badge">{t(`pace_${fx.pace}` as StringKey, lang)} · {isolateLtr(`${formatNumber(fx.rate, lang, 1)}×`)}</span>
            </div>
          )}
        </section>
        <aside className="builder-side">
          <section className="panel-card">
            <h2>{t("pickReactants", lang)}</h2>
            <label className="flask-select"><span>{t("flaskA", lang)}</span>
              <select value={first} onChange={(event) => { setFirst(event.target.value); setResult(null); setPathways([]); setTried(false); setPrediction(null); }}>
                {formulas.map((formula) => <option key={formula} value={formula}>{formula} — {nameFor(formula)}</option>)}
              </select>
            </label>
            <label className="flask-select"><span>{t("flaskB", lang)}</span>
              <select value={second} onChange={(event) => { setSecond(event.target.value); setResult(null); setPathways([]); setTried(false); setPrediction(null); }}>
                <option value="">{t("singleSubstance", lang)}</option>
                {formulas.map((formula) => <option key={formula} value={formula}>{formula} — {nameFor(formula)}</option>)}
              </select>
            </label>
            <div className="predict-box">
              <span className="muted small">{t("predictTitle", lang)}</span>
              <div className="chips" role="group" aria-label={t("predictTitle", lang)}>
                <button className={`pill ${prediction === "yes" ? "active" : ""}`} aria-pressed={prediction === "yes"} onClick={() => setPrediction("yes")}>{t("predictYes", lang)}</button>
                <button className={`pill ${prediction === "no" ? "active" : ""}`} aria-pressed={prediction === "no"} onClick={() => setPrediction("no")}>{t("predictNo", lang)}</button>
              </div>
            </div>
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
          <details className="panel-card">
            <summary>{t("reactionCatalogTitle", lang)}</summary>
            <label className="flask-select">
              <span>{t("filterCategory", lang)}</span>
              <select value={catalogCategory} onChange={(event) => setCatalogCategory(event.target.value)} aria-label={t("filterCategory", lang)}>
                <option value="all">{t("allElements", lang)}</option>
                {reactionCategories().map((category) => <option key={category} value={category}>{t(`category_${category}` as StringKey, lang)}</option>)}
              </select>
            </label>
            <div className="catalog-list">
              {reactions.filter((reaction) => catalogCategory === "all" || reaction.category === catalogCategory).map((reaction) => (
                <button key={reaction.id} className="chip small-chip" onClick={() => pick(reaction.reactants[0], reaction.reactants[1] ?? "")} title={reaction.name[lang]}>
                  <span dir="ltr">{isolateLtr(reaction.equation)}</span>
                </button>
              ))}
            </div>
          </details>
        </aside>
      </div>
      {result ? (
        <section className="panel-card reaction-result">
          <p className="sr-only" role="status">{t("narrationReaction", lang).replace("{name}", result.name[lang]).replace("{equation}", result.equation).replace("{observation}", result.observations[0]?.[lang] ?? "")}</p>
          <div className="reaction-result-head">
            <h2>{result.name[lang]}</h2>
            <div className="row-actions">
              <button className="chip small-chip" onClick={replayAnimation}>{t("replay", lang)}</button>
              <button className="chip small-chip" onClick={() => void copySummary()}>{copied ? t("copied", lang) : t("copyText", lang)}</button>
              <span className="match-badge formula">{t(`category_${result.category}` as StringKey, lang)}</span>
              <span className="match-badge structure">{t(`energy_${result.energyDirection}` as StringKey, lang)}</span>
              <span className={`hazard-chip ${result.hazardLevel}`}><span aria-hidden="true">{hazardStyle(result.hazardLevel).icon}</span> {t(`hazard_${result.hazardLevel}` as StringKey, lang)}</span>
            </div>
          </div>
          {tried && prediction !== null && (
            <p className={`prediction-result ${prediction === (result ? "yes" : "no") ? "ok" : "warn"}`} role="status">
              {prediction === (result ? "yes" : "no") ? t("predictionCorrect", lang) : t("predictionWrong", lang)}
            </p>
          )}
          {pathways.length > 1 && (
            <div className="pathway-row" role="group" aria-label={t("reactionPathways", lang)}>
              <span className="muted small">{t("reactionPathways", lang)}:</span>
              {pathways.map((pathway) => (
                <button key={pathway.id} className={`chip small-chip ${result.id === pathway.id ? "active" : ""}`} aria-pressed={result.id === pathway.id} onClick={() => choosePathway(pathway)}>
                  {pathway.name[lang]}
                </button>
              ))}
            </div>
          )}
          <p className="equation" dir="ltr">{isolateLtr(result.equation)}</p>
          <div className="result-grid">
            <div><h3>{t("conditions", lang)}</h3><p>{result.conditions[lang]}</p></div>
            <div><h3>{t("observations", lang)}</h3><ul className="compact-list">{result.observations.map((item, index) => <li key={index}>{item[lang]}</li>)}</ul></div>
            <div><h3>{t("explanation", lang)}</h3><p>{result.explanation[lang]}</p></div>
          </div>
          <StoichiometryCard reaction={result} lang={lang} />
          <div className="temperature-effect">
            <label className="slider-row">
              <span>{t("temperatureEffect", lang)}: <strong>{isolateLtr(formatNumber(temperature, lang))} K</strong></span>
              <input type="range" min={200} max={1000} step={5} value={temperature} onChange={(event) => setTemperature(Number(event.target.value))} aria-label={t("temperature", lang)} />
            </label>
            <p className="muted small">{t(result.energyDirection === "exothermic" ? "tempEffectExo" : result.energyDirection === "endothermic" ? "tempEffectEndo" : "tempEffectNeutral", lang)} {t("reactionRateHint", lang)}</p>
          </div>
          <RateModelCard lang={lang} temperature={temperature} />
          <div className="compound-props hazard-box"><h3>{t("safetyInfo", lang)}</h3><p>{result.safety[lang]}</p><p className="small"><strong>{t("hazard_" + result.hazardLevel as StringKey, lang)}:</strong> {hazardStyle(result.hazardLevel).guide[lang]}</p></div>
          <p className="muted small"><strong>{t("sourceNote", lang)}:</strong> {result.sourceNote[lang]}</p>
        </section>
      ) : tried ? (
        <section className="panel-card reaction-result" role="status">
          <p className="sr-only">{t("narrationNoReaction", lang)}</p>
          {prediction !== null && (
            <p className={`prediction-result ${prediction === "no" ? "ok" : "warn"}`}>
              {prediction === "no" ? t("predictionCorrect", lang) : t("predictionWrong", lang)}
            </p>
          )}
          <h2>{t("noReaction", lang)}</h2><p className="muted">{t("noReactionHint", lang)}</p>
        </section>
      ) : (
        <p className="empty">{t("mixHint", lang)}</p>
      )}
      <SolutionTools lang={lang} />
      <ChemistryDepthSection lang={lang} />
    </main>
  );
}

function RateModelCard({ lang, temperature }: { lang: Lang; temperature: number }) {
  const [concentration, setConcentration] = useState(1);
  const [surfaceArea, setSurfaceArea] = useState(1);
  const [catalyst, setCatalyst] = useState(false);
  const result = rateFactor({ temperatureK: temperature, concentration, catalyst, surfaceArea });
  return (
    <div className="rate-model">
      <h3>{t("rateFactorsTitle", lang)}</h3>
      <label className="slider-row">
        <span>{t("concentrationFactorLabel", lang)}: <strong>{isolateLtr(`×${formatNumber(concentration, lang, 2)}`)}</strong></span>
        <input type="range" min={0.25} max={2} step={0.25} value={concentration} onChange={(event) => setConcentration(Number(event.target.value))} aria-label={t("concentrationFactorLabel", lang)} />
      </label>
      <label className="slider-row">
        <span>{t("surfaceAreaLabel", lang)}: <strong>{isolateLtr(`×${formatNumber(surfaceArea, lang, 2)}`)}</strong></span>
        <input type="range" min={1} max={2} step={0.25} value={surfaceArea} onChange={(event) => setSurfaceArea(Number(event.target.value))} aria-label={t("surfaceAreaLabel", lang)} />
      </label>
      <div className="builder-actions">
        <button className={`chip ${catalyst ? "active" : ""}`} aria-pressed={catalyst} onClick={() => setCatalyst((value) => !value)}>{t("catalystLabel", lang)}</button>
        <span className="equation-small" role="status">{t("rateFactorResult", lang).replace("{factor}", formatNumber(result.factor, lang, 2))}</span>
      </div>
      <p className="muted small"><strong>{t("modelLabel", lang)}:</strong> {t("rateFactorNote", lang)}</p>
    </div>
  );
}

function ChemistryDepthSection({ lang }: { lang: Lang }) {
  return (
    <section className="panel-card chemistry-depth" aria-labelledby="chemistry-depth-title">
      <h2 id="chemistry-depth-title">{t("chemistryDepthTitle", lang)}</h2>
      <details>
        <summary>{t("solubilityTitle", lang)}</summary>
        <p className="muted small">{t("solubilityNote", lang)}</p>
        <div className="depth-grid">
          {solubilityRules.map((rule) => (
            <article key={rule.id} className="depth-card">
              <h3>{rule.soluble ? "✓ " : "○ "}{rule.rule[lang]}</h3>
              {rule.exceptions.map((exception, index) => <p key={index}>{exception[lang]}</p>)}
            </article>
          ))}
        </div>
        <div className="chips">
          {solubilityExamples.map((example) => (
            <span key={example.formula} className={`pill ${example.soluble ? "" : "active"}`} title={example.reason[lang]}>
              <span dir="ltr">{isolateLtr(example.formula)}</span> · {example.name[lang]} · {example.soluble ? "✓" : "↓"}
            </span>
          ))}
        </div>
      </details>
      <details>
        <summary>{t("electrochemistryTitle", lang)}</summary>
        <div className="depth-grid">
          {electrochemistryBasics.map((card) => (
            <article key={card.id} className="depth-card">
              <h3>{card.title[lang]}</h3>
              <p>{card.body[lang]}</p>
            </article>
          ))}
        </div>
      </details>
      <details>
        <summary>{t("organicBasicsTitle", lang)}</summary>
        <div className="depth-grid">
          {organicFunctionalGroups.map((group) => (
            <article key={group.id} className="depth-card">
              <h3>{group.name[lang]}</h3>
              <code dir="ltr">{group.pattern}</code>
              <p>{group.example[lang]}</p>
              <p>{group.note[lang]}</p>
            </article>
          ))}
        </div>
      </details>
    </section>
  );
}

function StoichiometryCard({ reaction, lang }: { reaction: ReactionDataLike; lang: Lang }) {
  const balanced = useMemo(() => {
    try { return balanceEquation(reaction.reactants, reaction.products); } catch { return null; }
  }, [reaction]);
  const [moles, setMoles] = useState<number[]>(() => reaction.reactants.map(() => 1));
  const [productIndex, setProductIndex] = useState(0);
  const [yieldPercent, setYieldPercent] = useState(100);
  useEffect(() => {
    setMoles(reaction.reactants.map(() => 1));
    setProductIndex(0);
    setYieldPercent(100);
  }, [reaction.id, reaction.reactants]);
  if (!balanced) return null;
  const safeProductIndex = Math.min(Math.max(0, productIndex), Math.max(0, reaction.products.length - 1));
  const currentMoles = reaction.reactants.map((_, index) => { const value = moles[index]; return Number.isFinite(value) ? value : 1; });
  let computed: ReturnType<typeof stoichiometry> | null = null;
  let error: string | null = null;
  try {
    computed = stoichiometry(balanced, { reactantMoles: currentMoles, productIndex: safeProductIndex, yieldPercent });
  } catch (caught) {
    error = humanizeMessage(caught)[lang];
  }
  const productFormula = reaction.products[safeProductIndex] ?? reaction.products[0];
  const theoreticalMassGrams = computed && computed.productMoles > 0
    ? computed.productMassGrams * (computed.theoreticalMoles / computed.productMoles)
    : 0;
  return (
    <div className="stoich-card">
      <h3>{t("stoichiometry", lang)}</h3>
      <div className="solution-inputs">
        {reaction.reactants.map((formula, index) => (
          <label key={`${formula}-${index}`} className="flask-select">
            <span>{t("molesOf", lang).replace("{substance}", formula)}</span>
            <input type="number" min={0} step={0.1} value={currentMoles[index]}
              onChange={(event) => setMoles((previous) => reaction.reactants.map((_, i) => i === index ? Number(event.target.value) : (previous[i] ?? 1)))} />
          </label>
        ))}
        {reaction.products.length > 1 && (
          <label className="flask-select"><span>{t("theoreticalYield", lang)}</span>
            <select value={safeProductIndex} onChange={(event) => setProductIndex(Number(event.target.value))}>
              {reaction.products.map((product, index) => <option key={`${product}-${index}`} value={index}>{product}</option>)}
            </select>
          </label>
        )}
      </div>
      {error ? (
        <p className="valence-message danger" role="status">{error}</p>
      ) : computed ? (
        <div className="result-grid">
          <div><h3>{t("limitingReagent", lang)}</h3><p dir="ltr">{isolateLtr(reaction.reactants[computed.limitingReactantIndex])}</p></div>
          <div><h3>{t("theoreticalYield", lang)}</h3><p dir="ltr">{isolateLtr(productFormula)} · {isolateLtr(formatNumber(computed.theoreticalMoles, lang, 3))} mol · {isolateLtr(`${formatNumber(theoreticalMassGrams, lang, 2)} g`)}</p></div>
        </div>
      ) : null}
      {computed && (
        <>
          <label className="slider-row">
            <span>{t("yieldLabel", lang)}: <strong>{formatNumber(yieldPercent, lang)}%</strong></span>
            <input type="range" min={10} max={100} step={5} value={yieldPercent} onChange={(event) => setYieldPercent(Number(event.target.value))} aria-label={t("yieldLabel", lang)} />
          </label>
          <div className="yield-row">
            <p className="small"><strong>{t("actualProduct", lang)} ({formatNumber(yieldPercent, lang)}%):</strong> {isolateLtr(`${formatNumber(computed.productMassGrams, lang, 2)} g`)} · {isolateLtr(`${formatNumber(computed.productMoles, lang, 3)} mol`)}</p>
            <p className="muted small"><strong>{t("modelLabel", lang)}:</strong> {t("solutionApproxNote", lang)}</p>
          </div>
        </>
      )}
    </div>
  );
}
