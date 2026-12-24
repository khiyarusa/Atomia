import { useMemo, useState } from "react";
import { experimentCategories, experimentChains, experiments, type ExperimentData } from "@atomia/data";
import { formatNumber, t, type Lang, type ModeId, type StringKey } from "@atomia/ui";
import { completeQuest, isQuestUnlocked, loadProgress, resetProgress, totalStars, type QuestProgress } from "./progress";
import { playSound } from "./sounds";
import { pushToast } from "./toast";
import { ConfirmDialog } from "./Feedback";
import { GuidedHint } from "./GuidedHint";
import { MoleculeScene } from "./MoleculeScene";
import { formulaOrSymbolVisual } from "./moleculeVisual";
const CATEGORY_KEY: Record<string, StringKey> = { build: "categoryBuild", react: "categoryReact", explore: "categoryExplore", states: "categoryStates", sandbox: "categorySandbox", quiz: "categoryQuiz" };
const DIFFICULTY_KEY: Record<string, StringKey> = { beginner: "difficultyBeginner", easy: "difficultyEasy", medium: "difficultyMedium", hard: "difficultyHard" };
const ROOM_FOR_STEP: Record<string, ModeId> = { build: "builder", react: "reactions", explore: "periodic", quiz: "quiz", states: "states", sandbox: "sandbox" };
const ROOM_TITLE_KEY: Record<ModeId, StringKey> = { builder: "builderTitle", reactions: "reactionsTitle", periodic: "periodicTitle", quiz: "quizTitle", states: "statesTitle", sandbox: "sandboxTitle", quests: "questsTitle", gallery: "galleryTitle", home: "home", design: "designSystem", about: "about" };
export function QuestsLab({ lang, onNavigate }: { lang: Lang; onNavigate: (mode: ModeId) => void }) {
  const [progress, setProgress] = useState<QuestProgress>(() => loadProgress());
  const [category, setCategory] = useState("build");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [celebrate, setCelebrate] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [checkAnswer, setCheckAnswer] = useState<number | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const byCategory = useMemo(() => experiments.filter((experiment) => experiment.id.startsWith(`quest-${category}-`)), [category]);
  const chainOverview = useMemo(() => experimentChains().map((chain) => {
    const missions = experiments.filter((item) => item.chain === chain);
    const done = missions.filter((item) => Boolean(progress.completed[item.id])).length;
    const next = missions.find((item) => !progress.completed[item.id]) ?? null;
    return { chain, missions, done, next };
  }), [progress]);
  const selected = selectedId ? experiments.find((e) => e.id === selectedId) ?? null : byCategory[0] ?? null;
  const targetPreview = useMemo(() => selected?.target ? formulaOrSymbolVisual(selected.target, true) : null, [selected]);
  const selectedUnlocked = selected ? isQuestUnlocked(progress, selected.unlockAfter) : false;
  const completedCount = Object.keys(progress.completed).length;
  const stars = totalStars(progress);
  function selectQuest(quest: ExperimentData) { setSelectedId(quest.id); setCheckedSteps({}); setCelebrate(null); setCopied(false); setCheckAnswer(null); setHintLevel(0); }
  const nextQuest = selected ? byCategory[byCategory.findIndex((item) => item.id === selected.id) + 1] ?? null : null;
  const chainMissions = selected ? experiments.filter((item) => item.chain === selected.chain) : [];
  const chainDoneCount = chainMissions.filter((item) => Boolean(progress.completed[item.id])).length;
  async function copyProgress() {
    if (!selected) return;
    const text = `Atomia — ${selected.title[lang]} · ${t("completedCount", lang)}: ${completedCount} · ⭐ ${stars}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); pushToast(t("copied", lang), "success"); } catch { setCopied(false); pushToast(t("copyFailed", lang), "error"); }
  }
  function toggleStep(stepKey: string) { setCheckedSteps((prev) => ({ ...prev, [stepKey]: !prev[stepKey] })); }
  function confirmResetProgress() {
    setProgress(resetProgress());
    setResetOpen(false);
    setCheckedSteps({});
    setCheckAnswer(null);
    setCelebrate(null);
    setSelectedId(null);
    pushToast(t("progressReset", lang), "success");
  }
  const activeStep = selected ? (selected.steps.find((step, index) => !checkedSteps[`${selected.id}-${step.id}-${index}`]) ?? selected.steps[selected.steps.length - 1]) : null;
  const activeRoom = activeStep ? ROOM_FOR_STEP[activeStep.completion] ?? "builder" : "builder";
  const hints = selected && activeStep ? [
    t("missionHint1", lang).replace("{goal}", selected.goal[lang]),
    t("missionHint2", lang).replace("{hint}", activeStep.hint[lang]),
    t("missionHint3", lang).replace("{instruction}", activeStep.instruction[lang]).replace("{room}", t(ROOM_TITLE_KEY[activeRoom], lang))
  ] : [];
  function finishQuest() {
    if (!selected) return;
    const allDone = selected.steps.every((step, index) => checkedSteps[`${selected.id}-${step.id}-${index}`]);
    const checkOk = !selected.learningCheck || checkAnswer === selected.learningCheck.correctIndex;
    if (!allDone || !checkOk) return;
    playSound("fanfare");
    setProgress(completeQuest(progress, selected.id, selected.stars));
    setCelebrate(selected.id);
  }
  return (
    <main className="quests">
      <div className="explorer-head quests-head">
        <div><h1>{t("questsTitle", lang)}</h1><p className="muted">{t("questsHint", lang)}</p></div>
        <div className="builder-stats">
          <span className="stat">⭐ {formatNumber(stars, lang)}</span>
          <span className="stat">{t("completedCount", lang)}: {formatNumber(completedCount, lang)}</span>
          <button className="chip small-chip danger-chip" onClick={() => setResetOpen(true)} disabled={completedCount === 0}>{t("resetProgress", lang)}</button>
        </div>
      </div>
      <GuidedHint id="quests" lang={lang} messageKey="hintQuests" />
      {selected && targetPreview && (
        <section className="quest-target panel-card" aria-label={t("missionTarget3d", lang)}>
          <div className="quest-target-stage">
            <MoleculeScene
              visual={targetPreview.visual}
              sceneId="quests"
              lang={lang}
              showLabels
              showOrbitals
              showParticles
              autoRotate
              accentColor="#fbbf24"
              ariaLabel={`${t("missionTarget3d", lang)} ${targetPreview.label}`}
            />
          </div>
          <div className="quest-target-copy">
            <span className="match-badge formula">{t("questsTitle", lang)}</span>
            <p><strong>{t("missionTarget3d", lang)}</strong></p>
            <p className="muted small" dir="ltr">{selected.target}</p>
          </div>
        </section>
      )}
      {selected && chainMissions.length > 1 && (
        <nav className="mission-path" aria-label={t("missionMapTitle", lang)}>
          {chainMissions.map((mission, index) => {
            const done = Boolean(progress.completed[mission.id]);
            const unlocked = isQuestUnlocked(progress, mission.unlockAfter);
            const active = selected.id === mission.id;
            return (
              <span key={mission.id} className="mission-node-wrap" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                {index > 0 && <span className="mission-connector" aria-hidden="true" />}
                <button className={`mission-node ${active ? "active" : ""} ${done ? "done" : ""} ${!unlocked ? "locked" : ""}`}
                  aria-current={active ? "step" : undefined} title={mission.title[lang]} onClick={() => selectQuest(mission)}>
                  {done ? "★" : unlocked ? formatNumber(index + 1, lang) : "🔒"}
                </button>
              </span>
            );
          })}
        </nav>
      )}
      <section className="panel-card chain-overview" aria-labelledby="arcs-title">
        <h2 id="arcs-title">{t("storyArcsTitle", lang)}</h2>
        <div className="depth-grid">
          {chainOverview.map((arc) => (
            <article key={arc.chain} className="depth-card">
              <h3>{arc.chain} <span className="muted small">({formatNumber(arc.done, lang)}/{formatNumber(arc.missions.length, lang)})</span></h3>
              <div className="ds-progress" aria-hidden="true"><span style={{ width: `${Math.round((arc.done / Math.max(1, arc.missions.length)) * 100)}%` }} /></div>
              {arc.next ? (
                <button className="chip small-chip" onClick={() => { const nextCategory = arc.next!.id.split("-")[1]; setCategory(nextCategory); selectQuest(arc.next!); }}>
                  {t("continueArc", lang)}: {arc.next.title[lang]}
                </button>
              ) : (
                <p className="muted small">{t("arcComplete", lang)}</p>
              )}
            </article>
          ))}
        </div>
      </section>
      <div className="chips" role="tablist" aria-label={t("questCategories", lang)}>
        {experimentCategories().map((cat) => (
          <button key={cat} role="tab" aria-selected={category === cat} className={`pill ${category === cat ? "active" : ""}`} onClick={() => { setCategory(cat); setSelectedId(null); setCelebrate(null); setCheckedSteps({}); setCheckAnswer(null); }}>
            {t(CATEGORY_KEY[cat] ?? "questsTitle", lang)}
          </button>
        ))}
      </div>
      <div className="reaction-layout">
        <section className="quest-list" aria-label={t("questList", lang)}>
          {byCategory.map((quest) => {
            const unlocked = isQuestUnlocked(progress, quest.unlockAfter);
            const done = Boolean(progress.completed[quest.id]);
            return (
              <button key={quest.id} className={`quest-item ${selected?.id === quest.id ? "active" : ""} ${done ? "done" : ""}`} onClick={() => selectQuest(quest)}>
                <span className="quest-item-title">{quest.title[lang]}</span>
                <span className="quest-item-meta">{!unlocked ? `🔒 ${t("locked", lang)}` : done ? `✅ ${"⭐".repeat(quest.stars)}` : `${t(DIFFICULTY_KEY[quest.difficulty], lang)} · ⭐ ${quest.stars}`}</span>
              </button>
            );
          })}
        </section>
        {selected && (
          <section className="panel-card quest-detail">
            <div className="row-actions">
              <span className="match-badge formula">{t(CATEGORY_KEY[category] ?? "questsTitle", lang)}</span>
              {selected.chain && <span className="match-badge structure">{selected.chain} · {formatNumber(chainDoneCount, lang)}/{formatNumber(chainMissions.length, lang)}</span>}
            </div>
            <h2>{selected.title[lang]}</h2>
            {selected.story && <p className="detail-fact small">{selected.story[lang]}</p>}
            <p className="muted">{selected.summary[lang]}</p>
            {!selectedUnlocked ? (
              <div className="empty-stage-inline"><p>🔒 {t("lockedHint", lang)}</p></div>
            ) : (
              <>
                <p className="small"><strong>{t("goal", lang)}:</strong> {selected.goal[lang]}</p>
                <ol className="quest-steps">
                  {selected.steps.map((step, index) => {
                    const key = `${selected.id}-${step.id}-${index}`;
                    return (
                      <li key={key} className={checkedSteps[key] ? "step-done" : ""}>
                        <label className="step-check">
                          <input type="checkbox" checked={Boolean(checkedSteps[key])} onChange={() => toggleStep(key)} />
                          <span><strong>{step.title[lang]}</strong><br />{step.instruction[lang]}</span>
                        </label>
                      </li>
                    );
                  })}
                </ol>
                <div className="hint-ladder-wrap">
                  <button className="chip small-chip" onClick={() => setHintLevel((level) => Math.min(3, level + 1))} disabled={hintLevel >= 3}>
                    {t("showNextHint", lang)} ({formatNumber(hintLevel, lang)}/{formatNumber(3, lang)})
                  </button>
                  {hintLevel > 0 && (
                    <ol className="hint-ladder">
                      {hints.slice(0, hintLevel).map((hint, index) => <li key={index}>{hint}</li>)}
                    </ol>
                  )}
                </div>
                {selected.learningCheck && (
                  <div className="learning-check">
                    <h3>{t("learningCheck", lang)}: {selected.learningCheck.question[lang]}</h3>
                    <div className="quiz-options">
                      {selected.learningCheck.options.map((option, index) => {
                        const picked = checkAnswer === index;
                        const correct = index === selected.learningCheck!.correctIndex;
                        const cls = checkAnswer === null ? "" : correct ? "correct" : picked ? "wrong" : "dim";
                        return <button key={index} className={`quiz-option ${cls}`} disabled={checkAnswer !== null} onClick={() => setCheckAnswer(index)} dir="auto">{option[lang]}{checkAnswer !== null && correct ? " ✓" : checkAnswer !== null && picked ? " ✗" : ""}</button>;
                      })}
                    </div>
                    {checkAnswer !== null && (
                      <p className={checkAnswer === selected.learningCheck.correctIndex ? "valence-message ok" : "valence-message danger"} role="status">
                        {checkAnswer === selected.learningCheck.correctIndex ? t("checkCorrect", lang) : t("checkWrong", lang)}
                      </p>
                    )}
                  </div>
                )}
                {progress.completed[selected.id] && selected.reward && <p className="detail-fact small"><strong>{t("reward", lang)}:</strong> {selected.reward[lang]}</p>}
                <div className="builder-actions">
                  <button className="chip" onClick={() => onNavigate(ROOM_FOR_STEP[selected.steps[0].completion] ?? "builder")}>{t("openRoom", lang)}</button>
                  <button className="primary" onClick={finishQuest} disabled={Boolean(progress.completed[selected.id]) || !selected.steps.every((step, index) => checkedSteps[`${selected.id}-${step.id}-${index}`]) || (Boolean(selected.learningCheck) && checkAnswer !== selected.learningCheck!.correctIndex)}>
                    {progress.completed[selected.id] ? t("questDone", lang) : t("finishQuest", lang)}
                  </button>
                  <button className="chip" onClick={() => void copyProgress()}>{copied ? t("copied", lang) : t("copyText", lang)}</button>
                  {progress.completed[selected.id] && nextQuest && (
                    <button className="chip" onClick={() => selectQuest(nextQuest)}>{t("nextGoal", lang)}: {nextQuest.title[lang]}</button>
                  )}
                </div>
                {celebrate === selected.id && (
                  <p className="detail-fact celebrate" role="status">
                    🎉 {t("questComplete", lang)} <span className="star-rating" aria-hidden="true">{"⭐".repeat(selected.stars)}</span> +{formatNumber(selected.stars, lang)} ⭐
                  </p>
                )}
              </>
            )}
          </section>
        )}
      </div>
      <ConfirmDialog
        open={resetOpen}
        lang={lang}
        title={t("resetQuestConfirmTitle", lang)}
        body={t("resetQuestConfirmBody", lang)}
        confirmLabel={t("resetProgress", lang)}
        danger
        onConfirm={confirmResetProgress}
        onCancel={() => setResetOpen(false)}
      />
    </main>
  );
}
