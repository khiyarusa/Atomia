export type Lang = "fa" | "en";
export const defaultLang: Lang = "en";

const strings = {
  appName: { en: "Atomia", fa: "اتومیا" },
  tagline: { en: "Chemistry you can touch.", fa: "شیمی‌ای که می‌توانی لمسش کنی." },
  choosePath: { en: "What do you want to do?", fa: "چه کاری می‌خواهی انجام بدهی؟" },
  build: { en: "Build a molecule", fa: "ساختن مولکول" },
  buildHint: { en: "Snap atoms together and see what you made.", fa: "اتم‌ها را کنار هم بگذار و ببین چه ساختی." },
  react: { en: "Mix reactants", fa: "ترکیب واکنش‌ها" },
  reactHint: { en: "Watch reactions happen safely.", fa: "واکنش‌ها را با خیال راحت تماشا کن." },
  explore: { en: "Explore elements", fa: "کشف عناصر" },
  exploreHint: { en: "Meet all 118 building blocks.", fa: "با هر ۱۱۸ عنصر آشنا شو." },
  continue: { en: "Continue", fa: "ادامه" },
  language: { en: "Language", fa: "زبان" },
  english: { en: "English", fa: "English" },
  persian: { en: "فارسی", fa: "فارسی" },
  comingSoon: { en: "This room opens in the next stage.", fa: "این بخش در مرحله بعد باز می‌شود." },
  creator: { en: "Creator", fa: "سازنده" },
  about: { en: "About", fa: "درباره" },
  back: { en: "Back", fa: "بازگشت" },
  home: { en: "Home", fa: "خانه" },
  limits: { en: "Built on clear chemistry rules and curated data — not quantum simulation.", fa: "بر پایه قواعد روشن شیمی و داده‌های گردآوری‌شده — نه شبیه‌سازی کوانتومی." },
  periodicTitle: { en: "Periodic Table", fa: "جدول تناوبی" },
  periodicHint: { en: "Tap any element to meet it.", fa: "روی هر عنصر بزن تا با آن آشنا شوی." },
  searchElements: { en: "Search element or symbol...", fa: "جستجوی عنصر یا نماد..." },
  allElements: { en: "All", fa: "همه" },
  close: { en: "Close", fa: "بستن" },
  atomicNumber: { en: "Atomic number", fa: "عدد اتمی" },
  atomicMass: { en: "Atomic mass", fa: "جرم اتمی" },
  category: { en: "Family", fa: "خانواده" },
  period: { en: "Period", fa: "تناوب" },
  group: { en: "Group", fa: "گروه" },
  electronShells: { en: "Electron shells", fa: "لایه‌های الکترونی" },
  oxidationStates: { en: "Common charges", fa: "بارهای رایج" },
  discovery: { en: "Discovery", fa: "کشف" },
  funFact: { en: "Fun fact", fa: "نکته جالب" },
  noElementsFound: { en: "No elements match that search.", fa: "عنصری با این جستجو پیدا نشد." },
  meltingPoint: { en: "Melting point (K)", fa: "نقطه ذوب (کلوین)" },
  boilingPoint: { en: "Boiling point (K)", fa: "نقطه جوش (کلوین)" },
  density: { en: "Density (g/cm³)", fa: "چگالی (گرم بر سانتی‌متر مکعب)" },
  electronegativity: { en: "Electronegativity", fa: "الکترونگاتیوی" },
  radius: { en: "Atomic radius (pm)", fa: "شعاع اتمی (پیکومتر)" },
  unknownValue: { en: "Not listed", fa: "ثبت نشده" }
} as const satisfies Record<string, { en: string; fa: string }>;

export type StringKey = keyof typeof strings;
export function t(key: StringKey, lang: Lang): string { return strings[key][lang]; }
export function dirFor(lang: Lang): "rtl" | "ltr" { return lang === "fa" ? "rtl" : "ltr"; }
export function formatNumber(value: number, lang: Lang, digits = 0): string {
  return new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
}
export function isolateLtr(text: string): string { return `\u2066${text}\u2069`; }
