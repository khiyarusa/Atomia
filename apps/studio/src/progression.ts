// Stage 45 — curiosity progression, achievements, daily streak/suggestion and cosmetic lab skins.
import { builderDiscovered, loadQuizTotals, periodicVisited, reactionsDiscovered, sandboxSolved, statesTried } from "./modeProgress";
import { loadProgress, totalStars } from "./progress";

export interface LocalText { en: string; fa: string; }
export interface LabStats {
  builder: number; reactions: number; periodic: number; states: number; sandbox: number;
  stars: number; quizAnswered: number; quizCorrect: number;
}
export interface LevelInfo { level: number; xp: number; currentFloor: number; nextAt: number; progressPercent: number; }
export interface Achievement { id: string; icon: string; title: LocalText; hint: LocalText; unlocked: boolean; }
export interface Skin { id: string; title: LocalText; note: LocalText; requiredLevel: number; unlocked: boolean; }

const STATS_PREFIX = "atomia.v2.progress.";
function readJson(key: string): unknown {
  if (typeof localStorage === "undefined") return null;
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
function writeJson(key: string, value: unknown): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
}

export function loadLabStats(): LabStats {
  const totals = loadQuizTotals();
  const progress = loadProgress();
  return {
    builder: builderDiscovered().length,
    reactions: reactionsDiscovered().length,
    periodic: periodicVisited().length,
    states: statesTried().length,
    sandbox: sandboxSolved().length,
    stars: totalStars(progress),
    quizAnswered: totals.answered,
    quizCorrect: totals.correct
  };
}

export function computeXp(stats: LabStats): number {
  return Math.max(0,
    stats.builder * 12 + stats.reactions * 14 + stats.periodic * 2 + stats.states * 10 +
    stats.sandbox * 15 + stats.stars * 25 + stats.quizCorrect * 5 + Math.floor(stats.quizAnswered / 2)
  );
}
export function levelFromXp(xp: number): LevelInfo {
  const safe = Math.max(0, Math.floor(Number.isFinite(xp) ? xp : 0));
  const level = Math.floor(Math.sqrt(safe / 40)) + 1;
  const currentFloor = 40 * (level - 1) * (level - 1);
  const nextAt = 40 * level * level;
  const span = Math.max(1, nextAt - currentFloor);
  const progressPercent = Math.max(0, Math.min(100, Math.round(((safe - currentFloor) / span) * 100)));
  return { level, xp: safe, currentFloor, nextAt, progressPercent };
}

const ACHIEVEMENT_DEFS: Array<{ id: string; icon: string; title: LocalText; hint: LocalText; test: (s: LabStats) => boolean }> = [
  { id: "first-build", icon: "✦", title: { en: "First builder", fa: "اولین سازنده" }, hint: { en: "Discover your first molecule in the Builder.", fa: "اولین مولکولت را در مولکول‌ساز کشف کن." }, test: (s) => s.builder >= 1 },
  { id: "reaction-hunter", icon: "⚗", title: { en: "Reaction hunter", fa: "شکارچی واکنش" }, hint: { en: "Discover 3 different reactions.", fa: "۳ واکنش متفاوت را کشف کن." }, test: (s) => s.reactions >= 3 },
  { id: "atlas-walker", icon: "◎", title: { en: "Atlas walker", fa: "رهروی اطلس" }, hint: { en: "Explore 10 elements in the periodic table.", fa: "۱۰ عنصر جدول تناوبی را کاوش کن." }, test: (s) => s.periodic >= 10 },
  { id: "phase-pilot", icon: "❄", title: { en: "Phase pilot", fa: "خلبان حالت‌ها" }, hint: { en: "Try 2 guided experiments in the States Lab.", fa: "۲ آزمایش راهنمای حالت‌ها را امتحان کن." }, test: (s) => s.states >= 2 },
  { id: "particle-friend", icon: "●", title: { en: "Particle friend", fa: "دوست ذرات" }, hint: { en: "Solve a sandbox mini challenge.", fa: "یک چالش کوچک جعبه ذرات را حل کن." }, test: (s) => s.sandbox >= 1 },
  { id: "star-collector", icon: "★", title: { en: "Star collector", fa: "جمع‌کننده ستاره" }, hint: { en: "Earn 5 mission stars.", fa: "۵ ستاره مأموریت بگیر." }, test: (s) => s.stars >= 5 },
  { id: "quiz-rookie", icon: "?▶", title: { en: "Practice habit", fa: "عادت تمرین" }, hint: { en: "Answer 10 practice questions.", fa: "به ۱۰ سؤال تمرین پاسخ بده." }, test: (s) => s.quizAnswered >= 10 },
  { id: "accurate-mind", icon: "✓", title: { en: "Clear thinker", fa: "ذهن روشن" }, hint: { en: "Get 10 practice answers right.", fa: "۱۰ پاسخ تمرینی درست بده." }, test: (s) => s.quizCorrect >= 10 },
  { id: "lab-veteran", icon: "🏅", title: { en: "Lab veteran", fa: "کهنه‌کار آزمایشگاه" }, hint: { en: "Reach level 3 by exploring the lab.", fa: "با کاوش در آزمایشگاه به سطح ۳ برس." }, test: (s) => levelFromXp(computeXp(s)).level >= 3 }
];
export function evaluateAchievements(stats: LabStats): Achievement[] {
  return ACHIEVEMENT_DEFS.map((def) => ({ id: def.id, icon: def.icon, title: def.title, hint: def.hint, unlocked: def.test(stats) }));
}

export const LAB_SKINS: Array<{ id: string; title: LocalText; note: LocalText; requiredLevel: number }> = [
  { id: "night", title: { en: "Night lab", fa: "آزمایشگاه شب" }, note: { en: "Deep blue evening bench — always available.", fa: "میز آبی تیره شبانه — همیشه در دسترس." }, requiredLevel: 1 },
  { id: "sunrise", title: { en: "Sunrise glass", fa: "شیشه طلوع" }, note: { en: "Warm amber morning light on the bench.", fa: "نور کهربایی گرم صبح روی میز." }, requiredLevel: 2 },
  { id: "ocean", title: { en: "Ocean bench", fa: "میز اقیانوسی" }, note: { en: "Cool teal reflections like a seaside lab.", fa: "بازتاب‌های فیروزه‌ای خنک مثل آزمایشگاه کنار دریا." }, requiredLevel: 3 },
  { id: "aurora", title: { en: "Aurora night", fa: "شب شفق" }, note: { en: "Soft green-violet northern lights glow.", fa: "درخشش ملایم سبز-بنفش شفق شمالی." }, requiredLevel: 5 }
];
export function evaluateSkins(level: number): Skin[] {
  return LAB_SKINS.map((skin) => ({ ...skin, unlocked: level >= skin.requiredLevel }));
}

const SKIN_KEY = "atomia.labSkin.v1";
export function loadLabSkin(): string {
  if (typeof localStorage === "undefined") return "night";
  try { const value = localStorage.getItem(SKIN_KEY); return value && LAB_SKINS.some((skin) => skin.id === value) ? value : "night"; } catch { return "night"; }
}
export function saveLabSkin(id: string, level: number): string {
  const skin = evaluateSkins(level).find((item) => item.id === id);
  const chosen = skin && skin.unlocked ? id : "night";
  if (typeof localStorage !== "undefined") { try { localStorage.setItem(SKIN_KEY, chosen); } catch { /* ignore */ } }
  return chosen;
}

export interface DailyStreak { streak: number; best: number; lastDay: string; }
const STREAK_KEY = "atomia.dailyStreak.v1";
export function loadDailyStreak(): DailyStreak {
  const parsed = readJson(STREAK_KEY) as Partial<DailyStreak> | null;
  const streak = typeof parsed?.streak === "number" && Number.isFinite(parsed.streak) ? Math.max(0, Math.floor(parsed.streak)) : 0;
  const best = typeof parsed?.best === "number" && Number.isFinite(parsed.best) ? Math.max(streak, Math.floor(parsed.best)) : streak;
  return { streak, best, lastDay: typeof parsed?.lastDay === "string" ? parsed.lastDay : "" };
}
export function localDayKey(date = new Date()): string {
  const y = date.getFullYear(); const m = String(date.getMonth() + 1).padStart(2, "0"); const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function previousDayKey(dayKey: string): string {
  const parts = dayKey.split("-").map((part) => Number.parseInt(part, 10));
  if (parts.length !== 3 || parts.some((value) => Number.isNaN(value))) return "";
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  date.setUTCDate(date.getUTCDate() - 1);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}
export function bumpDailyStreak(today = localDayKey()): DailyStreak {
  const current = loadDailyStreak();
  if (current.lastDay === today) return current;
  const streak = current.lastDay === previousDayKey(today) ? current.streak + 1 : 1;
  const next: DailyStreak = { streak, best: Math.max(current.best, streak), lastDay: today };
  writeJson(STREAK_KEY, next);
  return next;
}

export interface DailySuggestion { id: string; room: string; title: LocalText; body: LocalText; }
export const DAILY_SUGGESTIONS: DailySuggestion[] = [
  { id: "water", room: "builder", title: { en: "Build water from memory", fa: "آب را از حافظه بساز" }, body: { en: "Add one oxygen and two hydrogens and snap both bonds.", fa: "یک اکسیژن و دو هیدروژن اضافه کن و هر دو پیوند را بساز." } },
  { id: "fizz", room: "reactions", title: { en: "Make a kitchen fizz", fa: "یک حباب آشپزخانه بساز" }, body: { en: "Mix vinegar’s acid with baking soda in the Reactions Lab.", fa: "در آزمایشگاه واکنش، اسید سرکه را با جوش شیرین مخلوط کن." } },
  { id: "element", room: "periodic", title: { en: "Meet a glowing element", fa: "با یک عنصر درخشان آشنا شو" }, body: { en: "Find neon, read its fun fact and check its group.", fa: "نئون را پیدا کن، نکته جالبش را بخوان و گروهش را ببین." } },
  { id: "phase", room: "states", title: { en: "Boil water in the chamber", fa: "آب را در اتاقک بجوشان" }, body: { en: "Try the Water: ice → water → steam preset and read why.", fa: "پیش‌فرض آب: یخ ← آب ← بخار را امتحان کن و دلیلش را بخوان." } },
  { id: "sandbox", room: "sandbox", title: { en: "Grow an H2 pair in the box", fa: "یک جفت H2 در جعبه بساز" }, body: { en: "Cool the box below 30% and add a few hydrogen atoms.", fa: "جعبه را زیر ۳۰٪ سرد کن و چند اتم هیدروژن اضافه کن." } },
  { id: "mission", room: "quests", title: { en: "Continue your story arc", fa: "داستان مأموریتت را ادامه بده" }, body: { en: "Open the next mission in your current chain and finish its learning check.", fa: "مأموریت بعدی زنجیره‌ات را باز کن و بررسی یادگیری‌اش را تمام کن." } },
  { id: "quiz", room: "quiz", title: { en: "Review three flashcards", fa: "سه کارت آموزشی را مرور کن" }, body: { en: "Spaced repetition works best in short daily visits.", fa: "مرور فاصله‌دار با سرزدن‌های کوتاه روزانه بهترین نتیجه را می‌دهد." } },
  { id: "gallery", room: "gallery", title: { en: "Compare two molecules", fa: "دو مولکول را مقایسه کن" }, body: { en: "Open the Showcase and compare two compounds side by side.", fa: "نمایشگاه را باز کن و دو ترکیب را کنار هم مقایسه کن." } }
];
export function dailySuggestionFor(dayKey: string): DailySuggestion {
  let hash = 0;
  for (let i = 0; i < dayKey.length; i++) hash = (hash * 31 + dayKey.charCodeAt(i)) % 100000;
  return DAILY_SUGGESTIONS[hash % DAILY_SUGGESTIONS.length];
}
// --- Stage 66 — daily molecule (deterministic date seed, offline) and cross-mode quests ---
export interface DailyMoleculeLike { id: string; formula: string; name: LocalText; graph?: { atoms: unknown[]; bonds: unknown[] } }
export function dailyMoleculeFor<T extends DailyMoleculeLike>(dayKey: string, pool: T[]): T | null {
  if (pool.length === 0) return null;
  let hash = 7;
  for (let i = 0; i < dayKey.length; i++) hash = (hash * 33 + dayKey.charCodeAt(i)) % 100003;
  return pool[hash % pool.length];
}

export interface CrossModeQuest { id: string; title: LocalText; hint: LocalText; steps: Array<{ label: LocalText; done: boolean }>; percent: number; complete: boolean; }
export function evaluateCrossModeQuests(stats: LabStats): CrossModeQuest[] {
  const defs: Array<{ id: string; title: LocalText; hint: LocalText; checks: Array<[LocalText, boolean]> }> = [
    {
      id: "water-loop", title: { en: "Water explorer loop", fa: "حلقه کاوش آب" },
      hint: { en: "Meet an element, build water, run a reaction and answer one quiz question.", fa: "یک عنصر را ببین، آب بساز، یک واکنش اجرا کن و به یک سؤال آزمون جواب بده." },
      checks: [
        [{ en: "Explore 1 element", fa: "۱ عنصر را کاوش کن" }, stats.periodic >= 1],
        [{ en: "Discover 1 compound", fa: "۱ ترکیب را کشف کن" }, stats.builder >= 1],
        [{ en: "Run 1 reaction", fa: "۱ واکنش اجرا کن" }, stats.reactions >= 1],
        [{ en: "Answer 1 quiz question", fa: "به ۱ سؤال آزمون جواب بده" }, stats.quizAnswered >= 1]
      ]
    },
    {
      id: "phase-sandbox", title: { en: "Phase & particle sampler", fa: "نمونه‌گیر حالت و ذرات" },
      hint: { en: "Try a guided phase experiment, solve a sandbox goal and keep a quiz streak going.", fa: "یک آزمایش حالت را امتحان کن، یک چالش جعبه را حل کن و یک پاسخ درست آزمون بگیر." },
      checks: [
        [{ en: "Try 1 phase preset", fa: "۱ پیش‌تنظیم حالت را امتحان کن" }, stats.states >= 1],
        [{ en: "Solve 1 sandbox goal", fa: "۱ چالش جعبه را حل کن" }, stats.sandbox >= 1],
        [{ en: "Earn 1 mission star", fa: "۱ ستاره مأموریت بگیر" }, stats.stars >= 1],
        [{ en: "Get 1 quiz answer right", fa: "۱ پاسخ درست آزمون بده" }, stats.quizCorrect >= 1]
      ]
    },
    {
      id: "deep-diver", title: { en: "Deep lab diver", fa: "غواص عمیق آزمایشگاه" },
      hint: { en: "Discover 3 compounds, run 3 reactions, explore 10 elements and answer 5 questions.", fa: "۳ ترکیب کشف کن، ۳ واکنش اجرا کن، ۱۰ عنصر را ببین و به ۵ سؤال جواب بده." },
      checks: [
        [{ en: "Discover 3 compounds", fa: "۳ ترکیب کشف کن" }, stats.builder >= 3],
        [{ en: "Run 3 reactions", fa: "۳ واکنش اجرا کن" }, stats.reactions >= 3],
        [{ en: "Explore 10 elements", fa: "۱۰ عنصر را کاوش کن" }, stats.periodic >= 10],
        [{ en: "Answer 5 quiz questions", fa: "به ۵ سؤال آزمون جواب بده" }, stats.quizAnswered >= 5]
      ]
    }
  ];
  return defs.map((def) => {
    const steps = def.checks.map(([label, done]) => ({ label, done }));
    const doneCount = steps.filter((step) => step.done).length;
    const percent = Math.round((doneCount / steps.length) * 100);
    return { id: def.id, title: def.title, hint: def.hint, steps, percent, complete: doneCount === steps.length };
  });
}

export function clearProgressionPrefsForTests(): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.removeItem(SKIN_KEY); localStorage.removeItem(STREAK_KEY); } catch { /* ignore */ }
}
export const STATS_PREFIX_FOR_TESTS = STATS_PREFIX;
