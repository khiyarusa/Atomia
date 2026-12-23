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
const MORE_MODES: ModeId[] = ["states", "sandbox", "quests", "quiz", "gallery", "about"];
export function App() {
  const [lang, setLang] = useState<Lang>(() => { const stored = typeof localStorage !== "undefined" ? localStorage.getItem("atomia.lang") : null; return stored === "fa" ? "fa" : "en"; });
  const [mode, setMode] = useState<ModeId>("home");
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = dirFor(lang); localStorage.setItem("atomia.lang", lang); }, [lang]);
  const titleFor = (id: ModeId): string => {
    switch (id) {
      case "builder": return t("build", lang);
      case "reactions": return t("react", lang);
      case "periodic": return t("explore", lang);
      case "states": return t("statesTitle", lang);
      case "sandbox": return t("sandboxTitle", lang);
      case "quests": return t("questsTitle", lang);
      case "quiz": return t("quizTitle", lang);
      case "gallery": return t("galleryTitle", lang);
      case "about": return t("about", lang);
      default: return t("appName", lang);
    }
  };
  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setMode("home")} aria-label={t("home", lang)}>
          <span className="brand-mark" aria-hidden="true">⚛</span><span>{t("appName", lang)}</span>
        </button>
        <div className="topbar-actions">
          <details className="more-menu">
            <summary className="chip">{t("more", lang)}</summary>
            <div className="more-list">{MORE_MODES.map((id) => <button key={id} className="more-item" onClick={() => setMode(id)}>{titleFor(id)}</button>)}</div>
          </details>
          <button className="chip" onClick={() => setLang(lang === "en" ? "fa" : "en")} aria-label={t("language", lang)}>
            {lang === "en" ? t("persian", lang) : t("english", lang)}
          </button>
        </div>
      </header>
      {mode === "home" ? (
        <main className="home">
          <div className="hero"><h1>{t("tagline", lang)}</h1><p className="muted">{t("choosePath", lang)}</p></div>
          <section className="doors" aria-label={t("choosePath", lang)}>
            <button className="door door-build" onClick={() => setMode("builder")}><span className="door-icon" aria-hidden="true">✦</span><span className="door-title">{t("build", lang)}</span><span className="door-hint">{t("buildHint", lang)}</span></button>
            <button className="door door-react" onClick={() => setMode("reactions")}><span className="door-icon" aria-hidden="true">⚗</span><span className="door-title">{t("react", lang)}</span><span className="door-hint">{t("reactHint", lang)}</span></button>
            <button className="door door-explore" onClick={() => setMode("periodic")}><span className="door-icon" aria-hidden="true">◎</span><span className="door-title">{t("explore", lang)}</span><span className="door-hint">{t("exploreHint", lang)}</span></button>
          </section>
        </main>
      ) : mode === "periodic" ? <PeriodicExplorer lang={lang} />
        : mode === "builder" ? <MoleculeBuilder lang={lang} />
        : mode === "reactions" ? <ReactionsLab lang={lang} />
        : mode === "states" ? <StatesLab lang={lang} />
        : mode === "sandbox" ? <SandboxLab lang={lang} />
        : mode === "quests" ? <QuestsLab lang={lang} onNavigate={setMode} />
        : mode === "quiz" ? <QuizLab lang={lang} />
        : mode === "gallery" ? <GalleryLab lang={lang} onNavigate={setMode} />
        : (
          <main className="placeholder">
            <button className="chip" onClick={() => setMode("home")}>← {t("back", lang)}</button>
            <h1>{titleFor(mode)}</h1><p className="muted">{t("comingSoon", lang)}</p>
          </main>
        )}
      <footer className="footer">
        <span>{t("limits", lang)}</span>
        <span className="creator">{t("creator", lang)}: Amin · Telegram <a href="https://t.me/mozrd" target="_blank" rel="noreferrer">@mozrd</a> · Rubika @angosht0</span>
      </footer>
    </div>
  );
}
