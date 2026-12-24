import { useEffect, useMemo, useState } from "react";
import { formatNumber, isolateLtr, t, type Lang, type StringKey } from "@atomia/ui";
import {
  clearReviewState, createQuizStats, createTopicStats, dueSrsItems, loadMistakes, loadSrsQueue, loadTopicStats,
  makeFlashcard, nextDueFlashcard, nextQuizQuestion, recordAnswer, recordMistake, recordTopicAnswer, removeMistake,
  saveMistakes, saveSrsQueue, saveTopicStats, scheduleFlashcard, srsDueCount, topicMastery, topicOfQuestion,
  type MistakeEntry, type QuizKind, type QuizQuestion, type QuizStats, type QuizTopic, type SrsQueue, type TopicStats
} from "./quizEngine";
import { loadQuizTotals, recordQuizTotal, resetAllModeProgress } from "./modeProgress";
import { playSound } from "./sounds";
import { pushToast } from "./toast";
import { GuidedHint } from "./GuidedHint";
import { MoleculeScene } from "./MoleculeScene";
import { formulaOrSymbolVisual } from "./moleculeVisual";
import { compounds } from "@atomia/data";
const BEST_KEY = "atomia.quiz.best.v1";

/**
 * Scene shown by the deterministic CI capture (screenshots.mjs sets __ATOMIA_DETERMINISTIC__).
 * Chosen by stable compound id, never by position in the curated list: the preview is resolved
 * through compoundByFormula, so the entry must carry a real bonded graph (atoms + bonds).
 */
const CAPTURE_COMPOUND_ID = "caffeine";

/** The compound the deterministic capture shows, or null when it is missing from the data. */
export function captureCompound(): (typeof compounds)[number] | null {
  return compounds.find((compound) => compound.id === CAPTURE_COMPOUND_ID) ?? null;
}

/**
 * Deterministic first flashcard for screenshots and tests. Uses the ordinary makeFlashcard
 * path with a seeded RandomFn, so the question is a real flashcard (same shape, SRS ref and
 * explanation as any other) and every call with the same inputs returns the same question.
 */
export function deterministicQuizQuestion(lang: Lang): QuizQuestion {
  const target = captureCompound();
  if (!target) return makeFlashcard(lang, () => 0.25);
  // makeFlashcard draws random() for: branch test, list pick, id suffix.
  const index = compounds.indexOf(target);
  const pickValue = (index + 0.5) / compounds.length;
  const sequence = [0.25, pickValue, 0.25];
  let call = 0;
  return makeFlashcard(lang, () => sequence[call++ % sequence.length]);
}
function loadBest(): number { if (typeof localStorage === "undefined") return 0; try { return Number.parseInt(localStorage.getItem(BEST_KEY) ?? "0", 10) || 0; } catch { return 0; } }
function saveBest(value: number): void { if (typeof localStorage === "undefined") return; try { localStorage.setItem(BEST_KEY, String(value)); } catch { /* ignore */ } }
const KIND_KEY: Record<string, StringKey> = { molecule: "questionMolecule", element: "questionElement", balance: "questionBalance", flashcard: "questionFlashcard", reaction: "questionReaction", state: "questionState" };
const DIFF_KEY: Record<string, StringKey> = { easy: "difficultyEasy", medium: "difficultyMedium", hard: "difficultyHard" };
const TOPIC_KEY: Record<QuizTopic, StringKey> = { molecules: "topicMolecules", elements: "topicElements", equations: "topicEquations", memory: "topicMemory" };
export function QuizLab({ lang }: { lang: Lang }) {
  const [tab, setTab] = useState<"flashcard" | "quiz">("flashcard");
  const [focus, setFocus] = useState<"mixed" | QuizKind>("mixed");
  const [timerOn, setTimerOn] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [session, setSession] = useState({ answered: 0, correct: 0 });
  const [stats, setStats] = useState<QuizStats>(() => createQuizStats());
  const [best, setBest] = useState<number>(() => loadBest());
  const [totals, setTotals] = useState(() => loadQuizTotals());
  const [question, setQuestion] = useState<QuizQuestion>(() => {
    const deterministic = typeof window !== "undefined" && Boolean((window as unknown as { __ATOMIA_DETERMINISTIC__?: boolean }).__ATOMIA_DETERMINISTIC__);
    if (deterministic) return deterministicQuizQuestion(lang);
    const due = nextDueFlashcard(lang, loadSrsQueue());
    return due ?? makeFlashcard(lang);
  });
  const [revealed, setRevealed] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [srsQueue, setSrsQueue] = useState<SrsQueue>(() => loadSrsQueue());
  const [topics, setTopics] = useState<TopicStats>(() => loadTopicStats());
  const [mistakes, setMistakes] = useState<MistakeEntry[]>(() => loadMistakes());
  const dueCount = srsDueCount(srsQueue);
  const questionPreview = useMemo(() => {
    if (question.kind === "balance") return null;
    const fromPrompt = formulaOrSymbolVisual(question.prompt, false);
    if (fromPrompt) return fromPrompt;
    const fromFront = question.front.split(/[(—]/)[0];
    return formulaOrSymbolVisual(fromFront, false);
  }, [question]);
  function applyAnswer(correct: boolean, kind: QuizKind) {
    playSound(correct ? "correct" : "wrong");
    const next = recordAnswer(stats, correct);
    setStats(next);
    setSession((previous) => ({ answered: previous.answered + 1, correct: previous.correct + (correct ? 1 : 0) }));
    setTotals(recordQuizTotal(correct));
    const nextTopics = recordTopicAnswer(topics, topicOfQuestion(kind), correct);
    setTopics(nextTopics); saveTopicStats(nextTopics);
    if (next.bestStreak > best) { setBest(next.bestStreak); saveBest(next.bestStreak); }
    return next;
  }
  function flashResult(knew: boolean) {
    applyAnswer(knew, question.kind);
    const nextQueue = scheduleFlashcard(srsQueue, question, knew);
    setSrsQueue(nextQueue); saveSrsQueue(nextQueue);
    const due = nextDueFlashcard(lang, nextQueue);
    setQuestion(due ?? makeFlashcard(lang));
    setRevealed(false);
  }
  function answer(index: number) {
    if (selected !== null) return;
    setSelected(index);
    const correct = index === question.correctIndex;
    applyAnswer(correct, question.kind);
    if (correct) {
      if (mistakes.some((entry) => entry.question.id === question.id)) {
        const next = removeMistake(question.id);
        setMistakes(next);
        if (next.length === 0) pushToast(t("mistakesCleared", lang), "success");
      }
    } else {
      setMistakes(recordMistake(question));
    }
  }
  function startMistakeReview() {
    const first = mistakes[0];
    if (!first) return;
    setTab("quiz"); setSelected(null); setRevealed(false); setQuestion(first.question);
  }
  function startDueReview() {
    const due = nextDueFlashcard(lang, srsQueue);
    if (!due) return;
    setTab("flashcard"); setSelected(null); setRevealed(false); setQuestion(due);
  }
  function nextFocusedQuestion(kindOverride?: "mixed" | QuizKind): QuizQuestion {
    const active = kindOverride ?? focus;
    return nextQuizQuestion(lang, stats.difficulty, active === "mixed" ? undefined : active);
  }
  function changeFocus(next: "mixed" | QuizKind) {
    setFocus(next);
    if (tab === "quiz") { setSelected(null); setRevealed(false); setSeconds(0); setQuestion(nextFocusedQuestion(next)); }
  }
  useEffect(() => {
    if (!timerOn || tab !== "quiz" || selected !== null) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [timerOn, tab, selected]);
  function switchTab(nextTab: "flashcard" | "quiz") {
    setTab(nextTab); setSelected(null); setRevealed(false); setSeconds(0);
    if (nextTab === "flashcard") {
      const due = nextDueFlashcard(lang, srsQueue);
      setQuestion(due ?? makeFlashcard(lang));
    } else {
      setQuestion(nextFocusedQuestion());
    }
  }
  function advance() { setQuestion(nextFocusedQuestion()); setSelected(null); setRevealed(false); setSeconds(0); }
  async function shareScore() {
    const text = `Atomia — ${t("correctCount", lang)}: ${formatNumber(totals.correct, lang)}/${formatNumber(totals.answered, lang)} · ${t("bestStreak", lang)}: ${formatNumber(best, lang)}`;
    try { await navigator.clipboard.writeText(text); pushToast(t("copied", lang), "success"); } catch { pushToast(t("copyFailed", lang), "error"); }
  }
  function resetStats() {
    resetAllModeProgress();
    clearReviewState();
    try { localStorage.removeItem(BEST_KEY); } catch { /* ignore */ }
    setBest(0); setTotals({ answered: 0, correct: 0, best: 0 }); setStats(createQuizStats());
    saveMistakes([]); setMistakes([]);
    setSrsQueue([]); setTopics(createTopicStats()); setQuestion(makeFlashcard(lang));
  }
  return (
    <main className="quiz">
      <div className="explorer-head quests-head">
        <div><h1>{t("quizTitle", lang)}</h1><p className="muted">{t("quizHint", lang)}</p></div>
        <div className="builder-stats">
          <span className="stat">🔥 {t("streak", lang)}: {formatNumber(stats.streak, lang)}</span>
          <span className="stat">🏆 {t("bestStreak", lang)}: {formatNumber(best, lang)}</span>
          <span className="stat">{t("difficulty", lang)}: {t(DIFF_KEY[stats.difficulty], lang)}</span>
          <span className="stat">{t("totalCorrect", lang)}: {formatNumber(totals.correct, lang)} / {formatNumber(totals.answered, lang)}</span>
          <span className="stat">{t("dueReviews", lang)}: {formatNumber(dueCount, lang)}</span>
          <span className="stat">{t("mistakeCount", lang)}: {formatNumber(mistakes.length, lang)}</span>
        </div>
      </div>
      <GuidedHint id="quiz" lang={lang} messageKey="hintQuiz" />
      {questionPreview && (
        <section className="quiz-3d panel-card" aria-label={`${t("quizMolecule3d", lang)} ${questionPreview.label}`}>
          <MoleculeScene visual={questionPreview.visual} sceneId="quiz" lang={lang} showLabels showOrbitals={false} showParticles autoRotate accentColor="#c084fc" ariaLabel={`${t("quizMolecule3d", lang)} ${questionPreview.label}`} />
          <p className="muted small">{t("quizMoleculeHint", lang)}</p>
        </section>
      )}
      <section className="panel-card mastery-card" aria-labelledby="mastery-title">
        <div className="reaction-result-head">
          <h2 id="mastery-title">{t("masteryTitle", lang)}</h2>
          <div className="row-actions">
            <button className="chip small-chip" onClick={startMistakeReview} disabled={mistakes.length === 0}>{t("reviewMistakes", lang).replace("{count}", formatNumber(mistakes.length, lang))}</button>
            <button className="chip small-chip" onClick={startDueReview} disabled={dueCount === 0}>{t("reviewDue", lang)}</button>
          </div>
        </div>
        <div className="mastery-grid">
          {topicMastery(topics).map((entry) => (
            <div key={entry.topic} className="mastery-row">
              <span className="mastery-label">{t(TOPIC_KEY[entry.topic], lang)}</span>
              <div className="ds-progress"><span style={{ width: `${entry.percent}%` }} /></div>
              <span className="muted small">{formatNumber(entry.percent, lang)}% · {formatNumber(entry.correct, lang)}/{formatNumber(entry.answered, lang)}</span>
            </div>
          ))}
        </div>
        <p className="muted small">{t("srsHint", lang)}</p>
      </section>
      <div className="panel-card quiz-totals">
        <span className="muted small"><strong>{t("quizTotals", lang)}:</strong> {t("totalAnswered", lang)} {formatNumber(totals.answered, lang)} · {t("correctCount", lang)} {formatNumber(totals.correct, lang)} · {t("bestStreak", lang)} {formatNumber(best, lang)}</span>
        <div className="row-actions">
          <button className="chip small-chip" onClick={() => void shareScore()}>{t("shareResult", lang)}</button>
          <button className="chip small-chip" onClick={resetStats}>{t("resetStats", lang)}</button>
        </div>
      </div>
      <div className="chips" role="tablist" aria-label={t("quizTitle", lang)}>
        <button role="tab" aria-selected={tab === "flashcard"} className={`pill ${tab === "flashcard" ? "active" : ""}`} onClick={() => switchTab("flashcard")}>{t("flashcards", lang)}</button>
        <button role="tab" aria-selected={tab === "quiz"} className={`pill ${tab === "quiz" ? "active" : ""}`} onClick={() => switchTab("quiz")}>{t("quizMode", lang)}</button>
      </div>
      {tab === "quiz" && (
        <div className="quiz-focus-row" role="group" aria-label={t("quizFocusLabel", lang)}>
          <span className="muted small">{t("quizFocusLabel", lang)}:</span>
          {(["mixed", "molecule", "element", "balance", "reaction", "state"] as const).map((kind) => (
            <button key={kind} className={`pill ${focus === kind ? "active" : ""}`} aria-pressed={focus === kind} onClick={() => changeFocus(kind)}>
              {t(kind === "mixed" ? "quizFocusMixed" : kind === "molecule" ? "quizFocusMolecule" : kind === "element" ? "quizFocusElement" : kind === "balance" ? "quizFocusBalance" : kind === "reaction" ? "quizFocusReaction" : "quizFocusState", lang)}
            </button>
          ))}
          <button className={`chip small-chip ${timerOn ? "active" : ""}`} aria-pressed={timerOn} onClick={() => setTimerOn((value) => !value)}>
            ⏱ {t("timerToggle", lang)}{timerOn ? ` · ${t("timerSeconds", lang).replace("{seconds}", formatNumber(seconds, lang))}` : ""}
          </button>
        </div>
      )}
      {tab === "quiz" && session.answered > 0 && (
        <section className="panel-card session-summary" aria-labelledby="session-summary-title">
          <div>
            <h2 id="session-summary-title" className="small">{t("sessionSummaryTitle", lang)}</h2>
            <p className="muted small">{t("sessionAccuracy", lang).replace("{correct}", formatNumber(session.correct, lang)).replace("{answered}", formatNumber(session.answered, lang))}</p>
          </div>
          <div className="row-actions">
            <button className="chip small-chip" onClick={startMistakeReview} disabled={mistakes.length === 0}>{t("reviewMistakes", lang).replace("{count}", formatNumber(mistakes.length, lang))}</button>
            <button className="chip small-chip" onClick={startDueReview} disabled={dueCount === 0}>{t("reviewDue", lang)}</button>
          </div>
        </section>
      )}
      {tab === "flashcard" ? (
        <section className="panel-card flashcard-card">
          <span className="match-badge formula">{t("questionFlashcard", lang)}</span>
          <p className="flashcard-front" dir="ltr">{isolateLtr(question.front)}</p>
          {revealed ? (
            <>
              <p className="flashcard-back">{question.back}</p>
              <p className="muted small">{question.explanation[lang]}</p>
              <div className="row-actions">
                <button className="primary" onClick={() => flashResult(true)}>{t("gotIt", lang)}</button>
                <button className="chip" onClick={() => flashResult(false)}>{t("review", lang)}</button>
              </div>
            </>
          ) : <button className="primary" onClick={() => setRevealed(true)}>{t("reveal", lang)}</button>}
        </section>
      ) : (
        <section className="panel-card quiz-card" aria-live="polite">
          <span className="match-badge formula">{t(KIND_KEY[question.kind], lang)}</span>
          <p className="muted">{question.helper[lang]}</p>
          <p className="quiz-prompt" dir="ltr">{isolateLtr(question.prompt)}</p>
          <div className="quiz-options">
            {question.options.map((option, index) => {
              const isCorrect = index === question.correctIndex;
              const isPicked = selected === index;
              const cls = selected === null ? "" : isCorrect ? "correct" : isPicked ? "wrong" : "dim";
              return <button key={`${option}-${index}`} className={`quiz-option ${cls}`} disabled={selected !== null} onClick={() => answer(index)} dir="auto">{option}{selected !== null && isCorrect ? " ✓" : selected !== null && isPicked ? " ✗" : ""}</button>;
            })}
          </div>
          {selected !== null && (
            <div className="quiz-feedback" role="status">
              <p className={selected === question.correctIndex ? "valence-message ok" : "valence-message danger"}>
                {selected === question.correctIndex ? t("correct", lang) : `${t("tryAgain", lang)} — ${question.answer}`}
              </p>
              <p className="muted small"><strong>{t("whyAnswer", lang)}</strong> {question.explanation[lang]}</p>
              <button className="primary" onClick={advance}>{t("nextQuestion", lang)}</button>
            </div>
          )}
          <p className="muted small">{t("correctCount", lang)}: {formatNumber(stats.correct, lang)} / {formatNumber(stats.answered, lang)}</p>
        </section>
      )}
    </main>
  );
}
