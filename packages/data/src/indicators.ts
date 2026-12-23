import type { LocalizedText } from "./index";
const loc = (en: string, fa: string): LocalizedText => ({ en, fa });

export interface IndicatorData {
  id: string;
  name: LocalizedText;
  acidic: LocalizedText;
  neutral: LocalizedText;
  basic: LocalizedText;
  acidicHex: string;
  neutralHex: string;
  basicHex: string;
  midPoint: number;
  note: LocalizedText;
}

const COMMON_NOTE = loc(
  "Classroom colour guide around 25 °C — colours are approximate and fade at extreme pH.",
  "راهنمای رنگ کلاسی در حدود ۲۵ درجه — رنگ‌ها تقریبی‌اند و در pH حدی کم‌رنگ می‌شوند."
);

export const indicators: IndicatorData[] = [
  {
    id: "litmus", name: loc("Litmus", "لیتموس"),
    acidic: loc("Red", "قرمز"), neutral: loc("Purple", "بنفش"), basic: loc("Blue", "آبی"),
    acidicHex: "#dc2626", neutralHex: "#7c3aed", basicHex: "#2563eb", midPoint: 7,
    note: loc("Litmus only tells you acid or base, not how strong.", "لیتموس فقط اسیدی یا بازی بودن را می‌گوید، نه شدت آن.")
  },
  {
    id: "phenolphthalein", name: loc("Phenolphthalein", "فنول‌فتالئین"),
    acidic: loc("Colourless", "بی‌رنگ"), neutral: loc("Colourless", "بی‌رنگ"), basic: loc("Pink", "صورتی"),
    acidicHex: "#e2e8f0", neutralHex: "#e2e8f0", basicHex: "#ec4899", midPoint: 8.2,
    note: loc("Turns pink in bases around pH 8.2–10; ideal for acid–base titrations.", "در بازها حدود pH ۸٫۲ تا ۱۰ صورتی می‌شود؛ مناسب تیتراسیون اسید–باز.")
  },
  {
    id: "methyl-orange", name: loc("Methyl orange", "متیل اورانژ"),
    acidic: loc("Red", "قرمز"), neutral: loc("Orange", "نارنجی"), basic: loc("Yellow", "زرد"),
    acidicHex: "#dc2626", neutralHex: "#f97316", basicHex: "#facc15", midPoint: 3.7,
    note: loc("Red below pH 3.1 and yellow above 4.4 — useful for strong acid titrations.", "زیر pH ۳٫۱ قرمز و بالای ۴٫۴ زرد است — مناسب تیتراسیون اسید قوی.")
  },
  {
    id: "bromothymol-blue", name: loc("Bromothymol blue", "برموتیمول بلو"),
    acidic: loc("Yellow", "زرد"), neutral: loc("Green", "سبز"), basic: loc("Blue", "آبی"),
    acidicHex: "#eab308", neutralHex: "#22c55e", basicHex: "#2563eb", midPoint: 7,
    note: loc("Green near neutral pH 7, yellow in acid and blue in base.", "نزدیک pH خنثی ۷ سبز، در اسید زرد و در باز آبی است.")
  },
  {
    id: "universal", name: loc("Universal indicator", "شناساگر جهانی"),
    acidic: loc("Red to orange", "قرمز تا نارنجی"), neutral: loc("Green", "سبز"), basic: loc("Blue to violet", "آبی تا بنفش"),
    acidicHex: "#ef4444", neutralHex: "#22c55e", basicHex: "#7c3aed", midPoint: 7,
    note: loc("A blend of dyes that shows a colour rainbow across the whole 0–14 scale.", "ترکیبی از رنگ‌ها که در سراسر مقیاس ۰ تا ۱۴ طیفی از رنگ نشان می‌دهد.")
  }
];
export { COMMON_NOTE as INDICATOR_NOTE };

export interface IndicatorReading { indicator: IndicatorData; zone: "acidic" | "neutral" | "basic"; color: LocalizedText; hex: string; }
export function indicatorReadingAt(indicator: IndicatorData, ph: number): IndicatorReading {
  const safePh = Math.max(0, Math.min(14, Number.isFinite(ph) ? ph : 7));
  // Simple three-zone classroom guide: strong-ish acid, near neutral, base.
  let zone: IndicatorReading["zone"];
  if (safePh < indicator.midPoint - 1) zone = "acidic";
  else if (safePh > indicator.midPoint + 1) zone = "basic";
  else zone = "neutral";
  if (zone === "acidic") return { indicator, zone, color: indicator.acidic, hex: indicator.acidicHex };
  if (zone === "basic") return { indicator, zone, color: indicator.basic, hex: indicator.basicHex };
  return { indicator, zone, color: indicator.neutral, hex: indicator.neutralHex };
}
