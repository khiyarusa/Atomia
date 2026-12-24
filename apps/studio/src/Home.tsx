import { useEffect, useState } from "react";
import { t, type Lang, type ModeId, type StringKey } from "@atomia/ui";
import { loadFirstRun, loadFirstRunProgress, saveFirstRun, type FirstRunState } from "./labPrefs";
import { MoleculeScene, preferredQuality, isWeakDevice } from "./MoleculeScene";
import {
  bumpDailyStreak, computeXp, dailySuggestionFor, evaluateAchievements, evaluateSkins, levelFromXp,
  loadLabStats, localDayKey, saveLabSkin
} from "./progression";

const MODE_KEY: Partial<Record<ModeId, StringKey>> = { builder: "build", reactions: "react", periodic: "explore", states: "statesTitle", sandbox: "sandboxTitle", quests: "questsTitle", quiz: "quizTitle", gallery: "galleryTitle", design: "designSystem", about: "about" };
export function roomTitle(mode: ModeId, lang: Lang): string { const key = MODE_KEY[mode]; return key ? t(key, lang) : t("appName", lang); }

// Hero water molecule: element-true colors and the same shared 3D scene as every lab view.
const HERO_VISUAL = {
  atoms: [
    { element: "O", color: "#ff3b30", position: [0, 0, 0] as [number, number, number], radius: 0.48, label: "O" },
    { element: "H", color: "#f8fafc", position: [0.94, 0.66, 0.18] as [number, number, number], radius: 0.3, label: "H" },
    { element: "H", color: "#f8fafc", position: [-0.94, 0.66, -0.16] as [number, number, number], radius: 0.3, label: "H" }
  ],
  bonds: [{ a: 0, b: 1, order: 1 as const }, { a: 0, b: 2, order: 1 as const }]
};

export function Home({ lang, lastRoom, onNavigate, onStartTour, tourDone, onOpenPalette, recents = [], favorites = [], onToggleFavorite, skin = "night", onSkinChange }: {
  lang: Lang; lastRoom: ModeId | null; onNavigate: (mode: ModeId) => void; onStartTour: () => void; tourDone: boolean;
  onOpenPalette?: () => void; recents?: ModeId[]; favorites?: ModeId[]; onToggleFavorite?: (mode: ModeId) => void;
  skin?: string; onSkinChange?: (skin: string) => void;
}) {
  const [stats] = useState(() => loadLabStats());
  const [streak] = useState(() => bumpDailyStreak());
  const levelInfo = levelFromXp(computeXp(stats));
  const achievements = evaluateAchievements(stats);
  const skins = evaluateSkins(levelInfo.level);
  const suggestion = dailySuggestionFor(localDayKey());
  const unlockedAchievements = achievements.filter((item) => item.unlocked).length;
  function pickSkin(id: string) { const saved = saveLabSkin(id, levelInfo.level); onSkinChange?.(saved); }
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
      <div className="ambient-orbs" aria-hidden="true"><span /><span /><span /><span /><span /></div>
      <section className="home-hero" aria-label={t("molecule3dView", lang)}>
        <div className="home-hero-copy">
          <h1>{t("tagline", lang)}</h1>
          <p className="muted">{t("choosePath", lang)}</p>
          {onOpenPalette && (
            <button className="chip home-search" data-action="open-palette" onClick={onOpenPalette}>
              <span aria-hidden="true">⌕</span> {t("searchEverything", lang)} <kbd>Ctrl K</kbd>
            </button>
          )}
        </div>
        <div className="home-hero-molecule" data-hero-molecule>
          <MoleculeScene
            visual={HERO_VISUAL}
            lang={lang}
            showLabels={false}
            showOrbitals={false}
            showParticles
            autoRotate
            quality={preferredQuality()}
            deferMs={isWeakDevice() ? 1800 : 200}
            ariaLabel={`${t("molecule3dView", lang)} H₂O`}
          />
          <span className="hero-formula" dir="ltr" aria-hidden="true">H₂O</span>
        </div>
      </section>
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
      <section className="panel-card progress-card" aria-labelledby="progress-title">
        <div className="reaction-result-head">
          <h2 id="progress-title">{t("labProgressTitle", lang)}</h2>
          <span className="match-badge structure">{t("levelLabel", lang).replace("{level}", String(levelInfo.level))}</span>
        </div>
        <div className="ds-progress" aria-hidden="true"><span style={{ width: `${levelInfo.progressPercent}%` }} /></div>
        <p className="muted small">{t("xpProgress", lang).replace("{xp}", String(levelInfo.xp)).replace("{percent}", String(levelInfo.progressPercent))}</p>
        <p className="muted small">{t("dailyStreak", lang).replace("{days}", String(streak.streak)).replace("{best}", String(streak.best))}</p>
        <div className="daily-suggestion">
          <strong>{t("dailySuggestionTitle", lang)}:</strong> <span>{suggestion.title[lang]}</span>
          <p className="muted small">{suggestion.body[lang]}</p>
          <button className="chip small-chip" onClick={() => onNavigate(suggestion.room as ModeId)}>{t("trySuggestion", lang)} → {roomTitle(suggestion.room as ModeId, lang)}</button>
        </div>
        <h3 className="shelf-title">{t("achievementsTitle", lang)} <span className="muted small">({unlockedAchievements}/{achievements.length})</span></h3>
        <ul className="achievement-shelf">
          {achievements.map((item) => (
            <li key={item.id} className={item.unlocked ? "achievement unlocked" : "achievement"} title={item.hint[lang]}>
              <span aria-hidden="true">{item.unlocked ? item.icon : "○"}</span>
              <span>{item.title[lang]}</span>
              <span className="sr-only">{item.unlocked ? "✓" : item.hint[lang]}</span>
            </li>
          ))}
        </ul>
        <details className="cosmetic-details">
          <summary>{t("cosmeticTitle", lang)}</summary>
          <p className="muted small">{t("cosmeticNote", lang)}</p>
          <div className="chips">
            {skins.map((item) => (
              <button key={item.id} className={`pill ${skin === item.id ? "active" : ""}`} disabled={!item.unlocked}
                title={item.unlocked ? item.note[lang] : t("skinRequiresLevel", lang).replace("{level}", String(item.requiredLevel))}
                onClick={() => pickSkin(item.id)}>
                {item.unlocked ? (skin === item.id ? "✓ " : "") + item.title[lang] : `🔒 ${item.title[lang]} · ${t("skinRequiresLevel", lang).replace("{level}", String(item.requiredLevel))}`}
              </button>
            ))}
          </div>
        </details>
      </section>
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
