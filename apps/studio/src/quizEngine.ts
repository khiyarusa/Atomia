import { compounds, elements, reactions, type LocalizedText } from "@atomia/data";
export type QuizDifficulty = "easy" | "medium" | "hard";
export type QuizKind = "molecule" | "element" | "balance" | "flashcard" | "reaction" | "state";
export interface QuizQuestion {
  id: string; kind: QuizKind; prompt: string; helper: LocalizedText; options: string[]; correctIndex: number;
  answer: string; explanation: LocalizedText; difficulty: QuizDifficulty; front: string; back: string;
  flashRef?: { kind: "element" | "compound"; id: string };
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
      front: `${element.symbol} (Z=${element.z})`, back: `${element.name[lang]} — ${element.funFact[lang]}`,
      flashRef: { kind: "element", id: element.symbol } };
  }
  const compound = pick(compounds, random);
  return { id: `flash-cmp-${compound.id}-${Math.floor(random() * 1e6)}`, kind: "flashcard", prompt: compound.formula,
    helper: { en: "Do you know this compound?", fa: "این ترکیب را می‌شناسی؟" }, options: [], correctIndex: -1,
    answer: compound.name[lang], explanation: { en: compound.funFact.en, fa: compound.funFact.fa }, difficulty: "easy",
    front: compound.formula, back: `${compound.name[lang]} — ${compound.funFact[lang]}`,
    flashRef: { kind: "compound", id: compound.id } };
}
export function makeReactionQuestion(lang: "en" | "fa", difficulty: QuizDifficulty, random: RandomFn = Math.random): QuizQuestion {
  const pool = reactions.filter((reaction) => reaction.reactants.length >= 2 && reaction.products.length > 0);
  const target = pick(pool, random);
  const correct = target.products[0];
  const distractors = pool.flatMap((reaction) => reaction.products);
  const { options, correctIndex } = uniqueOptions(correct, distractors, random);
  const prompt = `${target.reactants.join(" + ")} → ?`;
  return {
    id: `rxn-${target.id}-${Math.floor(random() * 1e6)}`, kind: "reaction", prompt,
    helper: { en: "Which product forms in this curated reaction?", fa: "در این واکنش گردآوری‌شده کدام فرآورده تشکیل می‌شود؟" },
    options, correctIndex, answer: correct,
    explanation: { en: `${target.equation}. ${target.explanation.en}`, fa: `${target.equation}. ${target.explanation.fa}` },
    difficulty, front: prompt, back: target.equation
  };
}
export function makeStateQuestion(lang: "en" | "fa", difficulty: QuizDifficulty, random: RandomFn = Math.random): QuizQuestion {
  const known = elements.filter((el) => el.standardState !== "unknown");
  const pool = difficulty === "easy" ? known.slice(0, 36) : difficulty === "medium" ? known.slice(0, 80) : known;
  const target = pick(pool, random);
  const labels: Record<string, { en: string; fa: string }> = {
    solid: { en: "Solid", fa: "جامد" }, liquid: { en: "Liquid", fa: "مایع" },
    gas: { en: "Gas", fa: "گاز" }, plasma: { en: "Plasma", fa: "پلاسما" }
  };
  const correct = labels[target.standardState]?.[lang] ?? labels.solid[lang];
  const optionPool = Object.values(labels).map((label) => label[lang]);
  const { options, correctIndex } = uniqueOptions(correct, optionPool.filter((label) => label !== correct), random);
  const points = target.melting !== null || target.boiling !== null
    ? (lang === "fa" ? ` (نقطه ذوب ${target.melting ?? "—"} کلوین، نقطه جوش ${target.boiling ?? "—"} کلوین)` : ` (melting ${target.melting ?? "—"} K, boiling ${target.boiling ?? "—"} K)`)
    : "";
  return {
    id: `state-${target.z}-${Math.floor(random() * 1e6)}`, kind: "state", prompt: `${target.symbol} · 298 K`,
    helper: { en: "What state is this element at room temperature (about 298 K)?", fa: "این عنصر در دمای اتاق (حدود ۲۹۸ کلوین) چه حالتی دارد؟" },
    options, correctIndex, answer: correct,
    explanation: { en: `${target.name.en} is ${target.standardState} at room temperature${points}.`, fa: `${target.name.fa} در دمای اتاق ${labels[target.standardState]?.fa ?? "نامعلوم"} است${points}.` },
    difficulty, front: target.symbol, back: correct
  };
}
export function nextQuizQuestion(lang: "en" | "fa", difficulty: QuizDifficulty, kind?: QuizKind, random: RandomFn = Math.random): QuizQuestion {
  const chosen = kind ?? pick<QuizKind>(["molecule", "element", "balance", "reaction", "state", "molecule", "element"], random);
  if (chosen === "molecule") return makeMoleculeQuestion(lang, difficulty, random);
  if (chosen === "element") return makeElementQuestion(lang, difficulty, random);
  if (chosen === "balance") return makeBalanceQuestion(difficulty, random);
  if (chosen === "reaction") return makeReactionQuestion(lang, difficulty, random);
  if (chosen === "state") return makeStateQuestion(lang, difficulty, random);
  return makeFlashcard(lang, random);
}


// --- Stage 35 — spaced repetition basics, per-topic mastery and local persistence ---
export interface SrsItem {
  key: string; kind: "element" | "compound"; ref: string; box: number; dueAt: number; lastReviewedAt: number;
}
export type SrsQueue = SrsItem[];
export type QuizTopic = "molecules" | "elements" | "equations" | "memory";
export interface TopicStat { answered: number; correct: number; }
export type TopicStats = Record<QuizTopic, TopicStat>;
const SRS_KEY = "atomia.quiz.srs.v1";
const TOPIC_KEY = "atomia.quiz.topics.v1";
const SRS_INTERVALS_MINUTES = [0, 10, 24 * 60, 3 * 24 * 60, 7 * 24 * 60, 21 * 24 * 60];
export const QUIZ_TOPICS: QuizTopic[] = ["molecules", "elements", "equations", "memory"];

export function flashRefKey(question: QuizQuestion): string | null {
  return question.flashRef ? `${question.flashRef.kind}:${question.flashRef.id}` : null;
}
export function scheduleFlashcard(queue: SrsQueue, question: QuizQuestion, knew: boolean, now = Date.now()): SrsQueue {
  const ref = question.flashRef;
  if (!ref) return queue;
  const key = `${ref.kind}:${ref.id}`;
  const existing = queue.find((item) => item.key === key);
  const box = knew ? Math.min(5, (existing?.box ?? 0) + 1) : 0;
  const intervalMinutes = SRS_INTERVALS_MINUTES[box] ?? 0;
  const nextItem: SrsItem = { key, kind: ref.kind, ref: ref.id, box, dueAt: now + intervalMinutes * 60000, lastReviewedAt: now };
  return [...queue.filter((item) => item.key !== key), nextItem];
}
export function dueSrsItems(queue: SrsQueue, now = Date.now()): SrsItem[] {
  return queue.filter((item) => item.dueAt <= now).sort((a, b) => a.dueAt - b.dueAt);
}
export function srsDueCount(queue: SrsQueue, now = Date.now()): number { return dueSrsItems(queue, now).length; }
export function makeReviewQuestion(lang: "en" | "fa", item: SrsItem, difficulty: QuizDifficulty = "easy", random: RandomFn = Math.random): QuizQuestion | null {
  if (item.kind === "element") {
    const element = elements.find((candidate) => candidate.symbol === item.ref);
    if (!element) return null;
    return {
      id: `review-el-${element.z}-${Math.floor(random() * 1e6)}`, kind: "flashcard", prompt: element.symbol,
      helper: { en: "Do you remember this element?", fa: "این عنصر را یادت هست؟" }, options: [], correctIndex: -1,
      answer: element.name[lang], explanation: { en: element.funFact.en, fa: element.funFact.fa }, difficulty,
      front: `${element.symbol} (Z=${element.z})`, back: `${element.name[lang]} — ${element.funFact[lang]}`,
      flashRef: { kind: "element", id: element.symbol }
    };
  }
  const compound = compounds.find((candidate) => candidate.id === item.ref);
  if (!compound) return null;
  return {
    id: `review-cmp-${compound.id}-${Math.floor(random() * 1e6)}`, kind: "flashcard", prompt: compound.formula,
    helper: { en: "Do you remember this compound?", fa: "این ترکیب را یادت هست؟" }, options: [], correctIndex: -1,
    answer: compound.name[lang], explanation: { en: compound.funFact.en, fa: compound.funFact.fa }, difficulty,
    front: compound.formula, back: `${compound.name[lang]} — ${compound.funFact[lang]}`,
    flashRef: { kind: "compound", id: compound.id }
  };
}
export function nextDueFlashcard(lang: "en" | "fa", queue: SrsQueue, now = Date.now(), random: RandomFn = Math.random): QuizQuestion | null {
  for (const item of dueSrsItems(queue, now)) {
    const question = makeReviewQuestion(lang, item, "easy", random);
    if (question) return question;
  }
  return null;
}
export function topicOfQuestion(kind: QuizKind): QuizTopic {
  if (kind === "molecule") return "molecules";
  if (kind === "element" || kind === "state") return "elements";
  if (kind === "balance" || kind === "reaction") return "equations";
  return "memory";
}
export function createTopicStats(): TopicStats {
  return { molecules: { answered: 0, correct: 0 }, elements: { answered: 0, correct: 0 }, equations: { answered: 0, correct: 0 }, memory: { answered: 0, correct: 0 } };
}
export function recordTopicAnswer(stats: TopicStats, topic: QuizTopic, correct: boolean): TopicStats {
  const current = stats[topic] ?? { answered: 0, correct: 0 };
  return { ...stats, [topic]: { answered: current.answered + 1, correct: current.correct + (correct ? 1 : 0) } };
}
export function topicMastery(stats: TopicStats): Array<{ topic: QuizTopic; answered: number; correct: number; percent: number }> {
  return QUIZ_TOPICS.map((topic) => {
    const entry = stats[topic] ?? { answered: 0, correct: 0 };
    return { topic, answered: entry.answered, correct: entry.correct, percent: entry.answered > 0 ? Math.round((entry.correct / entry.answered) * 100) : 0 };
  });
}
function safeRead(key: string): string | null {
  if (typeof localStorage === "undefined") return null;
  try { return localStorage.getItem(key); } catch { return null; }
}
function safeWrite(key: string, value: string): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.setItem(key, value); } catch { /* ignore */ }
}
export function loadSrsQueue(): SrsQueue {
  const raw = safeRead(SRS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is SrsItem => Boolean(item) && typeof item.key === "string" &&
      (item.kind === "element" || item.kind === "compound") && typeof item.ref === "string" &&
      Number.isFinite(item.box) && Number.isFinite(item.dueAt));
  } catch { return []; }
}
export function saveSrsQueue(queue: SrsQueue): void { safeWrite(SRS_KEY, JSON.stringify(queue.slice(-200))); }
export function loadTopicStats(): TopicStats {
  const base = createTopicStats();
  const raw = safeRead(TOPIC_KEY);
  if (!raw) return base;
  try {
    const parsed = JSON.parse(raw) as Partial<TopicStats>;
    for (const topic of QUIZ_TOPICS) {
      const entry = parsed?.[topic];
      if (entry && Number.isFinite(entry.answered) && Number.isFinite(entry.correct)) {
        base[topic] = { answered: Math.max(0, entry.answered), correct: Math.max(0, Math.min(entry.answered, entry.correct)) };
      }
    }
    return base;
  } catch { return base; }
}
export function saveTopicStats(stats: TopicStats): void { safeWrite(TOPIC_KEY, JSON.stringify(stats)); }
export function clearReviewState(): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.removeItem(SRS_KEY); localStorage.removeItem(TOPIC_KEY); localStorage.removeItem(MISTAKE_KEY); } catch { /* ignore */ }
}

// --- Stage 45 — mistake review queue ---
export interface MistakeEntry { question: QuizQuestion; missedAt: number; wrongCount: number; }
const MISTAKE_KEY = "atomia.quiz.mistakes.v1";
function isQuestionLike(raw: unknown): raw is QuizQuestion {
  if (!raw || typeof raw !== "object") return false;
  const q = raw as Partial<QuizQuestion>;
  return typeof q.id === "string" && typeof q.kind === "string" && typeof q.prompt === "string" &&
    Array.isArray(q.options) && typeof q.correctIndex === "number" && q.correctIndex >= 0 && q.correctIndex < q.options.length &&
    q.options.every((option) => typeof option === "string") && Boolean(q.explanation && typeof q.explanation.en === "string" && typeof q.explanation.fa === "string") &&
    typeof q.answer === "string";
}
export function loadMistakes(): MistakeEntry[] {
  const raw = safeRead(MISTAKE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const result: MistakeEntry[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const entry = item as Partial<MistakeEntry>;
      if (!isQuestionLike(entry.question)) continue;
      result.push({
        question: entry.question,
        missedAt: typeof entry.missedAt === "number" && Number.isFinite(entry.missedAt) ? entry.missedAt : 0,
        wrongCount: typeof entry.wrongCount === "number" && Number.isFinite(entry.wrongCount) ? Math.max(1, Math.round(entry.wrongCount)) : 1
      });
    }
    return result.slice(-25);
  } catch { return []; }
}
export function saveMistakes(entries: MistakeEntry[]): void { safeWrite(MISTAKE_KEY, JSON.stringify(entries.slice(-25))); }
export function recordMistake(question: QuizQuestion, now = Date.now()): MistakeEntry[] {
  if (question.options.length === 0) return loadMistakes();
  const current = loadMistakes();
  const existing = current.find((entry) => entry.question.id === question.id);
  const next: MistakeEntry[] = existing
    ? current.map((entry) => entry.question.id === question.id ? { ...entry, question, missedAt: now, wrongCount: entry.wrongCount + 1 } : entry)
    : [...current, { question, missedAt: now, wrongCount: 1 }].slice(-25);
  saveMistakes(next);
  return next;
}
export function removeMistake(id: string): MistakeEntry[] {
  const next = loadMistakes().filter((entry) => entry.question.id !== id);
  saveMistakes(next);
  return next;
}
export function clearMistakes(): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.removeItem(MISTAKE_KEY); } catch { /* ignore */ }
}
