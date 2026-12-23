import { compounds, elements, reactions, type LocalizedText } from "@atomia/data";
export type QuizDifficulty = "easy" | "medium" | "hard";
export type QuizKind = "molecule" | "element" | "balance" | "flashcard";
export interface QuizQuestion {
  id: string; kind: QuizKind; prompt: string; helper: LocalizedText; options: string[]; correctIndex: number;
  answer: string; explanation: LocalizedText; difficulty: QuizDifficulty; front: string; back: string;
}
export type RandomFn = () => number;
function pick<T>(items: T[], random: RandomFn): T { return items[Math.floor(random() * items.length) % items.length]; }
export function shuffle<T>(items: T[], random: RandomFn): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
}
export function difficultyFromStreak(streak: number, recentWrong: number): QuizDifficulty {
  if (recentWrong >= 2) return "easy";
  if (streak >= 6) return "hard";
  if (streak >= 3) return "medium";
  return "easy";
}
export interface QuizStats { streak: number; bestStreak: number; correct: number; answered: number; recentWrong: number; difficulty: QuizDifficulty; }
export function createQuizStats(): QuizStats { return { streak: 0, bestStreak: 0, correct: 0, answered: 0, recentWrong: 0, difficulty: "easy" }; }
export function recordAnswer(stats: QuizStats, correct: boolean): QuizStats {
  if (correct) {
    const streak = stats.streak + 1;
    const next: QuizStats = { streak, bestStreak: Math.max(stats.bestStreak, streak), correct: stats.correct + 1, answered: stats.answered + 1, recentWrong: 0, difficulty: stats.difficulty };
    next.difficulty = difficultyFromStreak(next.streak, next.recentWrong); return next;
  }
  const recentWrong = stats.recentWrong + 1;
  const next: QuizStats = { streak: 0, bestStreak: stats.bestStreak, correct: stats.correct, answered: stats.answered + 1, recentWrong, difficulty: stats.difficulty };
  next.difficulty = difficultyFromStreak(next.streak, next.recentWrong); return next;
}
function uniqueOptions(correct: string, distractors: string[], random: RandomFn): { options: string[]; correctIndex: number } {
  const options = [correct];
  for (const distractor of shuffle(distractors, random)) { if (options.length >= 4) break; if (!options.includes(distractor)) options.push(distractor); }
  const shuffled = shuffle(options, random);
  return { options: shuffled, correctIndex: shuffled.indexOf(correct) };
}
export function makeMoleculeQuestion(lang: "en" | "fa", difficulty: QuizDifficulty, random: RandomFn = Math.random): QuizQuestion {
  const source = difficulty === "easy" ? compounds.slice(0, 120) : compounds;
  const target = pick(source, random);
  const distractors = compounds.filter((item) => item.name[lang] !== target.name[lang]).map((item) => item.name[lang]);
  const { options, correctIndex } = uniqueOptions(target.name[lang], distractors, random);
  return {
    id: `mol-${target.id}-${Math.floor(random() * 1e6)}`, kind: "molecule", prompt: target.formula,
    helper: { en: "Which compound matches this formula?", fa: "کدام ترکیب با این فرمول مطابقت دارد؟" },
    options, correctIndex, answer: target.name[lang],
    explanation: { en: `${target.formula} is ${target.name.en}. ${target.funFact.en}`, fa: `${target.formula} همان ${target.name.fa} است. ${target.funFact.fa}` },
    difficulty, front: target.formula, back: target.name[lang]
  };
}
export function makeElementQuestion(lang: "en" | "fa", difficulty: QuizDifficulty, random: RandomFn = Math.random): QuizQuestion {
  const pool = difficulty === "easy" ? elements.slice(0, 20) : difficulty === "medium" ? elements.slice(0, 60) : elements;
  const target = pick(pool, random);
  const askByNumber = difficulty === "hard" && random() > 0.5;
  if (askByNumber) {
    const { options, correctIndex } = uniqueOptions(target.symbol, elements.map((el) => el.symbol), random);
    return { id: `el-z-${target.z}-${Math.floor(random() * 1e6)}`, kind: "element", prompt: `Z = ${target.z}`,
      helper: { en: "Which element has this atomic number?", fa: "کدام عنصر این عدد اتمی را دارد؟" },
      options, correctIndex, answer: target.symbol,
      explanation: { en: `Atomic number ${target.z} is ${target.name.en} (${target.symbol}).`, fa: `عدد اتمی ${target.z} مربوط به ${target.name.fa} (${target.symbol}) است.` },
      difficulty, front: `Z = ${target.z}`, back: `${target.name[lang]} (${target.symbol})` };
  }
  const { options, correctIndex } = uniqueOptions(target.name[lang], elements.map((el) => el.name[lang]), random);
  return { id: `el-sym-${target.z}-${Math.floor(random() * 1e6)}`, kind: "element", prompt: target.symbol,
    helper: { en: "Which element is this symbol?", fa: "این نماد متعلق به کدام عنصر است؟" },
    options, correctIndex, answer: target.name[lang],
    explanation: { en: `${target.symbol} is ${target.name.en}, element ${target.z}.`, fa: `${target.symbol} همان ${target.name.fa}، عنصر ${target.z} است.` },
    difficulty, front: target.symbol, back: target.name[lang] };
}
export function makeBalanceQuestion(difficulty: QuizDifficulty, random: RandomFn = Math.random): QuizQuestion {
  const target = pick(reactions, random);
  const unbalanced = `${target.reactants.join(" + ")} → ${target.products.join(" + ")}`;
  const distractors = reactions.filter((item) => item.equation !== target.equation).map((item) => item.equation);
  const { options, correctIndex } = uniqueOptions(target.equation, distractors, random);
  return { id: `bal-${target.id}-${Math.floor(random() * 1e6)}`, kind: "balance", prompt: unbalanced,
    helper: { en: "Which balanced equation is correct?", fa: "کدام معادله موازنه‌شده درست است؟" },
    options, correctIndex, answer: target.equation,
    explanation: { en: `${target.equation}. ${target.explanation.en}`, fa: `${target.equation}. ${target.explanation.fa}` },
    difficulty, front: unbalanced, back: target.equation };
}
export function makeFlashcard(lang: "en" | "fa", random: RandomFn = Math.random): QuizQuestion {
  if (random() > 0.5) {
    const element = pick(elements, random);
    return { id: `flash-el-${element.z}-${Math.floor(random() * 1e6)}`, kind: "flashcard", prompt: element.symbol,
      helper: { en: "Do you know this element?", fa: "این عنصر را می‌شناسی؟" }, options: [], correctIndex: -1,
      answer: element.name[lang], explanation: { en: element.funFact.en, fa: element.funFact.fa }, difficulty: "easy",
      front: `${element.symbol} (Z=${element.z})`, back: `${element.name[lang]} — ${element.funFact[lang]}` };
  }
  const compound = pick(compounds, random);
  return { id: `flash-cmp-${compound.id}-${Math.floor(random() * 1e6)}`, kind: "flashcard", prompt: compound.formula,
    helper: { en: "Do you know this compound?", fa: "این ترکیب را می‌شناسی؟" }, options: [], correctIndex: -1,
    answer: compound.name[lang], explanation: { en: compound.funFact.en, fa: compound.funFact.fa }, difficulty: "easy",
    front: compound.formula, back: `${compound.name[lang]} — ${compound.funFact[lang]}` };
}
export function nextQuizQuestion(lang: "en" | "fa", difficulty: QuizDifficulty, kind?: QuizKind, random: RandomFn = Math.random): QuizQuestion {
  const chosen = kind ?? pick<QuizKind>(["molecule", "element", "balance", "molecule", "element"], random);
  if (chosen === "molecule") return makeMoleculeQuestion(lang, difficulty, random);
  if (chosen === "element") return makeElementQuestion(lang, difficulty, random);
  if (chosen === "balance") return makeBalanceQuestion(difficulty, random);
  return makeFlashcard(lang, random);
}
