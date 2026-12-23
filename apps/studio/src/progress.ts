export interface QuestProgress { completed: Record<string, { stars: number; completedAt: number }>; }
const PROGRESS_KEY = "atomia.progress.v1";
export function loadProgress(): QuestProgress {
  if (typeof localStorage === "undefined") return { completed: {} };
  try {
    const raw = localStorage.getItem(PROGRESS_KEY); if (!raw) return { completed: {} };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || typeof parsed.completed !== "object") return { completed: {} };
    return { completed: parsed.completed };
  } catch { return { completed: {} }; }
}
export function persistProgress(progress: QuestProgress): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)); } catch { /* ignore */ }
}
export function completeQuest(progress: QuestProgress, id: string, stars: number): QuestProgress {
  const next: QuestProgress = { completed: { ...progress.completed, [id]: { stars, completedAt: Date.now() } } };
  persistProgress(next); return next;
}
export function totalStars(progress: QuestProgress): number { return Object.values(progress.completed).reduce((sum, item) => sum + item.stars, 0); }
export function isQuestUnlocked(progress: QuestProgress, unlockAfter: string | null): boolean { return !unlockAfter || Boolean(progress.completed[unlockAfter]); }
export function resetProgress(): QuestProgress {
  if (typeof localStorage !== "undefined") { try { localStorage.removeItem(PROGRESS_KEY); } catch { /* ignore */ } }
  return { completed: {} };
}
