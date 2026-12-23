import type { ExperimentData, ExperimentStep, LocalizedText } from "./index";
import { compounds } from "./compounds";
import { reactions } from "./reactions";
import { elementBySymbol } from "./elements";
const loc = (en: string, fa: string): LocalizedText => ({ en, fa });
const list: ExperimentData[] = [];
const categories = new Map<string, string>();
let counter = 0;
function add(category: string, title: LocalizedText, summary: LocalizedText, goal: LocalizedText, difficulty: ExperimentData["difficulty"], stars: number, steps: ExperimentStep[], target?: string): void {
  const id = `quest-${category}-${++counter}`;
  const unlockAfter = categories.get(category) ?? null;
  categories.set(category, id);
  list.push({ id, title, summary, goal, difficulty, stars: Math.max(1, Math.min(3, stars)), target, steps, unlockAfter, curation: "template" });
}
function step(index: number, title: LocalizedText, instruction: LocalizedText, hint: LocalizedText, completion: ExperimentStep["completion"]): ExperimentStep { return { id: `s${index}`, title, instruction, hint, completion }; }
const BUILD_TARGETS = ["H2O","CH4","NH3","CO2","O2","N2","H2","C2H6O","C2H4O2","C6H12O6","C6H6","C8H10N4O2","C6H8O7","C9H8O4","C7H6O2","C7H8","C6H6O","H2O2","SO2","HCl","CH3COOH","C3H8O","C4H10","C2H4","C2H2"];
for (const formula of BUILD_TARGETS) {
  const compound = compounds.find((item) => item.formula === formula);
  const enName = compound?.name.en ?? formula; const faName = compound?.name.fa ?? formula;
  const difficulty: ExperimentData["difficulty"] = ["H2O","CH4","NH3","CO2","O2","N2","H2","HCl"].includes(formula) ? "beginner" : ["C6H12O6","C8H10N4O2","C6H8O7","C9H8O4"].includes(formula) ? "medium" : "easy";
  add("build", loc(`Build ${enName}`, `ساختن ${faName}`), loc(`Use the builder to assemble ${enName} (${formula}).`, `با مولکول‌ساز، ${faName} (${formula}) را بساز.`),
    loc("Connect all atoms so every atom is happy with its bonds.", "اتم‌ها را طوری وصل کن که همه اتم‌ها از پیوندهایشان راضی باشند."), difficulty, difficulty === "beginner" ? 1 : difficulty === "medium" ? 3 : 2,
    [
      step(1, loc("Add the atoms", "اتم‌ها را اضافه کن"), loc(`Add the atoms needed for ${formula}.`, `اتم‌های لازم برای ${formula} را اضافه کن.`), loc("Count the formula subscripts carefully.", "زیرنویس‌های فرمول را با دقت بشمار."), "build"),
      step(2, loc("Snap the bonds", "پیوندها را وصل کن"), loc("Drag between atoms to bond them. Make every atom satisfied.", "بین اتم‌ها بکش تا پیوند بخورند. کاری کن همه اتم‌ها راضی شوند."), loc("Green means happy; red means too many bonds.", "سبز یعنی راضی؛ قرمز یعنی پیوند زیاد."), "build"),
      step(3, loc("Check the name card", "کارت نام را ببین"), loc("Look at the compound card and save it to your gallery.", "کارت ترکیب را ببین و آن را در گالری ذخیره کن."), loc("The card appears on the right side of the builder.", "کارت در سمت راست مولکول‌ساز ظاهر می‌شود."), "build")
    ], formula);
}
reactions.slice(0, 64).forEach((reaction, index) => {
  add("react", loc(`Reaction: ${reaction.equation}`, `واکنش: ${reaction.equation}`), loc(`Mix ${reaction.reactants.join(" + ")} in the Reactions Lab.`, `${reaction.reactants.join(" + ")} را در آزمایشگاه واکنش مخلوط کن.`),
    loc("Choose the right two flasks, mix them, and read what happened.", "دو ارلن درست را انتخاب کن، مخلوطشان کن و ببین چه شد."), index < 8 ? "beginner" : index < 24 ? "easy" : "medium", index < 8 ? 1 : 2,
    [
      step(1, loc("Pick the reactants", "واکنش‌دهنده‌ها را انتخاب کن"), loc(`Select ${reaction.reactants[0]} and ${reaction.reactants[1]}.`, `${reaction.reactants[0]} و ${reaction.reactants[1]} را انتخاب کن.`), loc("Flask A and Flask B hold the two reactants.", "ارلن A و ارلن B دو واکنش‌دهنده را نگه می‌دارند."), "react"),
      step(2, loc("Mix and observe", "مخلوط کن و مشاهده کن"), loc("Press Mix and note the balanced equation and observations.", "دکمه مخلوط کن را بزن و معادله موازنه‌شده و مشاهدات را ببین."), loc("The equation is shown in the result card.", "معادله در کارت نتیجه نمایش داده می‌شود."), "react"),
      step(3, loc("Read the safety note", "نکته ایمنی را بخوان"), loc("Read why it happened and the safety note.", "دلیل واکنش و نکته ایمنی را بخوان."), loc("Safety first — real labs use goggles and gloves.", "اول ایمنی — آزمایشگاه واقعی با عینک و دستکش کار می‌کند."), "react")
    ], reaction.id);
});
for (const symbol of ["H","O","C","N","Fe","Cu","Ag","Au","He","Ne","Na","Cl","Ca","Si","Hg","U"]) {
  const element = elementBySymbol(symbol); if (!element) continue;
  add("explore", loc(`Meet ${element.name.en}`, `آشنایی با ${element.name.fa}`), loc(`Find ${element.name.en} (${symbol}) in the periodic table.`, `${element.name.fa} (${symbol}) را در جدول تناوبی پیدا کن.`),
    loc("Open its card and read one fact aloud.", "کارت آن را باز کن و یک نکته را بلند بخوان."), "beginner", 1,
    [
      step(1, loc("Find it", "پیدایش کن"), loc(`Search for ${symbol} in the periodic table.`, `${symbol} را در جدول تناوبی جستجو کن.`), loc("Use the search box at the top.", "از کادر جستجوی بالا استفاده کن."), "explore"),
      step(2, loc("Open the card", "کارت را باز کن"), loc("Tap the element tile to see its atom model.", "روی خانه عنصر بزن تا مدل اتمش را ببینی."), loc("The atom model shows its electron shells.", "مدل اتم لایه‌های الکترونی آن را نشان می‌دهد."), "explore"),
      step(3, loc("Say one fact", "یک نکته بگو"), loc("Read the fun fact and discovery line.", "نکته جالب و خط کشف را بخوان."), loc(`Element ${element.z} is in period ${element.period}.`, `عنصر ${element.z} در تناوب ${element.period} است.`), "explore")
    ], symbol);
}
const STATE_MISSIONS: Array<[string, string, string, string]> = [
  ["Freeze and melt water", "آب را یخ بزن و آب کن", "Move the temperature slider below and above 273 K.", "نوار دما را زیر و بالای ۲۷۳ کلوین ببر."],
  ["Boil water", "آب را بجوشان", "Raise water above 373 K and watch the particles spread out.", "آب را بالای ۳۷۳ کلوین ببر و پخش شدن ذرات را ببین."],
  ["Warm ethanol", "اتانول را گرم کن", "Switch to ethanol and find its boiling point.", "به اتانول برو و نقطه جوشش را پیدا کن."],
  ["Heavy metal", "فلز سنگین", "Find iron and heat it toward its melting point.", "آهن را پیدا کن و آن را به سمت نقطه ذوبش گرم کن."],
  ["Gas law: squeeze", "قانون گاز: فشار", "Increase pressure and watch the volume drop.", "فشار را زیاد کن و کم شدن حجم را ببین."],
  ["Gas law: heat", "قانون گاز: گرما", "Heat a gas at fixed pressure and watch volume grow.", "گاز را با فشار ثابت گرم کن و رشد حجم را ببین."],
  ["Noble gas", "گاز نجیب", "Cool helium and see how low its boiling point is.", "هلیوم را سرد کن و ببین نقطه جوشش چقدر پایین است."],
  ["Plasma hint", "اشاره به پلاسما", "Read the note and imagine temperatures above 10000 K.", "یادداشت را بخوان و دمای بالای ۱۰۰۰۰ کلوین را تصور کن."]
];
STATE_MISSIONS.forEach(([en, fa, enInstr, faInstr], index) => {
  add("states", loc(en, fa), loc(enInstr, faInstr), loc("Use the temperature and pressure sliders honestly.", "از نوارهای دما و فشار درست استفاده کن."), index < 3 ? "beginner" : "easy", index < 3 ? 1 : 2,
    [
      step(1, loc("Try the chamber", "اتاقک را امتحان کن"), loc(enInstr, faInstr), loc("Sliders update the chamber immediately.", "نوارها اتاقک را فوراً تغییر می‌دهند."), "states"),
      step(2, loc("Read the phase", "حالت را بخوان"), loc("Name the phase you see out loud.", "نام حالتی را که می‌بینی بلند بگو."), loc("Solid, liquid, gas or plasma.", "جامد، مایع، گاز یا پلاسما."), "states")
    ]);
});
const SANDBOX_MISSIONS: Array<[string, string, string, string]> = [
  ["Let atoms bond", "بگذار اتم‌ها پیوند بخورند", "Lower heat near zero and wait for particles to touch.", "گرما را نزدیک صفر کن و صبر کن ذرات به هم برسند."],
  ["Tear bonds with heat", "پیوندها را با گرما پاره کن", "Raise heat above 80% and watch bonds break.", "گرما را بالای ۸۰٪ ببر و شکستن پیوندها را ببین."],
  ["Add hydrogen", "هیدروژن اضافه کن", "Add several H atoms and watch them pair up.", "چند اتم H اضافه کن و جفت شدنشان را ببین."],
  ["Add oxygen", "اکسیژن اضافه کن", "Add O atoms and observe up to two bonds each.", "اتم‌های O اضافه کن و حداکثر دو پیوند هر کدام را ببین."],
  ["Zero gravity", "گرانش صفر", "Set gravity to 0% and see particles float freely.", "گرانش را صفر کن و شناوری آزاد ذرات را ببین."],
  ["Reset the box", "جعبه را بازنشانی کن", "Reset and count the new particles.", "بازنشانی کن و ذرات جدید را بشمار."]
];
SANDBOX_MISSIONS.forEach(([en, fa, enInstr, faInstr], index) => {
  add("sandbox", loc(en, fa), loc(enInstr, faInstr), loc("Play with the toy physics controls.", "با کنترل‌های فیزیک اسباب‌بازی بازی کن."), index < 2 ? "beginner" : "easy", index < 2 ? 1 : 2,
    [
      step(1, loc("Open the sandbox", "فیزیک آزاد را باز کن"), loc(enInstr, faInstr), loc("Use the heat and gravity sliders on the right.", "از نوارهای گرما و گرانش سمت راست استفاده کن."), "sandbox"),
      step(2, loc("Describe what happened", "توضیح بده چه شد"), loc("Say one sentence about the particles.", "یک جمله درباره ذرات بگو."), loc("Bonds snap when atoms are close and heat is low.", "وقتی اتم‌ها نزدیک و گرما کم است پیوند می‌خورند."), "sandbox")
    ]);
});
const QUIZ_TOPICS: Array<[string, string, string, string]> = [
  ["First flashcards", "اولین کارت‌ها", "Answer 3 flashcard questions.", "به ۳ کارت پاسخ بده."],
  ["Name the molecule", "نام مولکول", "Identify a molecule from its formula.", "مولکولی را از فرمولش بشناس."],
  ["Balance the equation", "موازنه معادله", "Choose the right balanced equation.", "معادله موازنه‌شده درست را انتخاب کن."],
  ["Keep a streak", "زنجیره را نگه دار", "Get 3 correct answers in a row.", "۳ پاسخ درست پشت سر هم بده."],
  ["Element expert", "متخصص عنصر", "Answer an element question correctly.", "به یک سؤال عنصر درست پاسخ بده."],
  ["Beat your best", "رکورد خودت را بزن", "Play a full quiz round and check your streak.", "یک دور کامل آزمون بازی کن و زنجیره‌ات را ببین."]
];
QUIZ_TOPICS.forEach(([en, fa, enInstr, faInstr], index) => {
  add("quiz", loc(en, fa), loc(enInstr, faInstr), loc("Learn by answering without pressure.", "بدون استرس با پاسخ دادن یاد بگیر."), index < 2 ? "beginner" : "easy", index < 2 ? 1 : 2,
    [
      step(1, loc("Open the quiz", "آزمون را باز کن"), loc(enInstr, faInstr), loc("There is no penalty for trying.", "تلاش کردن جریمه ندارد."), "quiz"),
      step(2, loc("Reflect", "فکر کن"), loc("Say why the right answer is right.", "بگو چرا پاسخ درست، درست است."), loc("Reviewing helps memory stick.", "مرور به ماندگاری حافظه کمک می‌کند."), "quiz")
    ]);
});

// --- Bonus non-blocking quests (Stage 17) ----------------------------------
const BONUS_BUILDS: Array<[string, string, string]> = [
  ["H2SO4", "Sulfuric acid", "سولفوریک اسید"], ["HNO3", "Nitric acid", "نیتریک اسید"], ["H3PO4", "Phosphoric acid", "فسفریک اسید"],
  ["C12H22O11", "Sucrose", "ساکارز"], ["C18H36O2", "Stearic acid", "استئاریک اسید"], ["C8H18", "Octane", "اکتان"],
  ["C7H8", "Toluene", "تولوئن"], ["C7H6O2", "Benzoic acid", "بنزوئیک اسید"], ["C4H10", "Butane", "بوتان"], ["C5H12", "Pentane", "پنتان"]
];
BONUS_BUILDS.forEach(([formula, enName, faName], index) => {
  list.push({
    id: `quest-build-bonus-${index + 1}`,
    title: loc(`Bonus build: ${enName}`, `ساخت جایزه: ${faName}`),
    summary: loc(`Build ${enName} (${formula}) and check its name card.`, `${faName} (${formula}) را بساز و کارت نامش را ببین.`),
    goal: loc("Connect every atom until the valence panel is green.", "اتم‌ها را وصل کن تا پنل ظرفیت سبز شود."),
    difficulty: "medium", stars: 3, target: formula, unlockAfter: null, curation: "template",
    steps: [
      step(1, loc("Add atoms", "اتم‌ها را اضافه کن"), loc(`Add the atoms for ${formula}.`, `اتم‌های ${formula} را اضافه کن.`), loc("Use the formula subscripts.", "از زیرنویس‌های فرمول استفاده کن."), "build"),
      step(2, loc("Bond and check", "پیوند بزن و بررسی کن"), loc("Snap the bonds and read the compound card.", "پیوندها را وصل کن و کارت ترکیب را بخوان."), loc("Try double bonds if the card is not found.", "اگر کارت پیدا نشد پیوند دوگانه را امتحان کن."), "build")
    ]
  });
});
const BONUS_EXPLORE = ["Li","F","Mg","Al","Pb"];
BONUS_EXPLORE.forEach((symbol, index) => {
  const element = elementBySymbol(symbol); if (!element) return;
  list.push({
    id: `quest-explore-bonus-${index + 1}`,
    title: loc(`Bonus element: ${element.name.en}`, `عنصر جایزه: ${element.name.fa}`),
    summary: loc(`Find ${element.name.en} and read its fun fact.`, `${element.name.fa} را پیدا کن و نکته جالبش را بخوان.`),
    goal: loc("Meet one more building block of the universe.", "با یک عنصر دیگر جهان آشنا شو."),
    difficulty: "beginner", stars: 1, target: symbol, unlockAfter: null, curation: "template",
    steps: [step(1, loc("Find it", "پیدایش کن"), loc(`Search ${symbol} in the periodic table.`, `${symbol} را در جدول تناوبی جستجو کن.`), loc("Use the search box.", "از کادر جستجو استفاده کن."), "explore")]
  });
});

export const experiments: ExperimentData[] = list;
export function experimentById(id: string): ExperimentData | undefined { return list.find((item) => item.id === id); }
export function experimentCategories(): string[] { return ["build", "react", "explore", "states", "sandbox", "quiz"]; }
