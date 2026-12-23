import { useState } from "react";
import { isolateLtr, t, type Lang, type StringKey } from "@atomia/ui";
import { createQuizStats, makeFlashcard, nextQuizQuestion, recordAnswer, type QuizQuestion, type QuizStats } from "./quizEngine";
import { playSound } from "./sounds";
const BEST_KEY = "atomia.quiz.best.v1";
function loadBest(): number { if (typeof localStorage === "undefined") return 0; try { return Number.parseInt(localStorage.getItem(BEST_KEY) ?? "0", 10) || 0; } catch { return 0; } }
function saveBest(value: number): void { if (typeof localStorage === "undefined") return; try { localStorage.setItem(BEST_KEY, String(value)); } catch { /* ignore */ } }
const KIND_KEY: Record<string, StringKey> = { molecule: "questionMolecule", element: "questionElement", balance: "questionBalance", flashcard: "questionFlashcard" };
const DIFF_KEY: Record<string, StringKey> = { easy: "difficultyEasy", medium: "difficultyMedium", hard: "difficultyHard" };
export function QuizLab({ lang }: { lang: Lang }) {
  const [tab, setTab] = useState<"flashcard" | "quiz">("flashcard");
  const [stats, setStats] = useState<QuizStats>(() => createQuizStats());
  const [best, setBest] = useState<number>(() => loadBest());
  const [question, setQuestion] = useState<QuizQuestion>(() => makeFlashcard(lang));
  const [revealed, setRevealed] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  function applyAnswer(correct: boolean) {
    playSound(correct ? "correct" : "wrong");
    const next = recordAnswer(stats, correct);
    setStats(next);
    if (next.bestStreak > best) { setBest(next.bestStreak); saveBest(next.bestStreak); }
    return next;
  }
  function flashResult(knew: boolean) { applyAnswer(knew); setQuestion(makeFlashcard(lang)); setRevealed(false); }
  function answer(index: number) {
    if (selected !== null) return;
    setSelected(index);
    applyAnswer(index === question.correctIndex);
  }
  function switchTab(nextTab: "flashcard" | "quiz") {
    setTab(nextTab); setSelected(null); setRevealed(false);
    setQuestion(nextTab === "flashcard" ? makeFlashcard(lang) : nextQuizQuestion(lang, stats.difficulty));
  }
  function advance() { setQuestion(nextQuizQuestion(lang, stats.difficulty)); setSelected(null); setRevealed(false); }
  return (
    <main className="quiz">
      <div className="explorer-head quests-head">
        <div><h1>{t("quizTitle", lang)}</h1><p className="muted">{t("quizHint", lang)}</p></div>
        <div className="builder-stats">
          <span className="stat">🔥 {t("streak", lang)}: {stats.streak}</span>
          <span className="stat">🏆 {t("bestStreak", lang)}: {best}</span>
          <span className="stat">{t("difficulty", lang)}: {t(DIFF_KEY[stats.difficulty], lang)}</span>
        </div>
      </div>
      <div className="chips" role="tablist" aria-label={t("quizTitle", lang)}>
        <button role="tab" aria-selected={tab === "flashcard"} className={`pill ${tab === "flashcard" ? "active" : ""}`} onClick={() => switchTab("flashcard")}>{t("flashcards", lang)}</button>
        <button role="tab" aria-selected={tab === "quiz"} className={`pill ${tab === "quiz" ? "active" : ""}`} onClick={() => switchTab("quiz")}>{t("quizMode", lang)}</button>
      </div>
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
              return <button key={`${option}-${index}`} className={`quiz-option ${cls}`} disabled={selected !== null} onClick={() => answer(index)} dir="auto">{option}</button>;
            })}
          </div>
          {selected !== null && (
            <div className="quiz-feedback" role="status">
              <p className={selected === question.correctIndex ? "valence-message ok" : "valence-message danger"}>
                {selected === question.correctIndex ? t("correct", lang) : `${t("tryAgain", lang)} — ${question.answer}`}
              </p>
              <p className="muted small">{question.explanation[lang]}</p>
              <button className="primary" onClick={advance}>{t("nextQuestion", lang)}</button>
            </div>
          )}
          <p className="muted small">{t("correctCount", lang)}: {stats.correct} / {stats.answered}</p>
        </section>
      )}
    </main>
  );
}
