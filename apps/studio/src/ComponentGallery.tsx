import { useState } from "react";
import { t, type Lang } from "@atomia/ui";
import { ConfirmDialog } from "./Feedback";
import { pushToast } from "./toast";
import { Skeleton, Slider, Tabs, Toggle, Tooltip } from "./uiPrimitives";

const SWATCHES: Array<[string, string]> = [
  ["--bg", "#0b1020"], ["--bg-elevated", "#121a30"], ["--panel-solid", "#162038"],
  ["--text", "#eef2ff"], ["--text-muted", "#a8b3cf"], ["--accent-build", "#38bdf8"],
  ["--accent-react", "#f97316"], ["--accent-explore", "#a78bfa"], ["--success", "#34d399"],
  ["--warning", "#fbbf24"], ["--danger", "#f87171"], ["--info", "#60a5fa"]
];
const MODE_HUES: Array<[string, string]> = [
  [".mode-builder", "builderTitle"], [".mode-reactions", "reactionsTitle"], [".mode-periodic", "periodicTitle"],
  [".mode-quests", "questsTitle"], [".mode-quiz", "quizTitle"], [".mode-gallery", "galleryTitle"],
  [".mode-sandbox", "sandboxTitle"], [".mode-states", "statesTitle"]
];

export function ComponentGallery({ lang }: { lang: Lang }) {
  const [loading, setLoading] = useState(true);
  const [value, setValue] = useState("H2O");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [living, setLiving] = useState(true);
  const [temp, setTemp] = useState(298);
  const [tab, setTab] = useState("one");
  const tabLabel = tab === "one" ? t("designTabOne", lang) : tab === "two" ? t("designTabTwo", lang) : t("designTabThree", lang);
  return (
    <main className="design-page">
      <div className="explorer-head stagger-in">
        <div><h1>{t("designSystem", lang)}</h1><p className="muted">{t("designIntro", lang)}</p></div>
        <span className="match-badge formula" dir="ltr">{t("designKitBadge", lang)}</span>
      </div>

      <section className="panel-card ds-section" aria-labelledby="ds-colors">
        <h2 id="ds-colors">{t("designColors", lang)}</h2>
        <div className="ds-swatches">
          {SWATCHES.map(([token, hex]) => (
            <div key={token} className="ds-swatch">
              <span className="ds-swatch-chip" style={{ background: hex }} />
              <code dir="ltr">{token}</code>
              <span className="muted small" dir="ltr">{hex}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="ds-grid">
        <section className="panel-card ds-section" aria-labelledby="ds-type">
          <h2 id="ds-type">{t("designType", lang)}</h2>
          <p className="ds-display" dir="ltr" aria-hidden="true">Aa 40</p>
          <p className="ds-h1" dir="ltr" aria-hidden="true">Aa 28</p>
          <p className="ds-h2" dir="ltr" aria-hidden="true">Aa 20</p>
          <p className="ds-body">Aa 16 — {t("designSampleText", lang)}</p>
          <p className="muted small">Aa 14 muted</p>
          <p className="muted ds-caption">Aa 12 caption</p>
        </section>

        <section className="panel-card ds-section" aria-labelledby="ds-spacing">
          <h2 id="ds-spacing">{t("designSpacingTitle", lang)}</h2>
          <p className="muted small">{t("designSpacingCaption", lang)}</p>
          <div className="ds-spacing-row" aria-hidden="true">
            {[4, 8, 12, 16, 24, 32, 48].map((size) => (
              <span key={size} className="ds-spacing-block" style={{ width: Math.max(22, size), height: Math.max(22, size) }} dir="ltr">{size}</span>
            ))}
          </div>
        </section>

        <section className="panel-card ds-section" aria-labelledby="ds-mode-hues">
          <h2 id="ds-mode-hues">{t("designModeHuesTitle", lang)}</h2>
          <div className="ds-mode-swatches">
            {MODE_HUES.map(([cls, key]) => (
              <span key={cls} className={`ds-mode-swatch ${cls.slice(1)}`}>
                <span className="ds-mode-dot" aria-hidden="true" />
                {t(key as Parameters<typeof t>[0], lang)}
              </span>
            ))}
          </div>
        </section>

        <section className="panel-card ds-section" aria-labelledby="ds-buttons">
          <h2 id="ds-buttons">{t("designButtons", lang)}</h2>
          <div className="row-actions">
            <button className="primary">{t("designPrimary", lang)}</button>
            <button className="chip">{t("designSecondary", lang)}</button>
            <button className="chip danger-chip">{t("designDanger", lang)}</button>
            <button className="chip" disabled>{t("designDanger", lang)}</button>
          </div>
          <div className="chips">
            <span className="pill active">{t("designActive", lang)}</span>
            <span className="pill">{t("designIdle", lang)}</span>
          </div>
          <div className="segmented" role="group" aria-label={t("designButtons", lang)}>
            <button className="active">{t("singleBond", lang)}</button>
            <button>{t("doubleBond", lang)}</button>
            <button>{t("tripleBond", lang)}</button>
          </div>
          <div className="chips">
            <span className="match-badge structure">{t("structureMatch", lang)}</span>
            <span className="match-badge formula">{t("formulaMatch", lang)}</span>
            <span className="hazard-chip">{t("hazard_low", lang)}</span>
          </div>
        </section>

        <section className="panel-card ds-section" aria-labelledby="ds-controls">
          <h2 id="ds-controls">{t("designControlsTitle", lang)}</h2>
          <Toggle checked={living} onChange={setLiving} label={t("designToggleLabel", lang)} hint={t("designToggleHint", lang)} />
          <Slider label={t("designSliderTitle", lang)} value={temp} min={200} max={400} step={1} onChange={setTemp} format={(v) => `${v} K`} />
          <Tabs label={t("designTabsTitle", lang)} active={tab} onChange={setTab}
            tabs={[{ id: "one", label: t("designTabOne", lang) }, { id: "two", label: t("designTabTwo", lang) }, { id: "three", label: t("designTabThree", lang) }]} />
          <p className="muted small" role="status">{t("designTabPanel", lang)} · {tabLabel}</p>
          <div className="row-actions">
            <Tooltip content={t("designTooltipText", lang)}>
              <button className="chip small-chip">{t("designTooltipTrigger", lang)}</button>
            </Tooltip>
          </div>
        </section>

        <section className="panel-card ds-section" aria-labelledby="ds-inputs">
          <h2 id="ds-inputs">{t("designInputs", lang)}</h2>
          <input className="search" value={value} onChange={(event) => setValue(event.target.value)} aria-label={t("formula", lang)} />
          <label className="slider-row"><span>{t("temperature", lang)} <strong dir="ltr">{t("designTempSample", lang)}</strong></span><input type="range" min={1} max={100} defaultValue={30} aria-label={t("temperature", lang)} /></label>
          <label className="step-check"><input type="checkbox" defaultChecked /><span>{t("designCheckbox", lang)}</span></label>
          <div className="temp-bar" aria-hidden="true"><span className="temp-mark" style={{ left: "35%" }} /></div>
        </section>

        <section className="panel-card ds-section" aria-labelledby="ds-states">
          <h2 id="ds-states">{t("designStates", lang)}</h2>
          <div className="ds-state ds-empty">{t("designEmpty", lang)}</div>
          <div className="ds-state ds-loading" role="status"><span className="spinner" aria-hidden="true" />{t("designLoading", lang)}</div>
          <div className="ds-state ds-error" role="alert">{t("designError", lang)}</div>
          <div className="ds-progress"><span style={{ width: "64%" }} /></div>
          <button className="chip" onClick={() => setLoading((v) => !v)} aria-pressed={loading}>{t("designToggleLoading", lang)}</button>
          <h3 className="shelf-title">{t("designSkeletonTitle", lang)}</h3>
          <p className="muted small">{t("designSkeletonHint", lang)}</p>
          <div className="ds-skeleton-stack" aria-hidden="true">
            <Skeleton width="62%" height={18} />
            <Skeleton width="100%" height={12} />
            <Skeleton width="84%" height={12} />
          </div>
        </section>

        <section className="panel-card ds-section" aria-labelledby="ds-motion">
          <h2 id="ds-motion">{t("designMotion", lang)}</h2>
          <p className="muted small">{t("designMotionHint", lang)}</p>
          <div className="ds-motion-row stagger-in">
            <span className="ds-motion-chip fast">{t("designMotionFast", lang)}</span>
            <span className="ds-motion-chip base">{t("designMotionBase", lang)}</span>
            <span className="ds-motion-chip spring">{t("designMotionSlow", lang)}</span>
            <span className="ds-motion-chip celebrate">{t("designMotionLong", lang)}</span>
          </div>
          <div className="detail-fact small"><strong>{t("designA11y", lang)}</strong></div>
        </section>

        <section className="panel-card ds-section" aria-labelledby="ds-rtl">
          <h2 id="ds-rtl">{t("designRtl", lang)}</h2>
          <div className="ds-rtl" dir="rtl" lang="fa">
            <strong>اتومیا</strong>
            <p>متن نمونه راست‌به‌چپ با اعداد ۱۲۳ و فرمول <span dir="ltr">H₂O</span></p>
          </div>
          <div className="ds-rtl" dir="ltr" lang="en">
            <strong>Atomia</strong>
            <p>Left-to-right sample with 123 and formula <span dir="ltr">H₂O</span></p>
          </div>
        </section>

        <section className="panel-card ds-section" aria-labelledby="ds-feedback">
          <h2 id="ds-feedback">{t("designFeedback", lang)}</h2>
          <div className="row-actions">
            <button className="chip" onClick={() => setDialogOpen(true)}>{t("designOpenDialog", lang)}</button>
            <button className="chip" onClick={() => pushToast(t("designToastSample", lang), "success")}>{t("designShowToast", lang)}</button>
          </div>
          <p className="muted small">{t("designDialogBody", lang)}</p>
        </section>

        <section className="panel-card ds-section" aria-labelledby="ds-themes">
          <h2 id="ds-themes">{t("designThemes", lang)}</h2>
          <p className="muted small">{t("designThemeHint", lang)}</p>
        </section>
      </div>
      <ConfirmDialog
        open={dialogOpen}
        lang={lang}
        title={t("designDialogTitle", lang)}
        body={t("designDialogBody", lang)}
        onConfirm={() => { setDialogOpen(false); pushToast(t("designToastSample", lang), "success"); }}
        onCancel={() => setDialogOpen(false)}
      />
    </main>
  );
}
