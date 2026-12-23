import { useMemo, useState } from "react";
import { humanizeMessage, phCategory, strongAcidPh, strongBasePh, titrationTitrantVolume } from "@atomia/chem";
import { indicators, indicatorReadingAt, INDICATOR_NOTE } from "@atomia/data";
import { formatNumber, isolateLtr, t, type Lang, type StringKey } from "@atomia/ui";

const PH_CATEGORY_KEY: Record<string, StringKey> = { acidic: "acidic", neutral: "neutral", basic: "basic" };

export function SolutionTools({ lang }: { lang: Lang }) {
  const [kind, setKind] = useState<"acid" | "base">("acid");
  const [milliMolar, setMilliMolar] = useState(10);
  const [analyteMolarity, setAnalyteMolarity] = useState(0.1);
  const [analyteVolumeMl, setAnalyteVolumeMl] = useState(25);
  const [titrantMolarity, setTitrantMolarity] = useState(0.1);
  const [moleRatio, setMoleRatio] = useState(1);
  const [indicatorId, setIndicatorId] = useState("universal");
  const indicator = indicators.find((item) => item.id === indicatorId) ?? indicators[0];

  const phResult = useMemo(() => {
    try {
      const molarity = milliMolar / 1000;
      const ph = kind === "acid" ? strongAcidPh(molarity) : strongBasePh(molarity);
      return { ph, label: phCategory(ph), error: null as string | null };
    } catch (error) {
      return { ph: 7, label: "neutral", error: humanizeMessage(error)[lang] };
    }
  }, [kind, milliMolar, lang]);

  const titrationResult = useMemo(() => {
    try {
      const volumeL = titrationTitrantVolume({
        analyteMolarity, analyteVolumeL: analyteVolumeMl / 1000, titrantMolarity, moleRatio
      });
      return { volumeMl: volumeL * 1000, error: null as string | null };
    } catch (error) {
      return { volumeMl: null as number | null, error: humanizeMessage(error)[lang] };
    }
  }, [analyteMolarity, analyteVolumeMl, titrantMolarity, moleRatio, lang]);

  const markerLeft = Math.max(0, Math.min(100, (phResult.ph / 14) * 100));
  const indicatorReading = indicatorReadingAt(indicator, phResult.ph);

  return (
    <section className="panel-card solution-tools" aria-labelledby="solution-tools-title">
      <h2 id="solution-tools-title">{t("solutionTools", lang)}</h2>
      <div className="result-grid">
        <div className="solution-block">
          <h3>{t("phValue", lang)}</h3>
          <div className="chips" role="group" aria-label={t("solutionTools", lang)}>
            <button className={`pill ${kind === "acid" ? "active" : ""}`} aria-pressed={kind === "acid"} onClick={() => setKind("acid")}>{t("strongAcid", lang)}</button>
            <button className={`pill ${kind === "base" ? "active" : ""}`} aria-pressed={kind === "base"} onClick={() => setKind("base")}>{t("strongBase", lang)}</button>
          </div>
          <label className="slider-row">
            <span>{t("concentration", lang)}: <strong>{isolateLtr(formatNumber(milliMolar / 1000, lang, 3))}</strong></span>
            <input type="range" min={1} max={1000} step={1} value={milliMolar} onChange={(event) => setMilliMolar(Number(event.target.value))} aria-label={t("concentration", lang)} />
          </label>
          <div className="ph-scale" dir="ltr" aria-hidden="true">
            <span className="ph-marker" style={{ left: `${markerLeft}%` }} />
            <div className="ph-ticks"><span>0</span><span>7</span><span>14</span></div>
          </div>
          {phResult.error ? (
            <p className="valence-message danger" role="status">{phResult.error}</p>
          ) : (
            <p className="equation-small" role="status" dir="ltr">
              pH = {formatNumber(phResult.ph, lang, 2)} · {t(PH_CATEGORY_KEY[phResult.label] ?? "neutral", lang)}
            </p>
          )}
          <p className="muted small">{t("phScale", lang)}</p>
          <label className="flask-select">
            <span>{t("indicatorLabel", lang)}</span>
            <select value={indicator.id} onChange={(event) => setIndicatorId(event.target.value)} aria-label={t("indicatorLabel", lang)}>
              {indicators.map((item) => <option key={item.id} value={item.id}>{item.name[lang]}</option>)}
            </select>
          </label>
          <div className="indicator-reading">
            <span className="indicator-swatch" style={{ background: indicatorReading.hex }} aria-hidden="true" />
            <span className="small">{t("indicatorColor", lang)}: <strong>{indicatorReading.color[lang]}</strong></span>
          </div>
          <p className="muted small">{indicator.note[lang]} {INDICATOR_NOTE[lang]}</p>
        </div>
        <div className="solution-block">
          <h3>{t("titrationCalculator", lang)}</h3>
          <div className="solution-inputs">
            <label className="flask-select"><span>{t("analyteMolarity", lang)}</span>
              <input type="number" min={0.001} max={5} step={0.01} value={analyteMolarity} onChange={(event) => setAnalyteMolarity(Number(event.target.value))} /></label>
            <label className="flask-select"><span>{t("analyteVolume", lang)}</span>
              <input type="number" min={0.1} max={500} step={0.5} value={analyteVolumeMl} onChange={(event) => setAnalyteVolumeMl(Number(event.target.value))} /></label>
            <label className="flask-select"><span>{t("titrantMolarity", lang)}</span>
              <input type="number" min={0.001} max={5} step={0.01} value={titrantMolarity} onChange={(event) => setTitrantMolarity(Number(event.target.value))} /></label>
            <label className="flask-select"><span>{t("moleRatio", lang)}</span>
              <select value={moleRatio} onChange={(event) => setMoleRatio(Number(event.target.value))}>
                <option value={1}>1 : 1</option>
                <option value={2}>1 : 2</option>
                <option value={3}>1 : 3</option>
              </select></label>
          </div>
          {titrationResult.error ? (
            <p className="valence-message danger" role="status">{titrationResult.error}</p>
          ) : (
            <p className="equation-small" role="status" dir="ltr">
              V = {formatNumber(titrationResult.volumeMl ?? 0, lang, 2)} mL
            </p>
          )}
          <p className="muted small">{t("solutionApproxNote", lang)}</p>
        </div>
      </div>
    </section>
  );
}
