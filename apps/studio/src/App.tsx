import { lazy, Suspense, useEffect, useState } from "react";
import { dirFor, t, type Lang, type ModeId, type ThemeMode } from "@atomia/ui";
import { Home, roomTitle } from "./Home";
import { useMoleculeStore } from "./store";
const MoleculeBuilder = lazy(() => import("./MoleculeBuilder").then((module) => ({ default: module.MoleculeBuilder })));
const ReactionsLab = lazy(() => import("./ReactionsLab").then((module) => ({ default: module.ReactionsLab })));
const PeriodicExplorer = lazy(() => import("./PeriodicExplorer").then((module) => ({ default: module.PeriodicExplorer })));
const StatesLab = lazy(() => import("./StatesLab").then((module) => ({ default: module.StatesLab })));
const SandboxLab = lazy(() => import("./SandboxLab").then((module) => ({ default: module.SandboxLab })));
const QuestsLab = lazy(() => import("./QuestsLab").then((module) => ({ default: module.QuestsLab })));
const QuizLab = lazy(() => import("./QuizLab").then((module) => ({ default: module.QuizLab })));
const GalleryLab = lazy(() => import("./GalleryLab").then((module) => ({ default: module.GalleryLab })));
const AboutPanel = lazy(() => import("./AboutPanel").then((module) => ({ default: module.AboutPanel })));
const ComponentGallery = lazy(() => import("./ComponentGallery").then((module) => ({ default: module.ComponentGallery })));
import { loadSoundEnabled, playSound, saveSoundEnabled } from "./sounds";
import { ErrorBoundary } from "./ErrorBoundary";
import { LoadingState, ToastHost } from "./Feedback";
import { pushToast } from "./toast";
import { useUpdateAvailable } from "./useUpdateAvailable";

const MORE_MODES: ModeId[] = ["states", "sandbox", "quests", "quiz", "gallery", "design", "about"];
const LAST_MODE_KEY = "atomia.lastMode";
const ONBOARDING_KEY = "atomia.onboarding.v1";
const THEME_KEY = "atomia.theme";

function readStorage(key: string): string | null {
  if (typeof localStorage === "undefined") return null;
  try { return localStorage.getItem(key); } catch { return null; }
}
function writeStorage(key: string, value: string): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.setItem(key, value); } catch { /* storage blocked or full */ }
}
function readLastMode(): ModeId | null {
  const value = readStorage(LAST_MODE_KEY);
  const valid: ModeId[] = ["builder", "reactions", "periodic", "states", "sandbox", "quests", "quiz", "gallery", "design", "about"];
  return value && (valid as string[]).includes(value) ? (value as ModeId) : null;
}
function readTourDone(): boolean { return readStorage(ONBOARDING_KEY) === "done"; }
function readLang(): Lang { return readStorage("atomia.lang") === "fa" ? "fa" : "en"; }
function readTheme(): ThemeMode {
  if (readStorage(THEME_KEY) === "light") return "light";
  if (readStorage(THEME_KEY) === "dark") return "dark";
  if (typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
  return "dark";
}

export function App() {
  const [lang, setLang] = useState<Lang>(readLang);
  const [theme, setTheme] = useState<ThemeMode>(readTheme);
  const [mode, setMode] = useState<ModeId>("home");
  const [lastRoom, setLastRoom] = useState<ModeId | null>(() => readLastMode());
  const [tourActive, setTourActive] = useState(false);
  const [tourDone, setTourDone] = useState<boolean>(() => readTourDone());
  const [soundOn, setSoundOn] = useState<boolean>(() => loadSoundEnabled());
  const [online, setOnline] = useState<boolean>(() => typeof navigator === "undefined" ? true : navigator.onLine !== false);
  const updateAvailable = useUpdateAvailable();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dirFor(lang);
    writeStorage("atomia.lang", lang);
  }, [lang]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writeStorage(THEME_KEY, theme);
  }, [theme]);
  useEffect(() => {
    if (mode !== "home") { setLastRoom(mode); writeStorage(LAST_MODE_KEY, mode); }
  }, [mode]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    function handleOnline() { setOnline(true); pushToast(t("backOnline", lang), "success"); }
    function handleOffline() { setOnline(false); }
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [lang]);

  function navigate(next: ModeId) { if (next !== "builder") setTourActive(false); setMode(next); }
  function startTour() { useMoleculeStore.getState().clear(); setTourActive(true); setMode("builder"); }
  function finishTour() { setTourActive(false); setTourDone(true); writeStorage(ONBOARDING_KEY, "done"); }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">{t("skipToContent", lang)}</a>
      <header className="topbar">
        <button className="brand" onClick={() => setMode("home")} aria-label={t("home", lang)}><span className="brand-mark" aria-hidden="true">⚛</span><span>{t("appName", lang)}</span></button>
        <div className="topbar-actions">
          <details className="more-menu"><summary className="chip">{t("more", lang)}</summary>
            <div className="more-list">{MORE_MODES.map((id) => <button key={id} className="more-item" data-mode={id} onClick={(event) => { event.currentTarget.closest("details")?.removeAttribute("open"); navigate(id); }}>{roomTitle(id, lang)}</button>)}</div>
          </details>
          <button className="chip" data-action="theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={t(theme === "dark" ? "themeToLight" : "themeToDark", lang)} title={t(theme === "dark" ? "themeToLight" : "themeToDark", lang)}>{theme === "dark" ? "☀" : "☾"}</button>
          <button className="chip" data-action="lang" onClick={() => setLang(lang === "en" ? "fa" : "en")} aria-label={t("language", lang)}>{lang === "en" ? t("persian", lang) : t("english", lang)}</button>
          <button className="chip" data-action="sound" aria-pressed={soundOn} aria-label={soundOn ? t("soundOn", lang) : t("soundOff", lang)} onClick={() => { const next = !soundOn; setSoundOn(next); saveSoundEnabled(next); if (next) playSound("pop"); }}>{soundOn ? "🔊" : "🔇"}</button>
        </div>
      </header>
      {!online && <div className="offline-banner" role="status"><span aria-hidden="true">●</span> {t("offlineNotice", lang)}</div>}
      {updateAvailable && (
        <div className="update-banner" role="status">
          <span>{t("updateAvailable", lang)}</span>
          <button className="chip small-chip" onClick={() => window.location.reload()}>{t("updateReload", lang)}</button>
        </div>
      )}
      <div id="main-content" tabIndex={-1}>
        <ErrorBoundary lang={lang} key={`${mode}-${lang}`}>
        <Suspense fallback={<main className="placeholder"><LoadingState label={t("loadingRoom", lang)} /></main>}>
        {mode === "home" ? <Home lang={lang} lastRoom={lastRoom} onNavigate={navigate} onStartTour={startTour} tourDone={tourDone} />
          : mode === "periodic" ? <PeriodicExplorer lang={lang} />
          : mode === "builder" ? <MoleculeBuilder lang={lang} tutorial={tourActive} onTutorialComplete={finishTour} />
          : mode === "reactions" ? <ReactionsLab lang={lang} />
          : mode === "states" ? <StatesLab lang={lang} />
          : mode === "sandbox" ? <SandboxLab lang={lang} />
          : mode === "quests" ? <QuestsLab lang={lang} onNavigate={navigate} />
          : mode === "quiz" ? <QuizLab lang={lang} />
          : mode === "gallery" ? <GalleryLab lang={lang} onNavigate={navigate} />
          : mode === "design" ? <ComponentGallery lang={lang} />
          : mode === "about" ? <AboutPanel lang={lang} onReplayTour={startTour} />
          : <Home lang={lang} lastRoom={lastRoom} onNavigate={navigate} onStartTour={startTour} tourDone={tourDone} />}
        </Suspense>
        </ErrorBoundary>
      </div>
      <footer className="footer">
        <span>{t("limits", lang)}</span>
        <button className="creator footer-link" onClick={() => navigate("about")}>{t("creator", lang)}: Amin · Telegram @mozrd · Rubika @angosht0</button>
      </footer>
      <ToastHost lang={lang} />
    </div>
  );
}
