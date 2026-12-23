export type Lang = "fa" | "en";
export const defaultLang: Lang = "en";
const strings = {
  appName: { en: "Atomia", fa: "اتومیا" }, tagline: { en: "Chemistry you can touch.", fa: "شیمی‌ای که می‌توانی لمسش کنی." },
  choosePath: { en: "What do you want to do?", fa: "چه کاری می‌خواهی انجام بدهی؟" }, build: { en: "Build a molecule", fa: "ساختن مولکول" },
  buildHint: { en: "Snap atoms together and see what you made.", fa: "اتم‌ها را کنار هم بگذار و ببین چه ساختی." }, react: { en: "Mix reactants", fa: "ترکیب واکنش‌ها" },
  reactHint: { en: "Watch reactions happen safely.", fa: "واکنش‌ها را با خیال راحت تماشا کن." }, explore: { en: "Explore elements", fa: "کشف عناصر" },
  exploreHint: { en: "Meet all 118 building blocks.", fa: "با هر ۱۱۸ عنصر آشنا شو." }, continue: { en: "Continue", fa: "ادامه" }, language: { en: "Language", fa: "زبان" },
  english: { en: "English", fa: "English" }, persian: { en: "فارسی", fa: "فارسی" }, comingSoon: { en: "This room opens in the next stage.", fa: "این بخش در مرحله بعد باز می‌شود." },
  creator: { en: "Creator", fa: "سازنده" }, about: { en: "About", fa: "درباره" }, back: { en: "Back", fa: "بازگشت" }, home: { en: "Home", fa: "خانه" },
  limits: { en: "Built on clear chemistry rules and curated data — not quantum simulation.", fa: "بر پایه قواعد روشن شیمی و داده‌های گردآوری‌شده — نه شبیه‌سازی کوانتومی." },
  periodicTitle: { en: "Periodic Table", fa: "جدول تناوبی" }, periodicHint: { en: "Tap any element to meet it.", fa: "روی هر عنصر بزن تا با آن آشنا شوی." },
  searchElements: { en: "Search element or symbol...", fa: "جستجوی عنصر یا نماد..." }, allElements: { en: "All", fa: "همه" }, close: { en: "Close", fa: "بستن" },
  atomicNumber: { en: "Atomic number", fa: "عدد اتمی" }, atomicMass: { en: "Atomic mass", fa: "جرم اتمی" }, category: { en: "Family", fa: "خانواده" },
  period: { en: "Period", fa: "تناوب" }, group: { en: "Group", fa: "گروه" }, electronShells: { en: "Electron shells", fa: "لایه‌های الکترونی" },
  oxidationStates: { en: "Common charges", fa: "بارهای رایج" }, discovery: { en: "Discovery", fa: "کشف" }, funFact: { en: "Fun fact", fa: "نکته جالب" },
  noElementsFound: { en: "No elements match that search.", fa: "عنصری با این جستجو پیدا نشد." }, meltingPoint: { en: "Melting point (K)", fa: "نقطه ذوب (کلوین)" },
  boilingPoint: { en: "Boiling point (K)", fa: "نقطه جوش (کلوین)" }, density: { en: "Density (g/cm³)", fa: "چگالی (گرم بر سانتی‌متر مکعب)" },
  electronegativity: { en: "Electronegativity", fa: "الکترونگاتیوی" }, radius: { en: "Atomic radius (pm)", fa: "شعاع اتمی (پیکومتر)" }, unknownValue: { en: "Not listed", fa: "ثبت نشده" },
  builderTitle: { en: "Molecule Builder", fa: "مولکول‌ساز" }, builderHint: { en: "Pick atoms, then drag from one to another to bond them.", fa: "اتم‌ها را انتخاب کن، سپس از یکی به دیگری بکش تا پیوند بخورند." },
  emptyBuilderHint: { en: "Start with an atom. Oxygen plus two hydrogens makes water!", fa: "با یک اتم شروع کن. اکسیژن به‌علاوه دو هیدروژن، آب می‌سازد!" },
  startWithO: { en: "Start with Oxygen", fa: "شروع با اکسیژن" }, dragBondHint: { en: "Drag between two atoms to snap a bond · drag empty space to rotate", fa: "بین دو اتم بکش تا پیوند بخورد · برای چرخش فضای خالی را بکش" },
  palette: { en: "Atoms", fa: "اتم‌ها" }, addAtom: { en: "Add", fa: "افزودن" }, atoms: { en: "Atoms", fa: "اتم‌ها" }, bonds: { en: "Bonds", fa: "پیوندها" }, quality: { en: "Quality", fa: "کیفیت" },
  valence: { en: "Bond happiness", fa: "رضایت پیوندی" }, formula: { en: "Formula", fa: "فرمول" }, molarMass: { en: "Molar mass", fa: "جرم مولی" },
  selectedAtom: { en: "Selected atom", fa: "اتم انتخابی" }, bondMode: { en: "Bond mode", fa: "حالت پیوند" }, removeAtom: { en: "Remove atom", fa: "حذف اتم" },
  connectTo: { en: "Connect selected atom to", fa: "اتصال اتم انتخابی به" }, connectAtoms: { en: "Connect two atoms", fa: "اتصال دو اتم" },
  firstAtom: { en: "First atom", fa: "اتم اول" }, secondAtom: { en: "Second atom", fa: "اتم دوم" }, bond: { en: "Bond", fa: "پیوند" },
  advanced: { en: "Advanced", fa: "پیشرفته" }, newBondOrder: { en: "New bond order", fa: "مرتبه پیوند جدید" }, singleBond: { en: "Single", fa: "یگانه" },
  doubleBond: { en: "Double", fa: "دوگانه" }, tripleBond: { en: "Triple", fa: "سه‌گانه" }, undo: { en: "Undo", fa: "بازگشت" }, reset: { en: "Clear", fa: "پاک کردن" },
  compoundCard: { en: "What did you make?", fa: "چه ساختی؟" }, structureMatch: { en: "Structure matched", fa: "ساختار تطبیق داده شد" },
  formulaMatch: { en: "Formula matched (structure not verified)", fa: "فرمول تطبیق داده شد (ساختار بررسی نشد)" }, notInDatabase: { en: "Not in the database yet.", fa: "هنوز در پایگاه داده نیست." },
  notInDatabaseHint: { en: "You built something new! Its formula is shown, but no invented name or properties.", fa: "چیز جدیدی ساختی! فرمولش نمایش داده می‌شود، اما نام یا خاصیت ساختگی اضافه نمی‌کنیم." },
  saveToGallery: { en: "Save to gallery", fa: "ذخیره در گالری" }, savedToGallery: { en: "Saved! {count} molecules in your gallery.", fa: "ذخیره شد! {count} مولکول در گالری تو هست." },
  saveFailed: { en: "Could not save on this device.", fa: "ذخیره روی این دستگاه ممکن نشد." }, properties: { en: "Properties", fa: "خواص" }, uses: { en: "Uses", fa: "کاربردها" }, hazards: { en: "Safety", fa: "ایمنی" },
  propState: { en: "State", fa: "حالت" }, propMelting: { en: "Melting point", fa: "نقطه ذوب" }, propBoiling: { en: "Boiling point", fa: "نقطه جوش" }, propOdor: { en: "Odor", fa: "بو" }
} as const satisfies Record<string, { en: string; fa: string }>;
export type StringKey = keyof typeof strings;
export function t(key: StringKey, lang: Lang): string { return strings[key][lang]; }
export function dirFor(lang: Lang): "rtl" | "ltr" { return lang === "fa" ? "rtl" : "ltr"; }
export function formatNumber(value: number, lang: Lang, digits = 0): string {
  return new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
}
export function isolateLtr(text: string): string { return `\u2066${text}\u2069`; }
