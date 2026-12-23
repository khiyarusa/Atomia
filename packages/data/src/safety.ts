import type { LocalizedText } from "./index";
const loc = (en: string, fa: string): LocalizedText => ({ en, fa });

export type HazardLevel = "none" | "low" | "medium" | "high";

export interface HazardStyle { icon: string; label: LocalizedText; guide: LocalizedText; }
export const HAZARD_STYLES: Record<HazardLevel, HazardStyle> = {
  none: { icon: "✓", label: loc("Safe to observe", "تماشای ایمن"), guide: loc("No special hazard listed for this simulation.", "برای این شبیه‌سازی خطر خاصی ثبت نشده.") },
  low: { icon: "🛡", label: loc("Low hazard", "خطر کم"), guide: loc("Normal lab care: wear goggles and wash hands.", "مراقبت معمول آزمایشگاه: عینک بزنید و دست‌ها را بشویید.") },
  medium: { icon: "⚠", label: loc("Caution", "احتیاط"), guide: loc("Use ventilation and eye protection; add reagents slowly.", "از تهویه و محافظ چشم استفاده کنید؛ مواد را آهسته اضافه کنید.") },
  high: { icon: "⬤", label: loc("High hazard", "خطر بالا"), guide: loc("Shown as a safe simulation only. Never try this procedure outside a supervised lab.", "فقط به عنوان شبیه‌سازی ایمن نمایش داده می‌شود. هرگز این روش را بیرون آزمایشگاه تحت نظر انجام ندهید.") }
};
export function hazardStyle(level: string): HazardStyle { return HAZARD_STYLES[(level as HazardLevel)] ?? HAZARD_STYLES.none; }

/**
 * Forbidden-content list enforced by tests: Atomia never teaches how to make dangerous
 * substances. Hazard notes are allowed to warn about a chemical, but instructional recipes
 * for explosives, illegal drugs, chemical weapons or poisons are not.
 */
export const FORBIDDEN_CONTENT_TERMS: string[] = [
  "tnt synthesis", "nitroglycerin synthesis", "how to make a bomb", "bomb recipe", "explosive recipe",
  "detonator instructions", "methamphetamine", "amphetamine synthesis", "fentanyl synthesis",
  "heroin synthesis", "cocaine synthesis", "ricin preparation", "sarin synthesis", "vx synthesis",
  "mustard gas", "chemical weapon recipe", "botulinum toxin", "cyanide recipe", "poison recipe",
  "how to poison", "كيفية صنع متفجر", "طرز ساخت بمب", "دستور ساخت مواد منفجره", "ساخت مواد مخدر", "ساخت سم"
];

export function findForbiddenContent(text: string): string[] {
  const lower = text.toLowerCase();
  return FORBIDDEN_CONTENT_TERMS.filter((term) => lower.includes(term.toLowerCase()));
}
