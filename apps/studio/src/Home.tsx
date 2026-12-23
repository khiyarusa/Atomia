import { t, type Lang, type ModeId, type StringKey } from "@atomia/ui";
const MODE_KEY: Partial<Record<ModeId, StringKey>> = { builder: "build", reactions: "react", periodic: "explore", states: "statesTitle", sandbox: "sandboxTitle", quests: "questsTitle", quiz: "quizTitle", gallery: "galleryTitle", design: "designSystem", about: "about" };
export function roomTitle(mode: ModeId, lang: Lang): string { const key = MODE_KEY[mode]; return key ? t(key, lang) : t("appName", lang); }
export function Home({ lang, lastRoom, onNavigate, onStartTour, tourDone }: { lang: Lang; lastRoom: ModeId | null; onNavigate: (mode: ModeId) => void; onStartTour: () => void; tourDone: boolean; }) {
  return (
    <main className="home">
      <div className="hero"><h1>{t("tagline", lang)}</h1><p className="muted">{t("choosePath", lang)}</p></div>
      <section className="doors" aria-label={t("choosePath", lang)}>
        <button className="door door-build" data-mode="builder" onClick={() => onNavigate("builder")}><span className="door-icon" aria-hidden="true">✦</span><span className="door-title">{t("build", lang)}</span><span className="door-hint">{t("buildHint", lang)}</span></button>
        <button className="door door-react" data-mode="reactions" onClick={() => onNavigate("reactions")}><span className="door-icon" aria-hidden="true">⚗</span><span className="door-title">{t("react", lang)}</span><span className="door-hint">{t("reactHint", lang)}</span></button>
        <button className="door door-explore" data-mode="periodic" onClick={() => onNavigate("periodic")}><span className="door-icon" aria-hidden="true">◎</span><span className="door-title">{t("explore", lang)}</span><span className="door-hint">{t("exploreHint", lang)}</span></button>
      </section>
      <div className="home-extras">
        {lastRoom && lastRoom !== "home" && (
          <button className="chip continue-chip" onClick={() => onNavigate(lastRoom)}>▶ {t("continueRoom", lang).replace("{room}", roomTitle(lastRoom, lang))}</button>
        )}
        {!tourDone ? (
          <div className="tour-banner"><span>{t("newHere", lang)}</span><button className="primary" onClick={onStartTour}>{t("tourStart", lang)}</button></div>
        ) : (
          <button className="chip" onClick={onStartTour}>{t("replayTour", lang)}</button>
        )}
      </div>
    </main>
  );
}
