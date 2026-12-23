// Stage 41 — first-run path, recent rooms and favorites (safe local storage).
import type { ModeId } from "@atomia/ui";

export type FirstRunStatus = "active" | "skipped" | "done";
export interface FirstRunState { status: FirstRunStatus; updatedAt: number; }
export interface FirstRunProgress { builtWater: boolean; ranReaction: boolean; finishedMission: boolean; }

const FIRST_RUN_KEY = "atomia.firstRun.v1";
const RECENTS_KEY = "atomia.recents.v1";
const FAVORITES_KEY = "atomia.favorites.v1";
const CORE_MODES: ModeId[] = ["builder", "reactions", "periodic", "states", "sandbox", "quests", "quiz", "gallery", "design", "about"];

function read(key: string): string | null {
  if (typeof localStorage === "undefined") return null;
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.setItem(key, value); } catch { /* quota or blocked */ }
}
function readModeList(key: string): ModeId[] {
  const raw = read(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const result: ModeId[] = [];
    for (const item of parsed) {
      if (typeof item === "string" && (CORE_MODES as string[]).includes(item) && !seen.has(item)) {
        seen.add(item); result.push(item as ModeId);
      }
    }
    return result;
  } catch { return []; }
}
function writeModeList(key: string, modes: ModeId[]): void { write(key, JSON.stringify(modes.slice(0, 12))); }

export function loadFirstRun(): FirstRunState {
  const raw = read(FIRST_RUN_KEY);
  if (!raw) return { status: "active", updatedAt: 0 };
  try {
    const parsed = JSON.parse(raw) as { status?: unknown; updatedAt?: unknown };
    const status = parsed.status === "skipped" || parsed.status === "done" || parsed.status === "active" ? parsed.status : "active";
    return { status, updatedAt: typeof parsed.updatedAt === "number" && Number.isFinite(parsed.updatedAt) ? parsed.updatedAt : 0 };
  } catch { return { status: "active", updatedAt: 0 }; }
}
export function saveFirstRun(status: FirstRunStatus): FirstRunState {
  const next: FirstRunState = { status, updatedAt: Date.now() };
  write(FIRST_RUN_KEY, JSON.stringify(next));
  return next;
}

/** Reads widget progress without importing the data catalog (cheap for the home screen). */
export function loadFirstRunProgress(): FirstRunProgress {
  let builtWater = false; let ranReaction = false; let finishedMission = false;
  try {
    const builder = read("atomia.v2.progress.builder");
    if (builder) { const parsed = JSON.parse(builder); builtWater = Array.isArray(parsed) && parsed.includes("water"); }
    const reactions = read("atomia.v2.progress.reactions");
    if (reactions) { const parsed = JSON.parse(reactions); ranReaction = Array.isArray(parsed) && parsed.length > 0; }
    const progress = read("atomia.progress.v1");
    if (progress) { const parsed = JSON.parse(progress); finishedMission = Boolean(parsed && parsed.completed && Object.keys(parsed.completed).length > 0); }
  } catch { /* ignore corrupt saves */ }
  return { builtWater, ranReaction, finishedMission };
}

export function loadRecents(): ModeId[] { return readModeList(RECENTS_KEY); }
export function recordRecent(mode: ModeId): ModeId[] {
  if (!CORE_MODES.includes(mode)) return loadRecents();
  const next = [mode, ...loadRecents().filter((item) => item !== mode)].slice(0, 6);
  writeModeList(RECENTS_KEY, next);
  return next;
}
export function loadFavorites(): ModeId[] { return readModeList(FAVORITES_KEY); }
export function toggleFavorite(mode: ModeId): ModeId[] {
  if (!CORE_MODES.includes(mode)) return loadFavorites();
  const current = loadFavorites();
  const next = current.includes(mode) ? current.filter((item) => item !== mode) : [mode, ...current].slice(0, 8);
  writeModeList(FAVORITES_KEY, next);
  return next;
}
export function clearLabPrefsForTests(): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.removeItem(FIRST_RUN_KEY); localStorage.removeItem(RECENTS_KEY); localStorage.removeItem(FAVORITES_KEY); } catch { /* ignore */ }
}
