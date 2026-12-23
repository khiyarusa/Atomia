import { useEffect, useState } from "react";
import { t, type Lang, type ModeId, type StringKey } from "@atomia/ui";
import { loadFirstRun, loadFirstRunProgress, saveFirstRun, type FirstRunState } from "./labPrefs";

const MODE_KEY: Partial<Record<ModeId, StringKey>> = { builder: "build", reactions: "react", periodic: "explore", states: "statesTitle", sandbox: "sandboxTitle", quests: "questsTitle", quiz: "quizTitle", gallery: "galleryTitle", design: "designSystem", about: "about" };
export function roomTitle(mode: ModeId, lang: Lang): string { const key = MODE_KEY[mode]; return key ? t(key, lang) : t("appName", lang); }

export function Home({ lang, lastRoom, onNavigate, onStartTour, tourDone, onOpenPalette, recents = [], favorites = [], onToggleFavorite }: {
  lang: Lang; lastRoom: ModeId | null; onNavigate: (mode: ModeId) => void; onStartTour: () => void; tourDone: boolean;
  onOpenPalette?: () => void; recents?: ModeId[]; favorites?: ModeId[]; onToggleFavorite?: (mode: ModeId) => void;
}) {
  const [firstRun, setFirstRun] = useState<FirstRunState>(() => loadFirstRun());
  const [progress, setProgress] = useState(() => loadFirstRunProgress());
  useEffect(() => {
    const next = loadFirstRunProgress();
    setProgress(next);
    if (next.builtWater && next.ranReaction && next.finishedMission && firstRun.status === "active") {
      const done = saveFirstRun("done");
      setFirstRun(done);
    }
  }, [firstRun.status]);
  const steps: Array<[boolean, StringKey]> = [
    [progress.builtWater, "firstRunStepBuild"],
    [progress.ranReaction, "firstRunStepReact"],
    [progress.finishedMission, "firstRunStepMission"]
  ];
  const doneCount = steps.filter(([done]) => done).length;
  const showChecklist = firstRun.status !== "done" && !(progress.builtWater && progress.ranReaction && progress.finishedMission);
  function skipFirstRun() { setFirstRun(saveFirstRun("skipped")); }
  function resumeFirstRun() { setFirstRun(saveFirstRun("active")); }
  return (
    <main className="home">
      <div className="hero">
        <h1>{t("tagline", lang)}</h1>
        <p className="muted">{t("choosePath", lang)}</p>
        {onOpenPalette && (
          <button className="chip home-search" data-action="open-palette" onClick={onOpenPalette}>
            <span aria-hidden="true">⌕</span> {t("searchEverything", lang)} <kbd>Ctrl K</kbd>
          </button>
        )}
      </div>
      <section className="doors" aria-label={t("choosePath", lang)}>
        <button className="door door-build" data-mode="builder" onClick={() => onNavigate("builder")}><span className="door-icon" aria-hidden="true">✦</span><span className="door-title">{t("build", lang)}</span><span className="door-hint">{t("buildHint", lang)}</span></button>
        <button className="door door-react" data-mode="reactions" onClick={() => onNavigate("reactions")}><span className="door-icon" aria-hidden="true">⚗</span><span className="door-title">{t("react", lang)}</span><span className="door-hint">{t("reactHint", lang)}</span></button>
        <button className="door door-explore" data-mode="periodic" onClick={() => onNavigate("periodic")}><span className="door-icon" aria-hidden="true">◎</span><span className="door-title">{t("explore", lang)}</span><span className="door-hint">{t("exploreHint", lang)}</span></button>
      </section>
      {onToggleFavorite && (
        <div className="chips home-favorites" role="group" aria-label={t("favorites", lang)}>
          {(["builder", "reactions", "periodic", "states", "sandbox", "quests", "quiz", "gallery"] as ModeId[]).map((mode) => {
            const active = favorites.includes(mode);
            return (
              <button key={mode} className={`pill fav-pill ${active ? "active" : ""}`} aria-pressed={active}
                onClick={() => onToggleFavorite(mode)}>
                <span aria-hidden="true">{active ? "★" : "☆"}</span> {roomTitle(mode, lang)}
              </button>
            );
          })}
        </div>
      )}
      <div className="home-extras">
        {lastRoom && lastRoom !== "home" && (
          <button className="chip continue-chip" onClick={() => onNavigate(lastRoom)}>▶ {t("continueRoom", lang).replace("{room}", roomTitle(lastRoom, lang))}</button>
        )}
        {recents.length > 0 && (
          <div className="chips home-recents" role="group" aria-label={t("recents", lang)}>
            <span className="muted small">{t("recents", lang)}:</span>
            {recents.map((mode) => (
              <button key={mode} className="chip small-chip" onClick={() => onNavigate(mode)}>{roomTitle(mode, lang)}</button>
            ))}
          </div>
        )}
      </div>
      <section className="panel-card first-run-card" aria-labelledby="first-run-title">
        <div className="reaction-result-head">
          <h2 id="first-run-title">{t("firstRunTitle", lang)}</h2>
          <span className="match-badge structure">{t("firstRunProgress", lang).replace("{done}", String(doneCount)).replace("{total}", "3")}</span>
        </div>
        {showChecklist ? (
          <>
            <ol className="first-run-steps">
              {steps.map(([done, key]) => (
                <li key={key} className={done ? "goal-done" : ""}><span aria-hidden="true">{done ? "✓" : "○"}</span> {t(key, lang)}</li>
              ))}
            </ol>
            <div className="ds-progress" aria-hidden="true"><span style={{ width: `${Math.round((doneCount / 3) * 100)}%` }} /></div>
            <div className="builder-actions">
              <button className="primary" onClick={onStartTour}>{t("tourStart", lang)}</button>
              {firstRun.status === "active"
                ? <button className="chip" onClick={skipFirstRun}>{t("firstRunSkip", lang)}</button>
                : <button className="chip" onClick={resumeFirstRun}>{t("firstRunResume", lang)}</button>}
            </div>
            {firstRun.status === "skipped" && <p className="muted small">{t("firstRunSkippedHint", lang)}</p>}
          </>
        ) : (
          <>
            <p className="muted small">{t("firstRunDone", lang)}</p>
            {tourDone && <button className="chip" onClick={onStartTour}>{t("replayTour", lang)}</button>}
          </>
        )}
      </section>
    </main>
  );
}
