export interface QuizTotals { answered: number; correct: number; best: number; }
const PREFIX = "atomia.v2.progress.";
function safeGet(key: string): string | null {
  if (typeof localStorage === "undefined") return null;
  try { return localStorage.getItem(PREFIX + key); } catch { return null; }
}
function safeSet(key: string, value: string): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.setItem(PREFIX + key, value); } catch { /* ignore */ }
}
function loadList(key: string): string[] {
  const raw = safeGet(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch { return []; }
}
function addToList(key: string, value: string): string[] {
  const current = loadList(key);
  if (current.includes(value)) return current;
  const next = [...current, value];
  safeSet(key, JSON.stringify(next));
  return next;
}
export function builderDiscovered(): string[] { return loadList("builder"); }
export function markBuilderDiscovered(id: string): string[] { return addToList("builder", id); }
export function reactionsDiscovered(): string[] { return loadList("reactions"); }
export function markReactionDiscovered(id: string): string[] { return addToList("reactions", id); }
export function periodicVisited(): number[] {
  const raw = safeGet("periodic");
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((value) => Number(value)).filter((value) => Number.isFinite(value));
  } catch { return []; }
}
export function markPeriodicVisited(z: number): number[] {
  const current = periodicVisited();
  if (current.includes(z)) return current;
  const next = [...current, z];
  safeSet("periodic", JSON.stringify(next));
  return next;
}
export function sandboxSolved(): string[] { return loadList("sandbox"); }
export function markSandboxSolved(goal: string): string[] { return addToList("sandbox", goal); }
export function statesTried(): string[] { return loadList("states"); }
export function markStatesTried(id: string): string[] { return addToList("states", id); }
export function loadQuizTotals(): QuizTotals {
  const raw = safeGet("quiz");
  if (!raw) return { answered: 0, correct: 0, best: 0 };
  try {
    const parsed = JSON.parse(raw);
    const answered = Math.max(0, Math.floor(Number(parsed.answered) || 0));
    const correct = Math.max(0, Math.min(answered, Math.floor(Number(parsed.correct) || 0)));
    const best = Math.max(0, Math.floor(Number(parsed.best) || 0));
    return { answered, correct, best };
  } catch { return { answered: 0, correct: 0, best: 0 }; }
}
export function recordQuizTotal(correct: boolean): QuizTotals {
  const totals = loadQuizTotals();
  const next: QuizTotals = { answered: totals.answered + 1, correct: totals.correct + (correct ? 1 : 0), best: totals.best };
  safeSet("quiz", JSON.stringify(next));
  return next;
}
export function resetAllModeProgress(): void {
  if (typeof localStorage === "undefined") return;
  try {
    for (const key of ["builder", "reactions", "periodic", "sandbox", "states", "quiz"]) localStorage.removeItem(PREFIX + key);
  } catch { /* ignore */ }
}
