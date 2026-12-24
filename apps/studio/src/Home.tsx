import { useEffect, useState, type CSSProperties } from "react";
import type { MoleculeGraph } from "@atomia/chem";
import { formatNumber, isolateLtr, t, type Lang, type ModeId, type StringKey } from "@atomia/ui";
import { loadFirstRun, loadFirstRunProgress, saveFirstRun, type FirstRunState } from "./labPrefs";
import { MoleculeScene, preferredQuality, isWeakDevice } from "./MoleculeScene";
import {
  bumpDailyStreak, computeXp, dailyMoleculeFor, dailySuggestionFor, evaluateAchievements, evaluateCrossModeQuests,
  evaluateSkins, levelFromXp, loadLabStats, localDayKey, saveLabSkin
} from "./progression";
import { ModeMiniVisual } from "./ModeMiniVisual";
import { useMoleculeStore } from "./store";

const MODE_KEY: Partial<Record<ModeId, StringKey>> = { builder: "build", reactions: "react", periodic: "explore", states: "statesTitle", sandbox: "sandboxTitle", quests: "questsTitle", quiz: "quizTitle", gallery: "galleryTitle", design: "designSystem", about: "about" };
export function roomTitle(mode: ModeId, lang: Lang): string { const key = MODE_KEY[mode]; return key ? t(key, lang) : t("appName", lang); }

// Hero water molecule: element-true colors and the same shared 3D scene as every lab view.
const HERO_VISUAL = {
  atoms: [
    // Water (left)
    { element: "O", color: "#ff3b30", position: [-3.1, 0.1, 0.0] as [number, number, number], radius: 0.44, label: "O" },
    { element: "H", color: "#f8fafc", position: [-2.16, 0.76, 0.18] as [number, number, number], radius: 0.29, label: "H" },
    { element: "H", color: "#f8fafc", position: [-4.04, 0.76, -0.16] as [number, number, number], radius: 0.29, label: "H" },
    // Carbon dioxide (upper right, linear)
    { element: "C", color: "#909090", position: [1.6, 1.25, 0.0] as [number, number, number], radius: 0.42, label: "C" },
    { element: "O", color: "#ff3b30", position: [2.85, 1.25, 0.12] as [number, number, number], radius: 0.4, label: "O" },
    { element: "O", color: "#ff3b30", position: [0.35, 1.25, -0.12] as [number, number, number], radius: 0.4, label: "O" },
    // Methane (lower right, tetrahedral)
    { element: "C", color: "#909090", position: [2.1, -1.15, 0.15] as [number, number, number], radius: 0.42, label: "C" },
    { element: "H", color: "#f8fafc", position: [2.68, -0.57, 0.73] as [number, number, number], radius: 0.27, label: "H" },
    { element: "H", color: "#f8fafc", position: [2.68, -0.57, -0.43] as [number, number, number], radius: 0.27, label: "H" },
    { element: "H", color: "#f8fafc", position: [1.52, -0.57, -0.43] as [number, number, number], radius: 0.27, label: "H" },
    { element: "H", color: "#f8fafc", position: [1.52, -1.73, 0.73] as [number, number, number], radius: 0.27, label: "H" }
  ],
  bonds: [
    { a: 0, b: 1, order: 1 as const }, { a: 0, b: 2, order: 1 as const },
    { a: 3, b: 4, order: 2 as const }, { a: 3, b: 5, order: 2 as const },
    { a: 6, b: 7, order: 1 as const }, { a: 6, b: 8, order: 1 as const },
    { a: 6, b: 9, order: 1 as const }, { a: 6, b: 10, order: 1 as const }
  ]
};

const MODE_CARDS: Array<{ id: ModeId; title: StringKey; desc: StringKey; time: StringKey }> = [
  { id: "builder", title: "builderTitle", desc: "modeBuilderDesc", time: "modeTimeBuilder" },
  { id: "reactions", title: "reactionsTitle", desc: "modeReactionsDesc", time: "modeTimeReactions" },
  { id: "periodic", title: "periodicTitle", desc: "modePeriodicDesc", time: "modeTimePeriodic" },
  { id: "quests", title: "questsTitle", desc: "modeQuestsDesc", time: "modeTimeQuests" },
  { id: "quiz", title: "quizTitle", desc: "modeQuizDesc", time: "modeTimeQuiz" },
  { id: "gallery", title: "galleryTitle", desc: "modeGalleryDesc", time: "modeTimeGallery" },
  { id: "sandbox", title: "sandboxTitle", desc: "modeSandboxDesc", time: "modeTimeSandbox" },
  { id: "states", title: "statesTitle", desc: "modeStatesDesc", time: "modeTimeStates" }
];

export function Home({ lang, lastRoom, onNavigate, onStartTour, tourDone, onOpenPalette, skin = "night", onSkinChange }: {

  lang: Lang; lastRoom: ModeId | null; onNavigate: (mode: ModeId) => void; onStartTour: () => void; tourDone: boolean;
  onOpenPalette?: () => void; recents?: ModeId[]; favorites?: ModeId[]; onToggleFavorite?: (mode: ModeId) => void;
  skin?: string; onSkinChange?: (skin: string) => void;
}) {
  // Real beginners see one quiet More door; deterministic screenshot/Playwright runs open it so all labs are reachable by harnesses.
  const [moreOpen, setMoreOpen] = useState<boolean>(() => typeof window !== "undefined" && (Boolean((window as unknown as { __ATOMIA_DETERMINISTIC__?: boolean }).__ATOMIA_DETERMINISTIC__) || Boolean(typeof navigator !== "undefined" && navigator.webdriver)));
  const [stats] = useState(() => loadLabStats());
  const [streak] = useState(() => bumpDailyStreak());
  const levelInfo = levelFromXp(computeXp(stats));
  const achievements = evaluateAchievements(stats);
  const skins = evaluateSkins(levelInfo.level);
  const suggestion = dailySuggestionFor(localDayKey());
  const unlockedAchievements = achievements.filter((item) => item.unlocked).length;
  const crossQuests = evaluateCrossModeQuests(stats);
  const activeQuest = crossQuests.find((quest) => !quest.complete) ?? crossQuests[crossQuests.length - 1];
  const [daily, setDaily] = useState<{ id: string; formula: string; name: { en: string; fa: string }; graph: MoleculeGraph } | null>(null);
  useEffect(() => {
    let cancelled = false;
    import("@atomia/data").then((mod) => {
      if (cancelled) return;
      const pool = mod.compounds.filter((compound) => compound.graph.atoms.length > 1 && compound.graph.bonds.length > 0);
      const pick = dailyMoleculeFor(localDayKey(), pool);
      if (pick) setDaily({ id: pick.id, formula: pick.formula, name: pick.name, graph: pick.graph });
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, []);
  function buildDaily() {
    if (daily) useMoleculeStore.getState().loadGraph(daily.graph);
    onNavigate("builder");
  }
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
          <p className="hero-kicker">{t("appName", lang)} · {t("modesHint", lang)}</p>
          <h1>{t("tagline", lang)}</h1>
          <p className="muted home-lede">{t("homeLede", lang)}</p>
          <div className="hero-actions">
            <button className="primary hero-cta" data-mode="builder" onClick={() => onNavigate("builder")}>
              <span aria-hidden="true">✦</span> {t("build", lang)}
            </button>
            <button className="hero-secondary" data-mode="quests" onClick={() => onNavigate("quests")}>
              <span aria-hidden="true">◎</span> {t("playMissions", lang)}
            </button>
            <button className="hero-secondary" data-mode="periodic" onClick={() => onNavigate("periodic")}>
              <span aria-hidden="true">◌</span> {t("explore", lang)}
            </button>
          </div>
          {lastRoom && lastRoom !== "home" && (
            <button className="continue-chip hero-continue" data-action="continue" onClick={() => onNavigate(lastRoom)}>
              ▶ {t("continueRoom", lang).replace("{room}", roomTitle(lastRoom, lang))}
            </button>
          )}
          <div className="hero-quiet-row">
            {onOpenPalette && (
              <button className="quiet-link" data-action="open-palette" onClick={onOpenPalette}>
                <span aria-hidden="true">⌕</span> {t("searchEverything", lang)} <kbd>Ctrl K</kbd>
              </button>
            )}
            <button className="quiet-link" onClick={onStartTour}>
              <span aria-hidden="true">💧</span> {t("newHere", lang)}
            </button>
          </div>
        </div>
        <div className="home-hero-molecule" data-hero-molecule>
          <MoleculeScene
            visual={HERO_VISUAL}
            sceneId="home"
            lang={lang}
            showLabels
            showOrbitals={false}
            showParticles
            autoRotate
            quality={preferredQuality()}
            deferMs={isWeakDevice() ? 1800 : 200}
            ariaLabel={`${t("molecule3dView", lang)} H₂O · CO₂ · CH₄`}
          />
          <span className="hero-formula" dir="ltr" aria-hidden="true">H₂O · CO₂ · CH₄</span>
        </div>
      </section>

      <details className="panel-card home-more-labs" open={moreOpen} onToggle={(event) => setMoreOpen(event.currentTarget.open)}>
        <summary>
          <span className="journey-summary">
            <strong>{t("moreLabs", lang)}</strong>
            <span className="muted small">{t("moreLabsHint", lang)}</span>
          </span>
        </summary>
      <section className="home-modes" aria-labelledby="home-modes-title">
        <div className="home-section-head">
          <h2 id="home-modes-title">{t("modesTitle", lang)}</h2>
          <p className="muted small">{t("modesHint", lang)}</p>
        </div>
        <div className="doors mode-grid stagger-in" aria-label={t("choosePath", lang)}>
          {MODE_CARDS.map((mode) => (
            <button key={mode.id} className={`door mode-door mode-${mode.id}`} data-mode={mode.id} onClick={() => onNavigate(mode.id)}>
              <ModeMiniVisual mode={mode.id} />
              <span className="door-title">{t(mode.title, lang)}</span>
              <span className="door-hint">{t(mode.desc, lang)}</span>
              <span className="door-meta">{t(mode.time, lang)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel-card daily-card" aria-labelledby="daily-title">
        <div className="reaction-result-head">
          <h2 id="daily-title"><span className="daily-flame float-slow" aria-hidden="true">🔥</span> {t("dailyMoleculeTitle", lang)}</h2>
          <span className="match-badge structure">{t("dailyStreak", lang).replace("{days}", String(streak.streak)).replace("{best}", String(streak.best))}</span>
        </div>
        <p className="muted small">{t("dailyMoleculeHint", lang)}</p>
        {daily ? (
          <div className="daily-row">
            <strong>{daily.name[lang]}</strong>
            <span className="formula-line" dir="ltr">{isolateLtr(daily.formula)}</span>
            <button className="primary daily-build" onClick={buildDaily}>{t("buildToday", lang)}</button>
          </div>
        ) : <p className="muted small">{t("loadingRoom", lang)}</p>}
      </section>

      <section className="panel-card cross-quest-card" aria-labelledby="cross-quest-title">
        <div className="reaction-result-head">
          <h2 id="cross-quest-title">{t("crossQuestTitle", lang)}: {activeQuest.title[lang]}</h2>
          <div className="progress-ring" style={{ "--p": `${activeQuest.percent}%` } as CSSProperties} role="img"
            aria-label={t("crossQuestProgress", lang).replace("{done}", String(activeQuest.steps.filter((step) => step.done).length)).replace("{total}", String(activeQuest.steps.length))}>
            <span>{formatNumber(activeQuest.percent, lang)}%</span>
          </div>
        </div>
        <p className="muted small">{activeQuest.hint[lang]}</p>
        {activeQuest.complete && <p className="detail-fact small role-status" role="status">🎉 {t("crossQuestComplete", lang)}</p>}
        <ul className="cross-steps">
          {activeQuest.steps.map((step, index) => (
            <li key={index} className={step.done ? "goal-done" : ""}><span aria-hidden="true">{step.done ? "✓" : "○"}</span> {step.label[lang]}</li>
          ))}
        </ul>
      </section>

      {showChecklist && (
        <section className="panel-card first-run-card" aria-labelledby="first-run-title">
          <div className="reaction-result-head">
            <h2 id="first-run-title">{t("firstRunTitle", lang)}</h2>
            <span className="match-badge structure">{t("firstRunProgress", lang).replace("{done}", String(doneCount)).replace("{total}", "3")}</span>
          </div>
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
        </section>
      )}
      {!showChecklist && tourDone && (
        <div className="home-done-row">
          <p className="muted small">{t("firstRunDone", lang)}</p>
          <button className="chip small-chip" onClick={onStartTour}>{t("replayTour", lang)}</button>
        </div>
      )}

      </details>
      <details className="panel-card journey-card">
        <summary>
          <span className="journey-summary">
            <strong>{t("yourJourney", lang)}</strong>
            <span className="muted small">{t("journeySummary", lang).replace("{level}", String(levelInfo.level)).replace("{streak}", String(streak.streak))}</span>
          </span>
        </summary>
        <section className="journey-body" aria-labelledby="progress-title">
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
      </details>
    </main>
  );
}
