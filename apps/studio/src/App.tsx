import { lazy, Suspense, useEffect, useState } from "react";
import type { MoleculeGraph } from "@atomia/chem";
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
import { ToastHost } from "./Feedback";
import { Skeleton } from "./uiPrimitives";
import { pushToast } from "./toast";
import { useUpdateAvailable } from "./useUpdateAvailable";
import { CommandPalette } from "./CommandPalette";
import { SettingsDialog, HelpDialog } from "./SettingsDialog";
import { loadFavorites, loadRecents, recordRecent, toggleFavorite } from "./labPrefs";
import { loadLabSkin } from "./progression";
import { isWeakDevice, preferredQuality } from "./MoleculeScene";

const LAST_MODE_KEY = "atomia.lastMode";
const ONBOARDING_KEY = "atomia.onboarding.v1";
const THEME_KEY = "atomia.theme";
const LAB_THEME_KEY = "atomia.labTheme";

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
  const [labTheme, setLabTheme] = useState<"night" | "day">(() => readStorage(LAB_THEME_KEY) === "day" ? "day" : "night");
  const [mode, setMode] = useState<ModeId>("home");
  const [lastRoom, setLastRoom] = useState<ModeId | null>(() => readLastMode());
  const [tourActive, setTourActive] = useState(false);
  const [tourDone, setTourDone] = useState<boolean>(() => readTourDone());
  const [soundOn, setSoundOn] = useState<boolean>(() => loadSoundEnabled());
  const [online, setOnline] = useState<boolean>(() => typeof navigator === "undefined" ? true : navigator.onLine !== false);
  const updateAvailable = useUpdateAvailable();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [pendingElementZ, setPendingElementZ] = useState<number | null>(null);
  const [pendingReaction, setPendingReaction] = useState<[string, string] | null>(null);
  const [recents, setRecents] = useState<ModeId[]>(() => loadRecents());
  const [favorites, setFavorites] = useState<ModeId[]>(() => loadFavorites());
  const [labSkin, setLabSkin] = useState<string>(() => loadLabSkin());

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
    document.documentElement.dataset.labTheme = labTheme;
    writeStorage(LAB_THEME_KEY, labTheme);
  }, [labTheme]);
  useEffect(() => {
    document.documentElement.dataset.labSkin = labSkin;
  }, [labSkin]);
  useEffect(() => {
    document.documentElement.dataset.density = readStorage("atomia.density") === "compact" ? "compact" : "comfortable";
  }, []);
  useEffect(() => {
    function applyTier() {
      const quality = preferredQuality();
      const weak = quality === "low" || (quality === "auto" && isWeakDevice());
      document.documentElement.dataset.weak = weak ? "1" : "0";
    }
    applyTier();
    window.addEventListener("atomia-quality-change", applyTier);
    return () => window.removeEventListener("atomia-quality-change", applyTier);
  }, [mode]);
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

  useEffect(() => {
    if (typeof window === "undefined") return;
    function onKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if (event.key === "?" && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const target = event.target as HTMLElement | null;
        if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
        event.preventDefault();
        setHelpOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function navigate(next: ModeId) {
    if (next !== "builder") setTourActive(false);
    if (next !== "home") setRecents(recordRecent(next));
    if (next !== "periodic") setPendingElementZ(null);
    if (next !== "reactions") setPendingReaction(null);
    setMode(next);
  }
  function openElement(z: number) {
    setPendingElementZ(z);
    setPendingReaction(null);
    setMode("periodic");
    setRecents(recordRecent("periodic"));
  }
  function openReaction(pair: [string, string]) {
    setPendingReaction(pair);
    setPendingElementZ(null);
    setMode("reactions");
    setRecents(recordRecent("reactions"));
  }
  function openGraphInBuilder(graph: MoleculeGraph) {
    setTourActive(false);
    useMoleculeStore.getState().loadGraph(graph);
    setRecents(recordRecent("builder"));
    setPendingElementZ(null);
    setMode("builder");
  }
  function handleToggleFavorite(nextMode: ModeId) { setFavorites(toggleFavorite(nextMode)); }
  function toggleTheme() { setTheme(theme === "dark" ? "light" : "dark"); }
  function toggleLang() { setLang(lang === "en" ? "fa" : "en"); }
  function toggleSound() { const next = !soundOn; setSoundOn(next); saveSoundEnabled(next); if (next) playSound("pop"); }
  function startTour() { setSettingsOpen(false); useMoleculeStore.getState().clear(); setTourActive(true); setMode("builder"); }
  function finishTour() { setTourActive(false); setTourDone(true); writeStorage(ONBOARDING_KEY, "done"); }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">{t("skipToContent", lang)}</a>
      <header className="topbar">
        <div className="topbar-left">
          <button className="brand" onClick={() => setMode("home")} aria-label={t("home", lang)}><span className="brand-mark" aria-hidden="true">⚛</span><span>{t("appName", lang)}</span></button>
          {mode !== "home" && (
            <>
              <button className="chip small-chip topbar-back" data-action="home" onClick={() => setMode("home")}>{t("back", lang)}</button>
              <span className="topbar-room" aria-current="page">{roomTitle(mode, lang)}</span>
            </>
          )}
        </div>
        <div className="topbar-actions">
          <button className="chip icon-chip" data-action="palette" onClick={() => setPaletteOpen(true)} aria-label={t("searchEverything", lang)} title={t("searchEverything", lang)}>⌕</button>
          <button className="chip icon-chip" data-action="help" onClick={() => setHelpOpen(true)} aria-label={t("helpOpen", lang)} title={t("helpOpen", lang)}>?</button>
          <button className="chip icon-chip" data-action="theme" onClick={toggleTheme} aria-label={t(theme === "dark" ? "themeToLight" : "themeToDark", lang)} title={t(theme === "dark" ? "themeToLight" : "themeToDark", lang)}>{theme === "dark" ? "☀" : "☾"}</button>
          <button className="chip lang-chip" data-action="lang" onClick={toggleLang} aria-label={t("language", lang)}>{lang === "en" ? t("persian", lang) : t("english", lang)}</button>
          <button className="chip" data-action="settings" onClick={() => setSettingsOpen(true)} aria-label={t("settingsTitle", lang)}>{t("settingsTitle", lang)}</button>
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
        <Suspense fallback={
          <main className="placeholder">
            <div className="room-skeleton" role="status">
              <span className="sr-only">{t("loadingRoom", lang)}</span>
              <Skeleton width="42%" height={28} radius={10} />
              <div className="scene-skeleton" aria-hidden="true"><span /><span /><span /><span /></div>
              <div className="room-skeleton-row">
                <Skeleton width="30%" height={44} radius={999} />
                <Skeleton width="30%" height={44} radius={999} />
                <Skeleton width="22%" height={44} radius={999} />
              </div>
            </div>
          </main>
        }>
        {mode === "home" ? <Home lang={lang} lastRoom={lastRoom} onNavigate={navigate} onStartTour={startTour} tourDone={tourDone} onOpenPalette={() => setPaletteOpen(true)} recents={recents} favorites={favorites} onToggleFavorite={handleToggleFavorite} skin={labSkin} onSkinChange={setLabSkin} />
          : mode === "periodic" ? <PeriodicExplorer lang={lang} initialZ={pendingElementZ} onNavigate={navigate} />
          : mode === "builder" ? <MoleculeBuilder lang={lang} tutorial={tourActive} onTutorialComplete={finishTour} onNavigate={navigate} />
          : mode === "reactions" ? <ReactionsLab lang={lang} initialPair={pendingReaction} />
          : mode === "states" ? <StatesLab lang={lang} />
          : mode === "sandbox" ? <SandboxLab lang={lang} />
          : mode === "quests" ? <QuestsLab lang={lang} onNavigate={navigate} />
          : mode === "quiz" ? <QuizLab lang={lang} />
          : mode === "gallery" ? <GalleryLab lang={lang} onNavigate={navigate} />
          : mode === "design" ? <ComponentGallery lang={lang} />
          : mode === "about" ? <AboutPanel lang={lang} onReplayTour={startTour} />
          : <Home lang={lang} lastRoom={lastRoom} onNavigate={navigate} onStartTour={startTour} tourDone={tourDone} onOpenPalette={() => setPaletteOpen(true)} recents={recents} favorites={favorites} onToggleFavorite={handleToggleFavorite} skin={labSkin} onSkinChange={setLabSkin} />}
        </Suspense>
        </ErrorBoundary>
      </div>
      <footer className="footer">
        <span>{t("limits", lang)}</span>
        <button className="creator footer-link" onClick={() => navigate("about")}>{t("creator", lang)}: Amin · Telegram @mozrd · Rubika @angosht0</button>
      </footer>
      <ToastHost lang={lang} />
      <CommandPalette open={paletteOpen} lang={lang} onClose={() => setPaletteOpen(false)} onNavigate={navigate}
        onOpenGraph={openGraphInBuilder} onOpenElement={openElement} onOpenReaction={openReaction} onOpenSettings={() => { setPaletteOpen(false); setSettingsOpen(true); }}
        onOpenHelp={() => { setPaletteOpen(false); setHelpOpen(true); }}
        onStartTour={startTour} onToggleTheme={toggleTheme} onToggleLanguage={toggleLang} />
      <SettingsDialog open={settingsOpen} lang={lang} theme={theme} labTheme={labTheme} soundOn={soundOn}
        onClose={() => setSettingsOpen(false)} onToggleTheme={toggleTheme}
        onToggleLabTheme={() => setLabTheme(labTheme === "night" ? "day" : "night")}
        onToggleLang={toggleLang} onToggleSound={toggleSound} onNavigate={navigate} onReplayTour={startTour} />
      <HelpDialog open={helpOpen} lang={lang} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
