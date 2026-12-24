import { useEffect, useRef, useState } from "react";
import { t, type Lang, type ModeId, type StringKey } from "@atomia/ui";
import { ConfirmDialog, trapFocus } from "./Feedback";
import { pushToast } from "./toast";
import { Toggle } from "./uiPrimitives";

const TIERS: Array<{ value: string; key: StringKey }> = [
  { value: "auto", key: "autoQuality" },
  { value: "low", key: "tierLite" },
  { value: "medium", key: "tierBalanced" },
  { value: "high", key: "tierHigh" },
  { value: "ultra", key: "tierUltra" }
];

export function SettingsDialog({ open, lang, theme, labTheme, soundOn, onClose, onToggleTheme, onToggleLabTheme, onToggleLang, onToggleSound, onNavigate, onReplayTour }: {
  open: boolean; lang: Lang; theme: string; labTheme: string; soundOn: boolean;
  onClose: () => void; onToggleTheme: () => void; onToggleLabTheme: () => void; onToggleLang: () => void; onToggleSound: () => void;
  onNavigate: (mode: ModeId) => void; onReplayTour: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<Element | null>(null);
  const [quality, setQuality] = useState("auto");
  const [batterySaver, setBatterySaver] = useState(false);
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
  const [resetOpen, setResetOpen] = useState(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    previousFocus.current = typeof document !== "undefined" ? document.activeElement : null;
    try {
      setQuality(localStorage.getItem("atomia.quality") ?? "auto");
      setBatterySaver(localStorage.getItem("atomia.batterySaver") === "on");
      setDensity(localStorage.getItem("atomia.density") === "compact" ? "compact" : "comfortable");
    } catch { /* ignore */ }
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onCloseRef.current();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const previous = previousFocus.current as HTMLElement | null;
      previous?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  function changeQuality(value: string) {
    setQuality(value);
    try { localStorage.setItem("atomia.quality", value); } catch { /* ignore */ }
    if (typeof window !== "undefined") window.dispatchEvent(new Event("atomia-quality-change"));
  }
  function changeBatterySaver(next: boolean) {
    setBatterySaver(next);
    try {
      if (next) localStorage.setItem("atomia.batterySaver", "on");
      else localStorage.removeItem("atomia.batterySaver");
    } catch { /* ignore */ }
    if (typeof window !== "undefined") window.dispatchEvent(new Event("atomia-quality-change"));
  }
  function changeDensity(value: "comfortable" | "compact") {
    setDensity(value);
    try { localStorage.setItem("atomia.density", value); } catch { /* ignore */ }
    if (typeof document !== "undefined") document.documentElement.dataset.density = value;
  }
  function resetPreferences() {
    try {
      for (const key of ["atomia.quality", "atomia.life", "atomia.batterySaver", "atomia.density"]) localStorage.removeItem(key);
    } catch { /* ignore */ }
    setQuality("auto");
    setBatterySaver(false);
    setDensity("comfortable");
    if (typeof document !== "undefined") document.documentElement.dataset.density = "comfortable";
    setResetOpen(false);
    if (typeof window !== "undefined") window.dispatchEvent(new Event("atomia-quality-change"));
    pushToast(t("settingsResetDone", lang), "success");
  }
  return (
    <>
      <div className="dialog-backdrop settings-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
        <div ref={dialogRef} className="dialog settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title"
          onKeyDown={(event) => trapFocus(event, dialogRef.current)}>
          <div className="settings-head">
            <h2 id="settings-title">{t("settingsTitle", lang)}</h2>
            <button ref={closeRef} className="chip small-chip" onClick={onClose} aria-label={t("settingsClose", lang)}>{t("close", lang)}</button>
          </div>
          <div className="settings-groups">
            <section className="settings-group" aria-labelledby="settings-appearance">
              <h3 id="settings-appearance">{t("settingsAppearance", lang)}</h3>
              <div className="row-actions">
                <button className="chip" data-action="theme" onClick={onToggleTheme} aria-pressed={theme === "light"}>
                  {theme === "light" ? "☀" : "☾"} {t("settingsTheme", lang)}
                </button>
                <button className="chip" data-action="labTheme" onClick={onToggleLabTheme} aria-pressed={labTheme === "day"}>
                  {labTheme === "day" ? "🌤" : "🌙"} {t("settingsLabTheme", lang)}
                </button>
              </div>
            </section>
            <section className="settings-group" aria-labelledby="settings-motion">
              <h3 id="settings-motion">{t("settingsMotion", lang)}</h3>
              <div className="segmented quality-select" role="group" aria-label={t("settingsQuality", lang)}>
                {TIERS.map((tier) => (
                  <button key={tier.value} className={quality === tier.value ? "active" : ""} aria-pressed={quality === tier.value} onClick={() => changeQuality(tier.value)}>
                    {t(tier.key, lang)}
                  </button>
                ))}
              </div>
              <p className="muted small">{t("settingsQualityHint", lang)}</p>
              <Toggle checked={batterySaver} onChange={changeBatterySaver} label={t("batterySaver", lang)} hint={t("batterySaverHint", lang)} />
              <div className="row-actions">
                <button className="chip" aria-pressed={soundOn} data-action="sound" onClick={onToggleSound}>{soundOn ? "🔊" : "🔇"} {t("settingsSound", lang)}</button>
              </div>
              <p className="muted small">{t("settingsSoundHint", lang)}</p>
              <div className="segmented" role="group" aria-label={t("layoutDensity", lang)}>
                <button className={density === "comfortable" ? "active" : ""} aria-pressed={density === "comfortable"} onClick={() => changeDensity("comfortable")}>{t("densityComfortable", lang)}</button>
                <button className={density === "compact" ? "active" : ""} aria-pressed={density === "compact"} onClick={() => changeDensity("compact")}>{t("densityCompact", lang)}</button>
              </div>
            </section>
            <section className="settings-group" aria-labelledby="settings-language">
              <h3 id="settings-language">{t("settingsLanguage", lang)}</h3>
              <div className="segmented" role="group" aria-label={t("settingsLanguage", lang)}>
                <button className={lang === "en" ? "active" : ""} aria-pressed={lang === "en"} onClick={() => { if (lang !== "en") onToggleLang(); }}>{t("english", lang)}</button>
                <button className={lang === "fa" ? "active" : ""} aria-pressed={lang === "fa"} onClick={() => { if (lang !== "fa") onToggleLang(); }}>{t("persian", lang)}</button>
              </div>
            </section>
            <section className="settings-group" aria-labelledby="settings-a11y">
              <h3 id="settings-a11y">{t("settingsAccessibility", lang)}</h3>
              <p className="muted small">{t("settingsMotionNote", lang)}</p>
            </section>
            <section className="settings-group" aria-labelledby="settings-data">
              <h3 id="settings-data">{t("settingsData", lang)}</h3>
              <div className="row-actions">
                <button className="chip" data-mode="about" onClick={() => { onClose(); onNavigate("about"); }}>{t("settingsOpenAbout", lang)}</button>
                <button className="chip" data-mode="design" onClick={() => { onClose(); onNavigate("design"); }}>{t("settingsOpenDesign", lang)}</button>
                <button className="chip" onClick={() => { onClose(); onReplayTour(); }}>{t("replayTour", lang)}</button>
                <button className="chip danger-chip" onClick={() => setResetOpen(true)}>{t("settingsReset", lang)}</button>
              </div>
              <p className="muted small">{t("settingsResetHint", lang)}</p>
            </section>
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={resetOpen}
        lang={lang}
        title={t("settingsResetConfirm", lang)}
        body={t("settingsResetHint", lang)}
        confirmLabel={t("settingsReset", lang)}
        danger
        onConfirm={resetPreferences}
        onCancel={() => setResetOpen(false)}
      />
    </>
  );
}

const HELP_KEYS: StringKey[] = ["helpSearch", "helpEscape", "helpOrbit", "helpZoom", "helpTab", "helpSkip", "helpMotion"];

export function HelpDialog({ open, lang, onClose }: { open: boolean; lang: Lang; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<Element | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    previousFocus.current = typeof document !== "undefined" ? document.activeElement : null;
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") onCloseRef.current(); }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const previous = previousFocus.current as HTMLElement | null;
      previous?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return (
    <div className="dialog-backdrop settings-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={dialogRef} className="dialog settings-dialog" role="dialog" aria-modal="true" aria-labelledby="help-title"
        onKeyDown={(event) => trapFocus(event, dialogRef.current)}>
        <div className="settings-head">
          <h2 id="help-title">{t("helpTitle", lang)}</h2>
          <button ref={closeRef} className="chip small-chip" onClick={onClose} aria-label={t("close", lang)}>{t("close", lang)}</button>
        </div>
        <ul className="help-list">
          {HELP_KEYS.map((key) => <li key={key}><span aria-hidden="true">⌨</span> {t(key, lang)}</li>)}
        </ul>
      </div>
    </div>
  );
}
