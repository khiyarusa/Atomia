import { useEffect, useState } from "react";
import { dirFor, t, type Lang, type ModeId } from "@atomia/ui";
import { PeriodicExplorer } from "./PeriodicExplorer";
import { MoleculeBuilder } from "./MoleculeBuilder";
import { ReactionsLab } from "./ReactionsLab";
import { StatesLab } from "./StatesLab";
import { SandboxLab } from "./SandboxLab";
import { QuestsLab } from "./QuestsLab";
import { QuizLab } from "./QuizLab";
import { GalleryLab } from "./GalleryLab";
import { Home, roomTitle } from "./Home";
import { AboutPanel } from "./AboutPanel";
import { ComponentGallery } from "./ComponentGallery";
import { useMoleculeStore } from "./store";
import { loadSoundEnabled, playSound, saveSoundEnabled } from "./sounds";
const MORE_MODES: ModeId[] = ["states", "sandbox", "quests", "quiz", "gallery", "design", "about"];
const LAST_MODE_KEY = "atomia.lastMode";
const ONBOARDING_KEY = "atomia.onboarding.v1";
function readLastMode(): ModeId | null {
  if (typeof localStorage === "undefined") return null;
  const value = localStorage.getItem(LAST_MODE_KEY);
  const valid: ModeId[] = ["builder","reactions","periodic","states","sandbox","quests","quiz","gallery","design","about"];
  return value && (valid as string[]).includes(value) ? (value as ModeId) : null;
}
function readTourDone(): boolean { if (typeof localStorage === "undefined") return false; return localStorage.getItem(ONBOARDING_KEY) === "done"; }
export function App() {
  const [lang, setLang] = useState<Lang>(() => { const stored = typeof localStorage !== "undefined" ? localStorage.getItem("atomia.lang") : null; return stored === "fa" ? "fa" : "en"; });
  const [mode, setMode] = useState<ModeId>("home");
  const [lastRoom, setLastRoom] = useState<ModeId | null>(() => readLastMode());
  const [tourActive, setTourActive] = useState(false);
  const [tourDone, setTourDone] = useState<boolean>(() => readTourDone());
  const [soundOn, setSoundOn] = useState<boolean>(() => loadSoundEnabled());
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = dirFor(lang); localStorage.setItem("atomia.lang", lang); }, [lang]);
  useEffect(() => { if (mode !== "home") { setLastRoom(mode); try { localStorage.setItem(LAST_MODE_KEY, mode); } catch { /* ignore */ } } }, [mode]);
  function navigate(next: ModeId) { if (next !== "builder") setTourActive(false); setMode(next); }
  function startTour() { useMoleculeStore.getState().clear(); setTourActive(true); setMode("builder"); }
  function finishTour() { setTourActive(false); setTourDone(true); try { localStorage.setItem(ONBOARDING_KEY, "done"); } catch { /* ignore */ } }
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">{t("skipToContent", lang)}</a>
      <header className="topbar">
        <button className="brand" onClick={() => setMode("home")} aria-label={t("home", lang)}><span className="brand-mark" aria-hidden="true">⚛</span><span>{t("appName", lang)}</span></button>
        <div className="topbar-actions">
          <details className="more-menu"><summary className="chip">{t("more", lang)}</summary>
            <div className="more-list">{MORE_MODES.map((id) => <button key={id} className="more-item" onClick={(event) => { event.currentTarget.closest("details")?.removeAttribute("open"); navigate(id); }}>{roomTitle(id, lang)}</button>)}</div>
          </details>
          <button className="chip" onClick={() => setLang(lang === "en" ? "fa" : "en")} aria-label={t("language", lang)}>{lang === "en" ? t("persian", lang) : t("english", lang)}</button>
          <button className="chip" aria-pressed={soundOn} aria-label={soundOn ? t("soundOn", lang) : t("soundOff", lang)} onClick={() => { const next = !soundOn; setSoundOn(next); saveSoundEnabled(next); if (next) playSound("pop"); }}>{soundOn ? "🔊" : "🔇"}</button>
        </div>
      </header>
      <div id="main-content" tabIndex={-1}>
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
        : (<main className="placeholder"><button className="chip" onClick={() => setMode("home")}>← {t("back", lang)}</button><h1>{roomTitle(mode, lang)}</h1><p className="muted">{t("comingSoon", lang)}</p></main>)}
      </div>
      <footer className="footer">
        <span>{t("limits", lang)}</span>
        <button className="creator footer-link" onClick={() => navigate("about")}>{t("creator", lang)}: Amin · Telegram @mozrd · Rubika @angosht0</button>
      </footer>
    </div>
  );
}
