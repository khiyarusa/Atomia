import { useEffect, useMemo, useRef, useState } from "react";
import { idealGasVolume, phaseAtTemperature, type Phase } from "@atomia/chem";
import { elementBySymbol, type LocalizedText } from "@atomia/data";
import { formatNumber, isolateLtr, t, type Lang, type StringKey } from "@atomia/ui";
import { markStatesTried, statesTried } from "./modeProgress";
import { GuidedHint } from "./GuidedHint";
import { StateScene } from "./StateScene";
import { stateParticleCount, stateSpeedFactor } from "@atomia/render";
interface Substance { id: string; name: LocalizedText; symbol: string; color: string; melting: number; boiling: number; }
function fromElement(symbol: string): Substance | null {
  const el = elementBySymbol(symbol);
  if (!el || el.melting === null || el.boiling === null) return null;
  return { id: `el-${symbol}`, name: el.name, symbol, color: el.color, melting: el.melting, boiling: el.boiling };
}
const SUBSTANCES: Substance[] = [
  { id: "water", name: { en: "Water", fa: "آب" }, symbol: "H2O", color: "#38bdf8", melting: 273.15, boiling: 373.15 },
  { id: "ethanol", name: { en: "Ethanol", fa: "اتانول" }, symbol: "C2H6O", color: "#f59e0b", melting: 159, boiling: 351 },
  { id: "ammonia", name: { en: "Ammonia", fa: "آمونیاک" }, symbol: "NH3", color: "#a78bfa", melting: 195, boiling: 240 },
  { id: "methane", name: { en: "Methane", fa: "متان" }, symbol: "CH4", color: "#34d399", melting: 91, boiling: 112 },
  ...["O","N","H","He","Ne","Ar","Fe","Cu","Hg","Na","Cl","S"].map(fromElement).filter((s): s is Substance => s !== null)
];
const PHASE_KEY: Record<Phase, StringKey> = { solid: "phase_solid", liquid: "phase_liquid", gas: "phase_gas", plasma: "phase_plasma", unknown: "phase_unknown" };
const WHY_KEY: Record<string, StringKey> = { solid: "whySolid", liquid: "whyLiquid", gas: "whyGas", plasma: "whyPlasma", unknown: "phase_unknown" };
const OBS_KEY: Record<Phase, StringKey> = { solid: "phaseObs_solid", liquid: "phaseObs_liquid", gas: "phaseObs_gas", plasma: "phaseObs_plasma", unknown: "phaseObs_unknown" };
interface StatePreset { id: string; labelKey: StringKey; substance: string; temperature: number; pressure: number; moles: number; }
const PRESETS: StatePreset[] = [
  { id: "water-cycle", labelKey: "presetWaterCycle", substance: "water", temperature: 320, pressure: 1, moles: 1 },
  { id: "ethanol-boil", labelKey: "presetEthanolBoil", substance: "ethanol", temperature: 370, pressure: 1, moles: 1 },
  { id: "gas-squeeze", labelKey: "presetGasSqueeze", substance: "water", temperature: 400, pressure: 8, moles: 1 },
  { id: "helium-chill", labelKey: "presetHeliumChill", substance: "el-He", temperature: 2, pressure: 1, moles: 1 }
];
function seeded(i: number, seed: number): number { const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x); }
export function StatesLab({ lang }: { lang: Lang }) {
  const [substanceId, setSubstanceId] = useState("water");
  const [temperature, setTemperature] = useState(298);
  const [pressure, setPressure] = useState(1);
  const [moles, setMoles] = useState(1);
  const [tried, setTried] = useState<string[]>(() => statesTried());
  function applyPreset(preset: StatePreset) {
    setSubstanceId(preset.substance);
    setTemperature(preset.temperature);
    setPressure(preset.pressure);
    setMoles(preset.moles);
    setTried(markStatesTried(preset.id));
  }
  const substance = SUBSTANCES.find((s) => s.id === substanceId) ?? SUBSTANCES[0];
  const phase = phaseAtTemperature(substance.melting, substance.boiling, temperature);
  const [phaseNote, setPhaseNote] = useState<string | null>(null);
  const previousPhaseRef = useRef<Phase>(phase);
  useEffect(() => {
    if (previousPhaseRef.current !== phase) {
      previousPhaseRef.current = phase;
      setPhaseNote(phase);
    }
  }, [phase]);
  const volume = idealGasVolume(moles, temperature, pressure);
  const particleCount = stateParticleCount(phase);
  const seed = substance.id.length;
  const speedFactor = stateSpeedFactor(temperature);
  const rangeMax = Math.max(1200, Math.ceil((substance.boiling + 300) / 100) * 100);
  const gasChart = useMemo(() => {
    const samples: Array<{ t: number; v: number }> = [];
    let maxV = 1;
    for (let i = 0; i <= 20; i++) {
      const t = 50 + (i / 20) * (rangeMax - 50);
      const v = idealGasVolume(moles, t, pressure);
      maxV = Math.max(maxV, v);
      samples.push({ t, v });
    }
    const points = samples.map((sample) => ({ x: 12 + ((sample.t - 50) / Math.max(1, rangeMax - 50)) * 296, y: 108 - (sample.v / maxV) * 96 }));
    const currentX = 12 + ((Math.min(rangeMax, Math.max(50, temperature)) - 50) / Math.max(1, rangeMax - 50)) * 296;
    const currentY = 108 - (volume / maxV) * 96;
    return { points, currentX, currentY };
  }, [moles, pressure, rangeMax, temperature, volume]);
  return (
    <main className="states">
      <div className="explorer-head"><div><h1>{t("statesTitle", lang)}</h1><p className="muted">{t("statesHint", lang)}</p></div></div>
      <GuidedHint id="states" lang={lang} messageKey="hintStates" />
      <div className="reaction-layout">
        <section className={`stage-panel chamber phase-${phase}`} aria-label={t("statesTitle", lang)}>
          <div className="chamber-top"><strong>{substance.name[lang]}</strong><span className="phase-pill">{t(PHASE_KEY[phase], lang)}</span></div>
          <div className="particle-box chamber-3d" dir="ltr" style={{ ["--p-color" as string]: substance.color }}>
            <StateScene
              phase={phase}
              temperature={temperature}
              pressure={pressure}
              speedFactor={speedFactor}
              color={substance.color}
              substanceKey={substance.id}
              substanceName={substance.name[lang]}
              particleCount={particleCount}
              lang={lang}
            />
          </div>
          <div className="chamber-bottom">
            <span>{formatNumber(temperature, lang)} K · {formatNumber(temperature - 273.15, lang, 1)} °C</span>
            <span>{formatNumber(substance.melting, lang)} K → {formatNumber(substance.boiling, lang)} K</span>
          </div>
          {phaseNote && (
            <p className="phase-change-note pop-in" role="status">≈ {t("phaseChanged", lang).replace("{phase}", t(PHASE_KEY[phase], lang))}</p>
          )}
          <p className="muted small chamber-why" aria-live="polite"><strong>{t("statesWhy", lang)}:</strong> {t(WHY_KEY[phase], lang)} {t(OBS_KEY[phase], lang)}</p>
        </section>
        <aside className="builder-side">
          <section className="panel-card state-gauges-card">
            <h2>{t("statesTitle", lang)} <span className="muted small">· {substance.symbol}</span></h2>
            <div className="state-gauges">
              <div className="state-gauge">
                <span className="gauge-label">{t("temperature", lang)}</span>
                <strong className="gauge-value" key={`t-${temperature}`}>{formatNumber(temperature, lang)} K</strong>
                <div className="gauge-bar" aria-hidden="true"><span style={{ width: `${Math.min(100, (temperature / rangeMax) * 100)}%` }} /></div>
              </div>
              <div className="state-gauge">
                <span className="gauge-label">{t("pressure", lang)}</span>
                <strong className="gauge-value" key={`p-${pressure}`}>{formatNumber(pressure, lang, 1)} atm</strong>
                <div className="gauge-bar pressure" aria-hidden="true"><span style={{ width: `${Math.min(100, (pressure / 10) * 100)}%` }} /></div>
              </div>
              <div className="state-gauge">
                <span className="gauge-label">{t("volume", lang)}</span>
                <strong className="gauge-value" key={`v-${volume.toFixed(2)}`}>{formatNumber(volume, lang, 1)} L</strong>
                <div className="gauge-bar volume" aria-hidden="true"><span style={{ width: `${Math.min(100, (volume / 120) * 100)}%` }} /></div>
              </div>
            </div>
          </section>
          <section className="panel-card">
            <h2>{t("substance", lang)}</h2>
            <label className="flask-select"><span>{t("substance", lang)}</span>
              <select value={substanceId} onChange={(event) => setSubstanceId(event.target.value)}>
                {SUBSTANCES.map((s) => <option key={s.id} value={s.id}>{s.name[lang]} ({s.symbol})</option>)}
              </select>
            </label>
            <label className="slider-row"><span>{t("temperature", lang)}: <strong>{formatNumber(temperature, lang)} K</strong></span>
              <input type="range" min={1} max={rangeMax} step={1} value={Math.min(temperature, rangeMax)} onChange={(event) => setTemperature(Number(event.target.value))} aria-label={t("temperature", lang)} />
            </label>
            <div className="temp-bar" aria-hidden="true">
              <span className="temp-tick" style={{ insetInlineStart: `${(substance.melting / rangeMax) * 100}%` }} title={t("meltingPoint", lang)} />
              <span className="temp-tick" style={{ insetInlineStart: `${(substance.boiling / rangeMax) * 100}%` }} title={t("boilingPoint", lang)} />
              <span className="temp-mark" style={{ insetInlineStart: `${Math.min(100, (temperature / rangeMax) * 100)}%` }} />
            </div>
            <p className="muted small">{t("statesNote", lang)}</p>
            <p className="muted small">{t("pressurePhaseNote", lang)}</p>
          </section>
          <section className="panel-card">
            <h2>{t("statesPresets", lang)}</h2>
            <div className="suggestion-row">
              {PRESETS.map((preset) => (
                <button key={preset.id} className={`chip small-chip ${tried.includes(preset.id) ? "active" : ""}`} onClick={() => applyPreset(preset)}>
                  {tried.includes(preset.id) ? "✓ " : ""}{t(preset.labelKey, lang)}
                </button>
              ))}
            </div>
            <p className="muted small">{t("modeProgressSaved", lang)}</p>
          </section>
          <section className="panel-card">
            <h2>{t("gasLaw", lang)}</h2>
            <label className="slider-row"><span>{t("pressure", lang)}: <strong>{formatNumber(pressure, lang, 1)} atm</strong></span>
              <input type="range" min={0.2} max={10} step={0.1} value={pressure} onChange={(event) => setPressure(Number(event.target.value))} aria-label={t("pressure", lang)} />
            </label>
            <label className="slider-row"><span>{t("moles", lang)}: <strong>{formatNumber(moles, lang, 1)} mol</strong></span>
              <input type="range" min={0.5} max={5} step={0.5} value={moles} onChange={(event) => setMoles(Number(event.target.value))} aria-label={t("moles", lang)} />
            </label>
            <p className="equation-small" dir="ltr">{isolateLtr("P · V = n · R · T")}</p>
            <svg className="gas-chart" viewBox="0 0 320 120" role="img" aria-label={t("gasLaw", lang)}>
              <polyline points={gasChart.points.map((point) => `${point.x},${point.y}`).join(" ")} />
              <circle cx={gasChart.currentX} cy={gasChart.currentY} r="4" />
            </svg>
            <p className="muted small">{t("volume", lang)}: <strong>{formatNumber(volume, lang, 1)} L</strong> · R = 0.0821 L·atm/mol·K</p>
            <p className="muted small">{t("gasLawHint", lang)}</p>
            <p className="muted small">{t("boylesLawNote", lang)} {t("charlesLawNote", lang)}</p>
          </section>
        </aside>
      </div>
    </main>
  );
}
