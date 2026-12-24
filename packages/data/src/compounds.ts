import { addAtom, canonicalHash, createGraph, formulaOfGraph, hillFormula, parseFormula, type MoleculeGraph } from "@atomia/chem";
import type { CompoundData, LocalizedText } from "./index";
import { graphFromSmiles } from "./smiles";
const loc = (en: string, fa: string): LocalizedText => ({ en, fa });
export const compoundCategoryLabels: Record<string, LocalizedText> = {
  water: loc("Water", "آب"), organic: loc("Organic compound", "ترکیب آلی"), aromatic: loc("Aromatic compound", "ترکیب آروماتیک"),
  acid: loc("Acid", "اسید"), base: loc("Base", "باز"), gas: loc("Gas", "گاز"), oxide: loc("Oxide", "اکسید"),
  "ionic-salt": loc("Ionic salt", "نمک یونی"), biomolecule: loc("Biomolecule", "زیست‌مولکول"), inorganic: loc("Inorganic compound", "ترکیب معدنی")
};
export const COMPOUND_SOURCE_STANDARD: LocalizedText = loc(
  "Standard educational chemistry values (PubChem / CRC Handbook style), rounded for learning.",
  "مقادیر استاندارد شیمی آموزشی (سبک PubChem / CRC Handbook)، گردشده برای یادگیری."
);
const COMPOUND_SOURCE_ELEMENTARY: LocalizedText = loc(
  "Elementary chemistry textbook data; phase points at 1 atm.",
  "داده کتاب شیمی مقدماتی؛ نقاط تغییر حالت در فشار ۱ اتمسفر."
);
interface CompoundSpec {
  en: string; fa: string; smiles?: string; formula?: string; category: string;
  properties?: Record<string, LocalizedText>; uses?: LocalizedText[]; hazards?: LocalizedText[];
  funFact?: LocalizedText; sourceNote?: LocalizedText;
}
const list: CompoundData[] = [];
const idCounts = new Map<string, number>();
const exactHashIndex = new Map<string, CompoundData>();
const formulaIndex = new Map<string, CompoundData>();
const formulaMatchesIndex = new Map<string, CompoundData[]>();
const UNKNOWN_PROPERTY = loc("Not listed", "ثبت نشده");
const FALLBACK_USES = loc("Uses not listed — treat as a learning example only.", "کاربرد ثبت نشده — فقط به عنوان نمونه آموزشی در نظر گرفته شود.");
const FALLBACK_HAZARDS = loc("No specific hazard listed — follow standard lab safety.", "خطر خاصی ثبت نشده — اصول استاندارد ایمنی آزمایشگاه را رعایت کنید.");
function slugify(text: string): string { return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "compound"; }
function graphFromCounts(formula: string): MoleculeGraph {
  const counts = parseFormula(formula); let graph = createGraph();
  for (const [element, count] of Object.entries(counts)) for (let i = 0; i < count; i++) graph = addAtom(graph, element).graph;
  return graph;
}
function addCompound(spec: CompoundSpec): CompoundData {
  const graph = spec.smiles ? graphFromSmiles(spec.smiles) : graphFromCounts(spec.formula ?? "");
  const formula = formulaOfGraph(graph);
  const displayFormula = spec.formula ?? formula;
  const baseId = slugify(spec.en);
  const count = (idCounts.get(baseId) ?? 0) + 1;
  idCounts.set(baseId, count);
  const id = count === 1 ? baseId : `${baseId}-${count}`;
  const properties = spec.properties && Object.keys(spec.properties).length > 0 ? spec.properties : { state: UNKNOWN_PROPERTY };
  const uses = spec.uses && spec.uses.length > 0 ? spec.uses : [FALLBACK_USES];
  const hazards = spec.hazards && spec.hazards.length > 0 ? spec.hazards : [FALLBACK_HAZARDS];
  const compound: CompoundData = {
    id, formula: displayFormula, name: loc(spec.en, spec.fa), graph, category: spec.category,
    properties, uses, hazards,
    funFact: spec.funFact ?? loc(`${spec.en} has the formula ${displayFormula}.`, `${spec.fa} فرمول ${displayFormula} را دارد.`),
    curation: "curated",
    sourceNote: spec.sourceNote ?? COMPOUND_SOURCE_STANDARD
  };
  list.push(compound);
  if (spec.smiles) { const hash = canonicalHash(graph); if (!exactHashIndex.has(hash)) exactHashIndex.set(hash, compound); }
  const formulaKey = hillFormula(parseFormula(displayFormula));
  if (!formulaIndex.has(formulaKey)) formulaIndex.set(formulaKey, compound);
  const matches = formulaMatchesIndex.get(formulaKey) ?? [];
  if (!matches.some((item) => item.id === compound.id)) matches.push(compound);
  formulaMatchesIndex.set(formulaKey, matches);
  return compound;
}

// --- Core molecules & gases (hand-curated) ---
addCompound({ en: "Water", fa: "آب", smiles: "O", category: "water",
  properties: { state: loc("Liquid at room temperature", "مایع در دمای اتاق"), melting: loc("0 °C (273 K)", "۰ درجه سانتی‌گراد (۲۷۳ کلوین)"), boiling: loc("100 °C (373 K)", "۱۰۰ درجه سانتی‌گراد (۳۷۳ کلوین)") },
  uses: [loc("Drinking, cooking and every known living cell", "نوشیدن، آشپزی و همه سلول‌های زنده شناخته‌شده")],
  hazards: [loc("Not hazardous in normal amounts.", "در مقدار معمولی خطرناک نیست.")],
  funFact: loc("A water molecule is bent — that shape makes ice float.", "مولکول آب خمیده است — همین شکل باعث می‌شود یخ روی آب شناور بماند."), sourceNote: COMPOUND_SOURCE_ELEMENTARY });
addCompound({ en: "Methane", fa: "متان", smiles: "C", category: "organic",
  properties: { state: loc("Gas at room temperature", "گاز در دمای اتاق"), melting: loc("-182 °C", "منفی ۱۸۲ درجه"), boiling: loc("-161 °C", "منفی ۱۶۱ درجه") },
  uses: [loc("Natural gas for heating and cooking", "گاز طبیعی برای گرمایش و آشپزی")],
  hazards: [loc("Flammable gas — keep away from flames.", "گاز قابل اشتعال — از شعله دور نگه دارید.")],
  funFact: loc("Natural gas is mostly methane — one carbon holding four hydrogens.", "گاز طبیعی بیشتر متان است — یک کربن که چهار هیدروژن را نگه داشته.") });
addCompound({ en: "Ammonia", fa: "آمونیاک", smiles: "N", category: "base",
  properties: { state: loc("Gas at room temperature", "گاز در دمای اتاق"), odor: loc("Sharp, pungent smell", "بوی تند و زننده"), boiling: loc("-33 °C", "منفی ۳۳ درجه") },
  uses: [loc("Fertilisers and cleaning products", "کودها و محصولات تمیزکننده")],
  hazards: [loc("Irritating gas — use ventilation.", "گاز محرک — با تهویه کار کنید.")],
  funFact: loc("Ammonia is made industrially by the Haber process.", "آمونیاک در صنعت با فرایند هابر ساخته می‌شود.") });
addCompound({ en: "Oxygen gas", fa: "گاز اکسیژن", smiles: "O=O", category: "gas",
  properties: { state: loc("Gas at room temperature", "گاز در دمای اتاق"), boiling: loc("-183 °C", "منفی ۱۸۳ درجه") },
  uses: [loc("Breathing and medical oxygen", "تنفس و اکسیژن پزشکی")],
  funFact: loc("Two oxygen atoms share a double bond.", "دو اتم اکسیژن یک پیوند دوگانه را به اشتراک می‌گذارند."), sourceNote: COMPOUND_SOURCE_ELEMENTARY });
addCompound({ en: "Nitrogen gas", fa: "گاز نیتروژن", smiles: "N#N", category: "gas",
  properties: { state: loc("Gas at room temperature", "گاز در دمای اتاق"), boiling: loc("-196 °C", "منفی ۱۹۶ درجه") },
  uses: [loc("Inert atmosphere for food packaging and labs", "فضای بی‌اثر برای بسته‌بندی غذا و آزمایشگاه")],
  funFact: loc("A very strong triple bond makes nitrogen gas calm and unreactive.", "پیوند سه‌گانه بسیار قوی باعث می‌شود گاز نیتروژن آرام و کم‌واکنش باشد."), sourceNote: COMPOUND_SOURCE_ELEMENTARY });
addCompound({ en: "Hydrogen gas", fa: "گاز هیدروژن", smiles: "[H][H]", category: "gas",
  properties: { state: loc("Gas at room temperature", "گاز در دمای اتاق"), boiling: loc("-253 °C", "منفی ۲۵۳ درجه") },
  uses: [loc("Rocket fuel and making ammonia", "سوخت موشک و ساخت آمونیاک")],
  hazards: [loc("Highly flammable — ignites very easily.", "به‌شدت قابل اشتعال — خیلی راحت مشتعل می‌شود.")],
  funFact: loc("Hydrogen is the lightest element and the most common in stars.", "هیدروژن سبک‌ترین عنصر و فراوان‌ترین عنصر در ستاره‌هاست.") });
addCompound({ en: "Carbon dioxide", fa: "کربن دی‌اکسید", smiles: "O=C=O", category: "oxide",
  properties: { state: loc("Gas at room temperature", "گاز در دمای اتاق"), boiling: loc("Sublimes at -78.5 °C", "تصعید در منفی ۷۸٫۵ درجه") },
  uses: [loc("Fizzy drinks, fire extinguishers and plant growth", "نوشابه، کپسول آتش‌نشانی و رشد گیاه")],
  funFact: loc("Plants turn carbon dioxide and water into sugar using sunlight.", "گیاهان با نور خورشید کربن دی‌اکسید و آب را به قند تبدیل می‌کنند."), sourceNote: COMPOUND_SOURCE_ELEMENTARY });
addCompound({ en: "Carbon monoxide", fa: "کربن مونوکسید", smiles: "[C-]#[O+]", category: "oxide",
  properties: { state: loc("Colorless, odorless gas", "گاز بی‌رنگ و بی‌بو"), boiling: loc("-191 °C", "منفی ۱۹۱ درجه") },
  uses: [loc("Industrial chemical feedstock and fuel gas (only with strict ventilation)", "خوارک شیمیایی صنعتی و گاز سوخت (فقط با تهویه بسیار قوی)")],
  hazards: [loc("Toxic — never breathe it; it blocks oxygen in blood.", "سمی — هرگز تنفس نکنید؛ اکسیژن خون را مسدود می‌کند.")],
  funFact: loc("Carbon monoxide binds to hemoglobin much more strongly than oxygen.", "کربن مونوکسید خیلی محکم‌تر از اکسیژن به هموگلوبین می‌چسبد.") });
addCompound({ en: "Hydrogen chloride", fa: "هیدروژن کلرید", smiles: "Cl", category: "acid",
  properties: { state: loc("Gas at room temperature", "گاز در دمای اتاق"), odor: loc("Pungent, sharp smell", "بوی تند و تیز") },
  uses: [loc("Dissolved in water it makes hydrochloric acid", "در آب حل شود اسید کلریدریک می‌سازد")],
  hazards: [loc("Corrosive gas — irritates lungs and eyes.", "گاز خورنده — ریه و چشم را تحریک می‌کند.")],
  funFact: loc("Your stomach makes hydrochloric acid to digest food.", "معده تو اسید کلریدریک می‌سازد تا غذا را هضم کند.") });
addCompound({ en: "Hydrogen sulfide", fa: "هیدروژن سولفید", smiles: "S", category: "gas",
  properties: { state: loc("Gas at room temperature", "گاز در دمای اتاق"), odor: loc("Rotten eggs", "تخم‌مرغ فاسد") },
  uses: [loc("Chemical analysis and laboratory demonstrations (sealed systems only)", "تحلیل شیمیایی و نمایش آزمایشگاهی (فقط سیستم بسته)")],
  hazards: [loc("Toxic and smells of rotten eggs.", "سمی است و بوی تخم‌مرغ فاسد می‌دهد.")],
  funFact: loc("Volcanoes and hot springs often release hydrogen sulfide.", "آتشفشان‌ها و چشمه‌های آب گرم اغلب هیدروژن سولفید آزاد می‌کنند.") });
addCompound({ en: "Sulfur dioxide", fa: "سولفور دی‌اکسید", smiles: "O=S=O", category: "oxide",
  properties: { state: loc("Gas at room temperature", "گاز در دمای اتاق"), odor: loc("Sharp, burnt-match smell", "بوی تند کبریت سوخته") },
  hazards: [loc("Irritating gas; a cause of acid rain.", "گاز محرک؛ عامل باران اسیدی.")],
  uses: [loc("Making sulfuric acid and preserving dried fruit", "ساخت سولفوریک اسید و نگهداری میوه خشک")],
  funFact: loc("Burning sulfur in air makes sulfur dioxide.", "سوزاندن گوگرد در هوا سولفور دی‌اکسید می‌سازد.") });
addCompound({ en: "Sulfur trioxide", fa: "سولفور تری‌اکسید", smiles: "O=S(=O)=O", category: "oxide",
  properties: { state: loc("Liquid/gas that fumes in air", "مایع/گازی که در هوا دود می‌کند") },
  uses: [loc("Intermediate for making sulfuric acid in industry", "واسطه ساخت سولفوریک اسید در صنعت")],
  hazards: [loc("Reacts violently with water.", "با آب به‌شدت واکنش می‌دهد.")],
  funFact: loc("Sulfur trioxide plus water is how factories make sulfuric acid.", "سولفور تری‌اکسید به‌علاوه آب روش ساخت سولفوریک اسید در کارخانه‌هاست.") });
addCompound({ en: "Nitric oxide", fa: "نیتریک اکسید", formula: "NO", category: "gas",
  properties: { state: loc("Colorless gas", "گاز بی‌رنگ") },
  uses: [loc("Signaling molecule in the human body", "مولکول پیام‌رسان در بدن انسان")],
  funFact: loc("Your blood vessels release nitric oxide to relax and widen.", "رگ‌های خونی برای شل شدن و گشاد شدن نیتریک اکسید آزاد می‌کنند.") });
addCompound({ en: "Nitrogen dioxide", fa: "نیتروژن دی‌اکسید", formula: "NO2", category: "gas",
  properties: { state: loc("Red-brown gas", "گاز قهوه‌ای مایل به قرمز"), odor: loc("Sharp, choking smell", "بوی تند و خفه‌کننده") },
  uses: [loc("Intermediate for nitric acid and rocket propellants", "واسطه ساخت نیتریک اسید و پیشرانه‌های موشک")],
  hazards: [loc("Toxic brown gas — avoid breathing it.", "گاز قهوه‌ای سمی — از تنفس آن دوری کنید.")],
  funFact: loc("Nitrogen dioxide gives smog its brownish haze.", "نیتروژن دی‌اکسید به مه دود رنگ قهوه‌ای می‌دهد.") });
addCompound({ en: "Ozone", fa: "اوزون", formula: "O3", category: "gas",
  properties: { state: loc("Pale blue gas", "گاز آبی کم‌رنگ"), odor: loc("Fresh, sharp smell after lightning", "بوی تازه و تند بعد از رعدوبرق") },
  uses: [loc("High atmosphere layer that blocks UV light", "لایه بالای جو که پرتو فرابنفش را مسدود می‌کند")],
  hazards: [loc("Irritates lungs at ground level.", "در سطح زمین ریه را تحریک می‌کند.")],
  funFact: loc("The ozone layer absorbs most of the Sun's harmful ultraviolet light.", "لایه اوزون بیشتر نور فرابنفش مضر خورشید را جذب می‌کند.") });
addCompound({ en: "Hydrogen peroxide", fa: "هیدروژن پراکسید", smiles: "OO", category: "oxide",
  properties: { state: loc("Colorless liquid", "مایع بی‌رنگ") },
  uses: [loc("Antiseptic and hair bleach (dilute solutions)", "ضدعفونی‌کننده و سفیدکننده مو (محلول رقیق)")],
  hazards: [loc("Irritating to skin and eyes; strong solutions burn.", "برای پوست و چشم محرک است؛ محلول غلیظ می‌سوزاند.")],
  funFact: loc("Catalase in blood breaks peroxide into water and oxygen bubbles.", "کاتالاز خون پراکسید را به آب و حباب‌های اکسیژن تبدیل می‌کند.") });

// --- Acids & bases ---
addCompound({ en: "Sulfuric acid", fa: "سولفوریک اسید", smiles: "OS(=O)(=O)O", category: "acid",
  properties: { state: loc("Oily, colorless liquid", "مایع بی‌رنگ و روغنی"), density: loc("1.83 g/cm³", "۱٫۸۳ گرم بر سانتی‌متر مکعب") },
  uses: [loc("Car batteries, fertilisers and metal cleaning", "باتری خودرو، کود و تمیز کردن فلز")],
  hazards: [loc("Strongly corrosive — always add acid to water, never water to acid.", "به‌شدت خورنده — همیشه اسید را به آب اضافه کنید، هرگز آب به اسید.")],
  funFact: loc("Sulfuric acid is the most produced industrial chemical in the world.", "سولفوریک اسید پرمحصول‌ترین ماده شیمیایی صنعتی جهان است.") });
addCompound({ en: "Nitric acid", fa: "نیتریک اسید", smiles: "O[N+](=O)[O-]", category: "acid",
  properties: { state: loc("Colorless liquid that yellows in light", "مایع بی‌رنگ که در نور زرد می‌شود") },
  uses: [loc("Fertilisers and metal etching", "کود و حکاکی فلز")],
  hazards: [loc("Corrosive and oxidising; stains skin yellow.", "خورنده و اکسیدکننده؛ پوست را زرد می‌کند.")],
  funFact: loc("Nitric acid is one of the few acids that can dissolve copper.", "نیتریک اسید یکی از معدود اسیدهایی است که مس را حل می‌کند.") });
addCompound({ en: "Hydrochloric acid", fa: "اسید کلریدریک", formula: "HCl", category: "acid",
  properties: { state: loc("Gas dissolved in water (aqueous solution)", "گاز حل‌شده در آب (محلول آبی)") },
  uses: [loc("Cleaning steel, lab tests and stomach digestion", "تمیز کردن فولاد، آزمایش‌های شیمی و هضم معده")],
  hazards: [loc("Corrosive solution — wear goggles and gloves.", "محلول خورنده — از عینک و دستکش استفاده کنید.")],
  funFact: loc("A dilute solution of hydrogen chloride in water is called hydrochloric acid.", "محلول رقیق هیدروژن کلرید در آب را اسید کلریدریک می‌نامند.") });
addCompound({ en: "Phosphoric acid", fa: "فسفریک اسید", smiles: "OP(=O)(O)O", category: "acid",
  properties: { state: loc("Colorless syrupy liquid", "مایع بی‌رنگ شربتی") },
  uses: [loc("Soft drinks, rust removers and fertilisers", "نوشابه، زنگ‌زدا و کود")],
  hazards: [loc("Irritating to skin and eyes in concentrated form.", "در شکل غلیظ پوست و چشم را تحریک می‌کند.")],
  funFact: loc("The sharp tang of cola drinks comes partly from phosphoric acid.", "طعم تند نوشابه‌های کولا تا حدی از فسفریک اسید است.") });
addCompound({ en: "Carbonic acid", fa: "کربنیک اسید", smiles: "OC(=O)O", category: "acid",
  properties: { state: loc("Exists only in water solution", "فقط در محلول آبی وجود دارد") },
  uses: [loc("Fizzy drinks and the weak acid in rain and blood", "نوشابه‌های گازدار و اسید ضعیف باران و خون")],
  funFact: loc("Carbon dioxide dissolved in water forms weak carbonic acid — that is what makes rain slightly acidic.", "کربن دی‌اکسید حل‌شده در آب کربنیک اسید ضعیف می‌سازد — باران را کمی اسیدی می‌کند.") });
addCompound({ en: "Hydrofluoric acid", fa: "هیدروفلوئوریک اسید", formula: "HF", category: "acid",
  uses: [loc("Etching glass and cleaning metal in controlled industry", "حکاکی شیشه و تمیز کردن فلز در صنایع کنترل‌شده")],
  hazards: [loc("Very dangerous — etches glass and burns skin deeply.", "بسیار خطرناک — شیشه را می‌خورد و پوست را عمیق می‌سوزاند.")],
  funFact: loc("Hydrofluoric acid is the only common acid that dissolves glass.", "هیدروفلوئوریک اسید تنها اسید رایجی است که شیشه را حل می‌کند.") });
addCompound({ en: "Acetic acid", fa: "استیک اسید", smiles: "CC(=O)O", category: "acid",
  properties: { state: loc("Colorless liquid with sharp vinegar smell", "مایع بی‌رنگ با بوی تند سرکه"), boiling: loc("118 °C", "۱۱۸ درجه سانتی‌گراد") },
  uses: [loc("Vinegar, food preservative and plastics", "سرکه، نگه‌دارنده غذا و پلاستیک")],
  hazards: [loc("Concentrated acid irritates skin and eyes; household vinegar is dilute.", "اسید غلیظ پوست و چشم را تحریک می‌کند؛ سرکه خانگی رقیق است.")],
  funFact: loc("Acetic acid gives vinegar its sour taste.", "استیک اسید طعم ترش سرکه را می‌سازد.") });
addCompound({ en: "Formic acid", fa: "فرمیک اسید", smiles: "OC=O", category: "acid",
  properties: { state: loc("Colorless pungent liquid", "مایع بی‌رنگ با بوی تند") },
  uses: [loc("Leather treatment and preserving feed", "پرداخت چرم و نگهداری خوراک دام")],
  hazards: [loc("Corrosive and irritating to skin.", "خورنده و محرک پوست.")],
  funFact: loc("Ants and nettles use formic acid as a defense.", "مورچه‌ها و گزنه‌ها از فرمیک اسید برای دفاع استفاده می‌کنند.") });
addCompound({ en: "Citric acid", fa: "سیتریک اسید", formula: "C6H8O7", category: "acid",
  properties: { state: loc("White crystalline solid", "جامد بلوری سفید") },
  uses: [loc("Fizzy sweets, cleaning and preserving fruit", "شیرینی‌های گازدار، تمیزکننده و نگه‌دارنده میوه")],
  funFact: loc("Citric acid gives lemons and oranges their tartness.", "سیتریک اسید ترشی لیمو و پرتقال را می‌سازد.") });
addCompound({ en: "Lactic acid", fa: "لاکتیک اسید", smiles: "CC(O)C(=O)O", category: "acid",
  properties: { state: loc("Colorless syrupy liquid", "مایع بی‌رنگ شربتی") },
  uses: [loc("Yogurt, pickles and skin care", "ماست، ترشی و مراقبت از پوست")],
  funFact: loc("Yogurt turns sour because bacteria make lactic acid from milk sugar.", "ماست ترش می‌شود چون باکتری‌ها از قند شیر لاکتیک اسید می‌سازند.") });
addCompound({ en: "Sodium hydroxide", fa: "سدیم هیدروکسید", formula: "NaOH", category: "base",
  properties: { state: loc("White solid that dissolves in water", "جامد سفید که در آب حل می‌شود") },
  uses: [loc("Soap making, drain cleaners and paper making", "صابون‌سازی، بازکننده لوله و کاغذسازی")],
  hazards: [loc("Strongly caustic — causes severe skin burns.", "به‌شدت سوزاننده — سوختگی شدید پوست ایجاد می‌کند.")],
  funFact: loc("Sodium hydroxide is also called caustic soda.", "سدیم هیدروکسید را سود سوزآور هم می‌نامند.") });
addCompound({ en: "Potassium hydroxide", fa: "پتاسیم هیدروکسید", formula: "KOH", category: "base",
  properties: { state: loc("White deliquescent solid", "جامد سفید جذب‌کننده رطوبت") },
  uses: [loc("Liquid soap and alkaline batteries", "صابون مایع و باتری‌های قلیایی")],
  hazards: [loc("Strongly caustic — wear gloves and goggles.", "به‌شدت سوزاننده — دستکش و عینک بپوشید.")],
  funFact: loc("Potassium hydroxide is called caustic potash.", "پتاسیم هیدروکسید را پتاس سوزآور می‌نامند.") });

// --- Organic & biomolecules ---
addCompound({ en: "Ethanol", fa: "اتانول", smiles: "CCO", category: "organic",
  properties: { state: loc("Colorless liquid", "مایع بی‌رنگ"), boiling: loc("78 °C", "۷۸ درجه سانتی‌گراد") },
  uses: [loc("Hand sanitiser, fuel and solvent", "ضدعفونی‌کننده دست، سوخت و حلال")],
  hazards: [loc("Flammable; drinking large amounts is toxic.", "قابل اشتعال؛ نوشیدن مقدار زیاد آن سمی است.")],
  funFact: loc("Ethanol is the alcohol in fermentation and hand sanitisers.", "اتانول الکل تخمیر و ضدعفونی‌کننده‌های دست است.") });
addCompound({ en: "Acetone", fa: "استون", smiles: "CC(=O)C", category: "organic",
  properties: { state: loc("Colorless volatile liquid", "مایع بی‌رنگ فرار") },
  uses: [loc("Nail polish remover and paint thinner", "پاک‌کننده لاک ناخن و رقیق‌کننده رنگ")],
  hazards: [loc("Highly flammable — keep away from sparks.", "به‌شدت قابل اشتعال — از جرقه دور نگه دارید.")],
  funFact: loc("Acetone evaporates quickly, which helps it carry away nail polish.", "استون سریع تبخیر می‌شود و به همین دلیل لاک را پاک می‌کند.") });
addCompound({ en: "Formaldehyde", fa: "فرمالدهید", smiles: "C=O", category: "organic",
  hazards: [loc("Toxic and irritating gas; strong solutions are corrosive.", "گاز سمی و محرک؛ محلول غلیظ خورنده است.")],
  uses: [loc("Making resins and preserving biological specimens", "ساخت رزین و نگهداری نمونه‌های زیستی")],
  funFact: loc("Formaldehyde is the simplest aldehyde — one carbon, two hydrogens and an oxygen.", "فرمالدهید ساده‌ترین آلدهید است — یک کربن، دو هیدروژن و یک اکسیژن.") });
addCompound({ en: "Benzene", fa: "بنزن", smiles: "C1=CC=CC=C1", category: "aromatic",
  properties: { state: loc("Colorless liquid with sweet smell", "مایع بی‌رنگ با بوی شیرین"), boiling: loc("80 °C", "۸۰ درجه سانتی‌گراد") },
  uses: [loc("Industrial precursor for plastics and resins (closed systems only)", "پیش‌ماده صنعتی پلاستیک و رزین (فقط سیستم بسته)")],
  hazards: [loc("Carcinogenic — never use indoors.", "سرطان‌زا — هرگز در محیط بسته استفاده نکنید.")],
  funFact: loc("Benzene has a flat hexagonal ring of six carbons.", "بنزن یک حلقه شش‌گوش مسطح از شش کربن دارد.") });
addCompound({ en: "Toluene", fa: "تولوئن", smiles: "CC1=CC=CC=C1", category: "aromatic",
  properties: { state: loc("Colorless liquid", "مایع بی‌رنگ") },
  uses: [loc("Paint thinner and making plastics", "رقیق‌کننده رنگ و ساخت پلاستیک")],
  hazards: [loc("Flammable and harmful if inhaled.", "قابل اشتعال و در صورت تنفس مضر است.")],
  funFact: loc("Toluene is a benzene ring with one methyl group attached.", "تولوئن یک حلقه بنزن با یک گروه متیل است.") });
addCompound({ en: "Phenol", fa: "فنل", smiles: "OC1=CC=CC=C1", category: "aromatic",
  properties: { state: loc("Colorless crystals turning pink in air", "بلور بی‌رنگ که در هوا صورتی می‌شود") },
  uses: [loc("Antiseptics, plastics and resins", "ضدعفونی‌کننده، پلاستیک و رزین")],
  hazards: [loc("Corrosive to skin and toxic if swallowed.", "خورنده پوست و در صورت بلع سمی است.")],
  funFact: loc("Phenol was once used as a surgical antiseptic.", "فنل زمانی به عنوان ضدعفونی‌کننده جراحی استفاده می‌شد.") });
addCompound({ en: "Benzoic acid", fa: "بنزوئیک اسید", smiles: "OC(=O)C1=CC=CC=C1", category: "acid",
  uses: [loc("Food preservative and making dyes", "نگه‌دارنده غذا و ساخت رنگ")],
  funFact: loc("Benzoic acid occurs naturally in many berries and is used as a preservative.", "بنزوئیک اسید به‌طور طبیعی در بسیاری از توت‌ها وجود دارد و به عنوان نگه‌دارنده استفاده می‌شود.") });
addCompound({ en: "Glucose", fa: "گلوکز", smiles: "OCC(O)C(O)C(O)C(O)C=O", category: "biomolecule",
  properties: { state: loc("White crystalline solid", "جامد بلوری سفید") },
  uses: [loc("Main energy sugar in cells and food", "قند اصلی انرژی در سلول‌ها و غذا")],
  funFact: loc("Glucose is the sugar cells burn for energy.", "گلوکز قندی است که سلول‌ها برای انرژی می‌سوزانند.") });
addCompound({ en: "Sucrose", fa: "ساکارز", formula: "C12H22O11", category: "biomolecule",
  properties: { state: loc("White crystalline solid (table sugar)", "جامد بلوری سفید (شکر خوراکی)") },
  uses: [loc("Sweetening food and baking", "شیرین کردن غذا و شیرینی‌پزی")],
  funFact: loc("Sucrose is made of one glucose unit joined to one fructose unit.", "ساکارز از یک واحد گلوکز و یک واحد فروکتوز ساخته شده است.") });
addCompound({ en: "Aspirin", fa: "آسپیرین", formula: "C9H8O4", category: "biomolecule",
  uses: [loc("Pain relief and fever reduction (take as directed)", "تسکین درد و پایین‌آوردن تب (طبق دستور مصرف کنید)")],
  hazards: [loc("Medicine — follow a doctor's or label's directions.", "دارو — طبق دستور پزشک یا برچسب مصرف کنید.")],
  funFact: loc("Aspirin comes from a compound once found in willow bark.", "آسپیرین از ترکیبی می‌آید که زمانی در پوست بید پیدا می‌شد.") });
addCompound({ en: "Caffeine", fa: "کافئین", smiles: "CN1C=NC2=C1C(=O)N(C)C(=O)N2C", formula: "C8H10N4O2", category: "biomolecule",
  uses: [loc("Natural stimulant in coffee, tea and cocoa", "محرک طبیعی در قهوه، چای و کاکائو")],
  hazards: [loc("Large doses cause jitters and trouble sleeping.", "دوز زیاد باعث بی‌قراری و بی‌خوابی می‌شود.")],
  funFact: loc("Caffeine is the wake-up molecule in coffee and tea.", "کافئین مولکول بیدارکننده قهوه و چای است.") });
addCompound({ en: "Vitamin C", fa: "ویتامین ث", formula: "C6H8O6", category: "biomolecule",
  uses: [loc("Immune support and healthy skin (from fruits)", "پشتیبانی ایمنی و پوست سالم (از میوه‌ها)")],
  funFact: loc("Vitamin C helps the body build healthy collagen.", "ویتامین ث به بدن برای ساخت کلاژن سالم کمک می‌کند.") });
addCompound({ en: "Glycine", fa: "گلیسین", smiles: "NCC(=O)O", category: "biomolecule",
  uses: [loc("Building block of proteins; the simplest amino acid", "واحد ساخت پروتئین‌ها؛ ساده‌ترین آمینواسید")],
  funFact: loc("Glycine is the only amino acid with no side chain beyond hydrogen.", "گلیسین تنها آمینواسیدی است که زنجیره جانبی‌اش فقط یک هیدروژن است.") });
addCompound({ en: "Alanine", fa: "آلانین", smiles: "CC(N)C(=O)O", category: "biomolecule",
  uses: [loc("Protein building block used by muscle and liver", "واحد ساخت پروتئین مورد استفاده عضله و کبد")],
  funFact: loc("Alanine has a small methyl side chain.", "آلانین یک زنجیره جانبی متیل کوچک دارد.") });
addCompound({ en: "Cysteine", fa: "سیستئین", smiles: "SCC(N)C(=O)O", category: "biomolecule",
  uses: [loc("Helps proteins hold their 3D shape with sulfur bridges", "به پروتئین‌ها کمک می‌کند با پل‌های گوگردی شکل سه‌بعدی بگیرند")],
  funFact: loc("Cysteine contains sulfur, which is why some hair smells when burned.", "سیستئین گوگرد دارد و به همین دلیل بوی سوختن مو بلند می‌شود.") });
addCompound({ en: "Glutamic acid", fa: "گلوتامیک اسید", smiles: "OC(=O)CCC(N)C(=O)O", category: "biomolecule",
  uses: [loc("Protein building block and flavor enhancer (as a salt)", "واحد ساخت پروتئین و تقویت‌کننده طعم (به شکل نمک)")],
  funFact: loc("Glutamate gives tomatoes and cheese their savory taste.", "گلوتامات طعم خوش‌مزه گوجه و پنیر را می‌سازد.") });

// --- Ionic salts & everyday substances ---
addCompound({ en: "Sodium chloride", fa: "سدیم کلرید", formula: "NaCl", category: "ionic-salt",
  properties: { state: loc("White crystalline solid", "جامد بلوری سفید"), melting: loc("801 °C", "۸۰۱ درجه سانتی‌گراد") },
  uses: [loc("Table salt, seasoning and food preservation", "نمک خوراکی، چاشنی و نگهداری غذا")],
  funFact: loc("Table salt is an ionic crystal of sodium and chloride.", "نمک خوراکی بلور یونی سدیم و کلرید است.") });
addCompound({ en: "Baking soda", fa: "جوش شیرین", formula: "NaHCO3", category: "ionic-salt",
  uses: [loc("Baking, deodorising and gentle cleanup", "شیرینی‌پزی، خوشبوکننده و تمیزکاری ملایم")],
  funFact: loc("Baking soda releases bubbles when it meets acid — that is how pancakes rise.", "جوش شیرین با اسید حباب آزاد می‌کند — پنکیک این‌طور پف می‌کند.") });
addCompound({ en: "Washing soda", fa: "کربنات سدیم", formula: "Na2CO3", category: "ionic-salt",
  uses: [loc("Glass making and water softening", "شیشه‌سازی و نرم کردن آب")],
  funFact: loc("Washing soda feels slippery in water because it is alkaline.", "کربنات سدیم در آب لیز است چون قلیایی است.") });
addCompound({ en: "Bleach", fa: "سفیدکننده", formula: "NaClO", category: "ionic-salt",
  uses: [loc("Laundry whitening and disinfecting hard surfaces", "سفید کردن لباس و ضدعفونی سطوح سخت")],
  hazards: [loc("Never mix with acids or ammonia — toxic gases form.", "هرگز با اسید یا آمونیاک مخلوط نکنید — گاز سمی تشکیل می‌شود.")],
  funFact: loc("Household bleach oxidises stains and kills many germs.", "سفیدکننده خانگی لکه‌ها را اکسید می‌کند و بسیاری از میکروب‌ها را از بین می‌برد.") });
addCompound({ en: "Calcium carbonate", fa: "کلسیم کربنات", formula: "CaCO3", category: "ionic-salt",
  properties: { state: loc("White solid (chalk, limestone)", "جامد سفید (گچ، سنگ آهک)") },
  uses: [loc("Chalk, cement, antacids and limestone buildings", "گچ، سیمان، آنتی‌اسید و ساختمان‌های سنگی")],
  funFact: loc("Sea shells and limestone are mostly calcium carbonate.", "صدف‌های دریایی و سنگ آهک بیشتر کلسیم کربنات هستند.") });
addCompound({ en: "Calcium oxide", fa: "کلسیم اکسید", formula: "CaO", category: "oxide",
  uses: [loc("Making mortar, steel and drying gases", "ساخت ملات، فولاد و خشک کردن گازها")],
  hazards: [loc("Reacts with water releasing lots of heat.", "با آب واکنش می‌دهد و گرمای زیادی آزاد می‌کند.")],
  funFact: loc("Quicklime glows when water is added because the reaction is so exothermic.", "آهک زنده با افزودن آب می‌درخشد چون واکنش بسیار گرمازاست.") });
addCompound({ en: "Slaked lime", fa: "آهک هیدراته", formula: "Ca(OH)2", category: "base",
  uses: [loc("Mortar, plaster and adjusting soil acidity", "ملات، گچ‌کاری و تنظیم اسیدیته خاک")],
  funFact: loc("Slaked lime is used to make mortar and adjust soil acidity.", "آهک هیدراته برای ساختن ملات و تنظیم اسیدیته خاک استفاده می‌شود.") });
addCompound({ en: "Calcium sulfate", fa: "کلسیم سولفات", formula: "CaSO4", category: "ionic-salt",
  uses: [loc("Plasterboard, plaster casts, cement and drying agents", "دیوار گچی، گچ پزشکی، سیمان و خشک‌کننده")],
  funFact: loc("Mineral gypsum is the dihydrate CaSO4·2H2O; the anhydrous form here is used in plaster and cement.", "کانی گچ همان دی‌هیدرات CaSO4·2H2O است؛ شکل بی‌آب اینجا در گچ‌کاری و سیمان استفاده می‌شود.") });
addCompound({ en: "Magnesium sulfate", fa: "منیزیم سولفات", formula: "MgSO4", category: "ionic-salt",
  uses: [loc("Drying agent and magnesium salts; Epsom salt is the heptahydrate MgSO4·7H2O", "خشک‌کننده و نمک‌های منیزیم؛ نمک اپسوم همان هپتاهیدرات MgSO4·7H2O است")],
  funFact: loc("Epsom salt is the heptahydrate MgSO4·7H2O; anhydrous MgSO4 is a lab drying agent.", "نمک اپسوم همان هپتاهیدرات MgSO4·7H2O است؛ MgSO4 بی‌آب خشک‌کننده آزمایشگاهی است.") });
addCompound({ en: "Copper sulfate", fa: "مس سولفات", formula: "CuSO4", category: "ionic-salt",
  properties: { state: loc("Bright blue crystals when hydrated", "بلور آبی روشن وقتی آبدار است") },
  uses: [loc("Swimming pool algae control and crystal growing", "کنترل جلبک استخر و رشد بلور")],
  hazards: [loc("Harmful if swallowed and toxic to aquatic life.", "در صورت بلع مضر و برای آبزیان سمی است.")],
  funFact: loc("Copper sulfate is bright blue when hydrated and white when dry.", "سولفات مس وقتی آبدار است آبی روشن و وقتی خشک است سفید است.") });
addCompound({ en: "Potassium nitrate", fa: "پتاسیم نیترات", formula: "KNO3", category: "ionic-salt",
  uses: [loc("Fertilisers and some fireworks", "کود و برخی آتش‌بازی‌ها")],
  hazards: [loc("Strong oxidiser — keep away from heat and fuels.", "اکسیدکننده قوی — از گرما و سوخت دور نگه دارید.")],
  funFact: loc("Potassium nitrate is an oxidiser used in fertilisers and fireworks.", "پتاسیم نیترات اکسیدکننده‌ای است که در کود و آتش‌بازی استفاده می‌شود.") });
addCompound({ en: "Ammonium nitrate", fa: "آمونیوم نیترات", formula: "NH4NO3", category: "ionic-salt",
  uses: [loc("Nitrogen fertiliser", "کود نیتروژنی")],
  hazards: [loc("Oxidiser that can explode if heated or contaminated — handle safely.", "اکسیدکننده‌ای که با گرما یا آلودگی می‌تواند منفجر شود — ایمن نگه دارید.")],
  funFact: loc("A common nitrogen fertiliser that must be stored and handled safely.", "کود نیتروژنی رایجی که باید ایمن نگهداری و استفاده شود.") });
addCompound({ en: "Potassium permanganate", fa: "پتاسیم پرمنگنات", formula: "KMnO4", category: "ionic-salt",
  properties: { state: loc("Deep purple crystals", "بلور بنفش تیره") },
  uses: [loc("Water treatment and teaching oxidation reactions", "تصفیه آب و آموزش واکنش‌های اکسایش")],
  hazards: [loc("Strong oxidiser; stains skin and clothes brown.", "اکسیدکننده قوی؛ پوست و لباس را قهوه‌ای می‌کند.")],
  funFact: loc("Potassium permanganate is a deep purple oxidising crystal.", "پتاسیم پرمنگنات بلور اکسیدکننده بنفش تیره است.") });
addCompound({ en: "Silver nitrate", fa: "نقره نیترات", formula: "AgNO3", category: "ionic-salt",
  uses: [loc("Testing for halide ions and classic photography", "آزمایش یون‌های هالید و عکاسی کلاسیک")],
  hazards: [loc("Stains skin and can burn; light-sensitive.", "پوست را لکه‌دار می‌کند و می‌تواند بسوزاند؛ حساس به نور.")],
  funFact: loc("Silver nitrate darkens in light and tests for chloride ions.", "نقره نیترات در نور تیره می‌شود و برای آزمایش یون کلرید است.") });
addCompound({ en: "Iron(III) oxide", fa: "آهن(III) اکسید", formula: "Fe2O3", category: "oxide",
  properties: { state: loc("Red-brown solid (rust)", "جامد قهوه‌ای مایل به قرمز (زنگ)") },
  uses: [loc("Rust pigment and polishing powders", "رنگ زنگ و پودر پرداخت")],
  funFact: loc("Rust on iron is mainly hydrated iron(III) oxide.", "زنگ آهن بیشتر آهن(III) اکسید آبدار است.") });
addCompound({ en: "Titanium dioxide", fa: "تیتانیوم دی‌اکسید", formula: "TiO2", category: "oxide",
  uses: [loc("White pigment in paints, sunscreen and paper", "رنگدانه سفید در رنگ، ضدآفتاب و کاغذ")],
  funFact: loc("Titanium dioxide is one of the brightest white pigments ever made.", "تیتانیوم دی‌اکسید یکی از روشن‌ترین رنگدانه‌های سفید ساخته‌شده است.") });
addCompound({ en: "Silicon dioxide", fa: "سیلیسیم دی‌اکسید", formula: "SiO2", category: "oxide",
  properties: { state: loc("Hard glassy solid (sand, quartz)", "جامد سخت شیشه‌ای (ماسه، کوارتز)") },
  uses: [loc("Glass making, sand and electronics", "شیشه‌سازی، ماسه و الکترونیک")],
  funFact: loc("Ordinary sand is mostly silicon dioxide.", "ماسه معمولی بیشتر سیلیسیم دی‌اکسید است.") });
addCompound({ en: "Magnesium oxide", fa: "منیزیم اکسید", formula: "MgO", category: "oxide",
  uses: [loc("Heat-resistant bricks and antacids", "آجرهای مقاوم به حرارت و آنتی‌اسید")],
  funFact: loc("Magnesium oxide has a very high melting point and is used in furnace linings.", "منیزیم اکسید نقطه ذوب بسیار بالایی دارد و در آستر کوره‌ها استفاده می‌شود.") });


// --- Common isomers & extra curated molecules (Stage 33) ---
addCompound({ en: "Dimethyl ether", fa: "دی‌متیل اتر", smiles: "COC", category: "organic",
  properties: { state: loc("Colorless gas at room temperature", "گاز بی‌رنگ در دمای اتاق"), boiling: loc("-24 °C", "منفی ۲۴ درجه سانتی‌گراد") },
  uses: [loc("Aerosol propellant and refrigerant (industrial grades)", "پیشرانه افشانه و مبرد (گرید صنعتی)")],
  hazards: [loc("Highly flammable gas — keep away from flames and sparks.", "گاز به‌شدت قابل اشتعال — از شعله و جرقه دور نگه دارید.")],
  funFact: loc("Dimethyl ether is a structural isomer of ethanol: same C2H6O formula, different bonds and boiling point.", "دی‌متیل اتر یک ایزومر ساختاری اتانول است: فرمول C2H6O یکی است اما پیوندها و نقطه جوش متفاوت‌اند.") });
addCompound({ en: "Methyl formate", fa: "متیل فرمات", smiles: "COC=O", category: "organic",
  properties: { state: loc("Colorless liquid", "مایع بی‌رنگ"), boiling: loc("32 °C", "۳۲ درجه سانتی‌گراد") },
  uses: [loc("Solvent and intermediate for some industrial chemicals", "حلال و واسطه برای برخی مواد شیمیایی صنعتی")],
  hazards: [loc("Flammable and irritating to eyes and lungs.", "قابل اشتعال و محرک چشم و ریه است.")],
  funFact: loc("Methyl formate shares the C2H4O2 formula with acetic acid but is a different structure.", "متیل فرمات فرمول C2H4O2 مشترک با استیک اسید دارد اما ساختارش متفاوت است.") });
addCompound({ en: "Fructose", fa: "فروکتوز", smiles: "OCC(=O)C(O)C(O)C(O)CO", category: "biomolecule",
  properties: { state: loc("White crystalline solid", "جامد بلوری سفید") },
  uses: [loc("Fruit sugar and sweetener in foods", "قند میوه و شیرین‌کننده در غذاها")],
  funFact: loc("Fructose is an isomer of glucose — same C6H12O6 formula, different carbonyl position.", "فروکتوز ایزومر گلوکز است — فرمول C6H12O6 یکی است اما جای گروه کربنیل تفاوت دارد.") });


// --- Stage 44 — hand-curated additions for organic basics, salts and solubility ---
addCompound({ en: "Methanol", fa: "متانول", smiles: "CO", category: "organic",
  properties: { state: loc("Colorless liquid", "مایع بی‌رنگ"), boiling: loc("65 °C", "۶۵ درجه سانتی‌گراد") },
  uses: [loc("Fuel, solvent and feedstock for making other chemicals", "سوخت، حلال و خوراک ساخت مواد شیمیایی دیگر")],
  hazards: [loc("Toxic if swallowed or inhaled — never drink it.", "در صورت بلع یا تنفس سمی است — هرگز ننوشید.")],
  funFact: loc("Methanol is the simplest alcohol: one carbon carrying an OH group.", "متانول ساده‌ترین الکل است: یک کربن که یک گروه OH دارد."), sourceNote: COMPOUND_SOURCE_STANDARD });
addCompound({ en: "Ethene", fa: "اتن", smiles: "C=C", category: "organic",
  properties: { state: loc("Colorless gas", "گاز بی‌رنگ"), boiling: loc("-104 °C", "منفی ۱۰۴ درجه سانتی‌گراد") },
  uses: [loc("Making plastics such as polyethylene and ripening fruit", "ساخت پلاستیک‌هایی مثل پلی‌اتیلن و رسیدن میوه")],
  hazards: [loc("Highly flammable gas — keep sparks away.", "گاز به‌شدت قابل اشتعال — از جرقه دور نگه دارید.")],
  funFact: loc("Ethene has a carbon–carbon double bond, the signature of alkenes.", "اتن یک پیوند دوگانه کربن–کربن دارد؛ نشانه گروه آلکن‌ها."), sourceNote: COMPOUND_SOURCE_STANDARD });
addCompound({ en: "Ethyne", fa: "اتین", smiles: "C#C", category: "organic",
  properties: { state: loc("Colorless gas", "گاز بی‌رنگ"), boiling: loc("-84 °C", "منفی ۸۴ درجه سانتی‌گراد") },
  uses: [loc("Welding torches (with oxygen) and chemical synthesis", "مشعل جوشکاری (با اکسیژن) و سنتز شیمیایی")],
  hazards: [loc("Extremely flammable and can decompose under pressure — lab-only handling.", "به‌شدت قابل اشتعال است و می‌تواند تحت فشار تجزیه شود — فقط در آزمایشگاه.")],
  funFact: loc("Ethyne (acetylene) has a triple carbon–carbon bond, the signature of alkynes.", "اتین (استیلن) یک پیوند سه‌گانه کربن–کربن دارد؛ نشانه گروه آلکین‌ها."), sourceNote: COMPOUND_SOURCE_STANDARD });
addCompound({ en: "Sodium acetate", fa: "سدیم استات", formula: "C2H3NaO2", category: "ionic-salt",
  uses: [loc("Hand warmers, buffers and food preservative", "گرم‌کننده دست، بافر و نگهدارنده غذا")],
  funFact: loc("Sodium acetate can form supersaturated solutions that crystallise suddenly — the classic hot-ice demo.", "سدیم استات محلول فوق‌اشباع می‌سازد که ناگهان متلور می‌شود — نمایش کلاسیک یخ داغ."), sourceNote: COMPOUND_SOURCE_STANDARD });
addCompound({ en: "Calcium chloride", fa: "کلسیم کلرید", formula: "CaCl2", category: "ionic-salt",
  uses: [loc("Road de-icing, drying agent and calcium supply", "یخ‌زدایی جاده، خشک‌کننده و منبع کلسیم")],
  hazards: [loc("Dissolves with strong heat release — keep away from skin and eyes.", "با آزادسازی گرمای زیاد حل می‌شود — از پوست و چشم دور نگه دارید.")],
  funFact: loc("Calcium chloride attracts water so strongly that it is used as a drying agent.", "کلسیم کلرید آب را چنان محکم جذب می‌کند که به عنوان خشک‌کننده استفاده می‌شود."), sourceNote: COMPOUND_SOURCE_STANDARD });
addCompound({ en: "Potassium chloride", fa: "پتاسیم کلرید", formula: "KCl", category: "ionic-salt",
  uses: [loc("Fertilisers, salt substitutes and medical potassium", "کود، جایگزین نمک و پتاسیم پزشکی")],
  funFact: loc("Potassium chloride tastes salty but contains no sodium.", "پتاسیم کلرید شور است اما سدیم ندارد."), sourceNote: COMPOUND_SOURCE_STANDARD });
addCompound({ en: "Ammonium chloride", fa: "آمونیوم کلرید", formula: "NH4Cl", category: "ionic-salt",
  uses: [loc("Soldering flux, batteries and cough medicines", "گل‌جوش، باتری و داروهای سرفه")],
  funFact: loc("Ammonium chloride makes thick white smoke when ammonia meets hydrogen chloride.", "آمونیوم کلرید وقتی آمونیاک با هیدروژن کلرید روبه‌رو شود دود سفید غلیظ می‌سازد."), sourceNote: COMPOUND_SOURCE_STANDARD });
addCompound({ en: "Copper(II) oxide", fa: "مس(II) اکسید", formula: "CuO", category: "oxide",
  properties: { state: loc("Black solid", "جامد سیاه") },
  uses: [loc("Teaching reduction reactions and ceramic pigments", "آموزش واکنش‌های کاهش و رنگدانه سفال")],
  hazards: [loc("Harmful if swallowed; avoid inhaling dust.", "در صورت بلع مضر است؛ از تنفس گرد آن پرهیز کنید.")],
  funFact: loc("Black copper oxide turns into shiny red copper when hydrogen removes its oxygen.", "مس اکسید سیاه وقتی هیدروژن اکسیژنش را بردارد به مس قرمز براق تبدیل می‌شود."), sourceNote: COMPOUND_SOURCE_STANDARD });
addCompound({ en: "Aluminium oxide", fa: "آلومینیوم اکسید", formula: "Al2O3", category: "oxide",
  properties: { state: loc("White solid (corundum)", "جامد سفید (کروندوم)") },
  uses: [loc("Abrasives, sapphire/ruby gemstones and protective coatings", "ساینده، سنگ یاقوت و یاقوت کبود و پوشش محافظ")],
  funFact: loc("Rubies and sapphires are aluminium oxide with tiny traces of other metals.", "یاقوت سرخ و آبی آلومینیوم اکسید با مقدار بسیار کمی فلز دیگر هستند."), sourceNote: COMPOUND_SOURCE_STANDARD });
addCompound({ en: "Iron(II) sulfate", fa: "آهن(II) سولفات", formula: "FeSO4", category: "ionic-salt",
  properties: { state: loc("Pale green crystals when hydrated", "بلور سبز کم‌رنگ وقتی آبدار است") },
  uses: [loc("Iron supplement, plant tonic and ink making", "مکمل آهن، تقویت‌کننده گیاه و ساخت جوهر")],
  funFact: loc("Iron(II) sulfate turns pale green in water and has been used as an iron supplement.", "آهن(II) سولفات در آب سبز کم‌رنگ می‌شود و به عنوان مکمل آهن استفاده شده است."), sourceNote: COMPOUND_SOURCE_STANDARD });
addCompound({ en: "Sodium sulfate", fa: "سدیم سولفات", formula: "Na2SO4", category: "ionic-salt",
  uses: [loc("Detergents, glass making and drying agents", "مواد شوینده، شیشه‌سازی و خشک‌کننده")],
  funFact: loc("Sodium sulfate is very soluble in water, which is why it stays in solution while barium sulfate settles.", "سدیم سولفات در آب خیلی محلول است؛ به همین دلیل در محلول می‌ماند در حالی که باریم سولفات ته‌نشین می‌شود."), sourceNote: COMPOUND_SOURCE_STANDARD });
addCompound({ en: "Barium sulfate", fa: "باریم سولفات", formula: "BaSO4", category: "ionic-salt",
  properties: { state: loc("White solid, practically insoluble in water", "جامد سفید، عملاً نامحلول در آب") },
  uses: [loc("X-ray contrast drink (medical grade) and white pigment", "نوشیدنی حاجب پرتو ایکس (درجه پزشکی) و رنگدانه سفید")],
  hazards: [loc("Soluble barium salts are toxic, but barium sulfate is used medically because it barely dissolves.", "نمک‌های محلول باریم سمی‌اند، اما باریم سولفات چون تقریباً حل نمی‌شود پزشکی استفاده می‌شود.")],
  funFact: loc("Barium sulfate is so insoluble that it passes through the body unchanged as an X-ray contrast.", "باریم سولفات چنان نامحلول است که بدون تغییر به عنوان ماده حاجب پرتو ایکس از بدن عبور می‌کند."), sourceNote: COMPOUND_SOURCE_STANDARD });

// --- Stage 65: hand-authored everyday & organic additions (curated, sources included) ---
addCompound({ en: "Propane", fa: "پروپان", smiles: "CCC", category: "organic",
  properties: { state: loc("Gas at room temperature", "گاز در دمای اتاق"), melting: loc("-188 °C", "منفی ۱۸۸ درجه"), boiling: loc("-42 °C", "منفی ۴۲ درجه") },
  uses: [loc("Camping stoves, barbecues and home heating", "کپسول گاز کوهنوردی، منقل و گرمایش خانه")],
  hazards: [loc("Flammable gas — store upright away from flames and heat.", "گاز قابل اشتعال — دور از شعله و گرما و به‌صورت ایستاده نگه دارید.")],
  funFact: loc("Propane is a three-carbon chain; the same family as methane and butane, just longer.", "پروپان زنجیره‌ای سه‌کربنه است؛ هم‌خانواده متان و بوتان، فقط بلندتر.") });
addCompound({ en: "Butane", fa: "بوتان", smiles: "CCCC", category: "organic",
  properties: { state: loc("Gas at room temperature (liquid under mild pressure)", "گاز در دمای اتاق (زیر فشار کم مایع)"), melting: loc("-138 °C", "منفی ۱۳۸ درجه"), boiling: loc("-1 °C", "منفی ۱ درجه") },
  uses: [loc("Pocket lighters and portable gas canisters", "فندک جیبی و قوطی‌های گاز قابل حمل")],
  hazards: [loc("Highly flammable and an asphyxiant in closed rooms.", "بسیار قابل اشتعال و در اتاق بسته خفه‌کننده است.")],
  funFact: loc("Butane's four-carbon chain bends easily, which is why it liquefies with only gentle pressure.", "زنجیره چهارکربنه بوتان راحت خم می‌شود؛ برای همین با فشار کم مایع می‌شود.") });
addCompound({ en: "Urea", fa: "اوره", smiles: "NC(=O)N", category: "biomolecule",
  properties: { state: loc("White crystalline solid", "جامد بلوری سفید"), melting: loc("133 °C", "۱۳۳ درجه") },
  uses: [loc("Nitrogen fertiliser and the main nitrogen waste in urine", "کود نیتروژنی و اصلی‌ترین پسماند نیتروژن در ادرار")],
  hazards: [loc("Low hazard; avoid inhaling dust.", "خطر کم؛ از استنشاق گرد و غبار پرهیز کنید.")],
  funFact: loc("Urea was the first organic compound made from inorganic starting materials in a lab (1828).", "اوره نخستین ترکیب آلی بود که در آزمایشگاه از مواد معدنی ساخته شد (۱۸۲۸).") });
addCompound({ en: "Glycerol", fa: "گلیسرول", smiles: "OCC(O)CO", category: "organic",
  properties: { state: loc("Thick, sweet liquid", "مایع غلیظ و شیرین"), boiling: loc("290 °C", "۲۹۰ درجه") },
  uses: [loc("Moisturisers, soap making and food sweetener", "مرطوب‌کننده‌ها، صابون‌سازی و شیرین‌کننده غذایی")],
  hazards: [loc("Low hazard; large amounts can cause stomach upset.", "خطر کم؛ مقدار زیاد ممکن است دل‌درد بدهد.")],
  funFact: loc("Soap and biodiesel both leave glycerol behind as a useful co-product.", "صابون و بیودیزل هر دو گلیسرول را به عنوان محصول همراه مفید باقی می‌گذارند.") });
addCompound({ en: "Ethylene glycol", fa: "اتیلن گلیکول", smiles: "OCCO", category: "organic",
  properties: { state: loc("Clear syrupy liquid", "مایع شفاف و شربت‌مانند"), boiling: loc("197 °C", "۱۹۷ درجه") },
  uses: [loc("Antifreeze for car radiators and cooling systems", "ضدیخ رادیاتور و سیستم‌های خنک‌کننده خودرو")],
  hazards: [loc("Toxic if swallowed — keep clearly labelled and away from children and pets.", "در صورت بلع سمی است — برچسب روشن بزنید و از کودکان و حیوانات دور نگه دارید.")],
  funFact: loc("Ethylene glycol lowers the freezing point of water, but it must never be confused with food liquids.", "اتیلن گلیکول نقطه انجماد آب را پایین می‌آورد، اما هرگز نباید با مایعات خوراکی اشتباه شود.") });
addCompound({ en: "Potassium iodide", fa: "پتاسیم یدید", formula: "KI", category: "ionic-salt",
  properties: { state: loc("White crystalline salt", "نمک بلوری سفید"), melting: loc("681 °C", "۶۸۱ درجه") },
  uses: [loc("Iodised salt, photographic film and medical thyroid care", "نمک یددار، فیلم عکاسی و مراقبت پزشکی تیروئید")],
  hazards: [loc("Low hazard in small amounts; large doses affect the thyroid.", "در مقدار کم خطر کم؛ دوز زیاد روی تیروئید اثر می‌گذارد.")],
  funFact: loc("Potassium iodide dissolves readily in water, releasing iodide ions that body cells need for thyroid hormones.", "پتاسیم یدید راحت در آب حل می‌شود و یون یدید آزاد می‌کند که سلول‌ها برای هورمون تیروئید لازم دارند.") });
addCompound({ en: "Sodium nitrate", fa: "سدیم نیترات", formula: "NaNO3", category: "ionic-salt",
  properties: { state: loc("White crystalline solid", "جامد بلوری سفید"), melting: loc("308 °C", "۳۰۸ درجه") },
  uses: [loc("Fertilisers, food preservative (cured meats) and heat-storage salts", "کودها، نگهدارنده غذایی (گوشت فرآوری‌شده) و نمک‌های ذخیره گرما")],
  hazards: [loc("Oxidiser — keep away from fuels; excessive nitrate harms waterways.", "اکسیدکننده است — از سوخت‌ها دور نگه دارید؛ نیترات زیاد به آب‌ها آسیب می‌زند.")],
  funFact: loc("Chilean desert deposits of sodium nitrate were mined for fertiliser before industrial ammonia synthesis.", "ذخایر بیابانی شیلی پیش از ساخت صنعتی آمونیاک برای کود استخراج می‌شد.") });
addCompound({ en: "Hydrogen bromide", fa: "هیدروژن برومید", formula: "HBr", category: "acid",
  properties: { state: loc("Colourless gas (dissolves to strong hydrobromic acid)", "گاز بی‌رنگ (در آب به اسید برومیدریک قوی تبدیل می‌شود)"), boiling: loc("-67 °C", "منفی ۶۷ درجه") },
  uses: [loc("Industrial synthesis of bromides and laboratory acid reagent", "سنتز صنعتی برومیدها و واکنشگر اسیدی آزمایشگاهی")],
  hazards: [loc("Corrosive and irritating gas — handle only in a fume hood.", "گاز خورنده و محرک — فقط در هود آزمایشگاه کار کنید.")],
  funFact: loc("Hydrogen bromide dissolves in water to make a strong acid that fully releases hydrogen ions.", "هیدروژن برومید در آب حل می‌شود و اسید قوی می‌سازد که یون هیدروژن را کامل آزاد می‌کند.") });
export const compounds: CompoundData[] = list;
export function compoundByFormula(formula: string): CompoundData | undefined {
  try { return formulaIndex.get(hillFormula(parseFormula(formula))); } catch { return undefined; }
}
export function compoundsByFormula(formula: string): CompoundData[] {
  try { return formulaMatchesIndex.get(hillFormula(parseFormula(formula))) ?? []; } catch { return []; }
}
export interface RecognitionResult { compound: CompoundData; match: "structure" | "formula"; formulaMatches?: CompoundData[]; }
export function recognizeCompound(graph: MoleculeGraph): RecognitionResult | null {
  if (graph.atoms.length === 0) return null;
  const exact = exactHashIndex.get(canonicalHash(graph));
  if (exact) return { compound: exact, match: "structure" };
  const formulaKey = formulaOfGraph(graph);
  const matches = formulaMatchesIndex.get(formulaKey) ?? [];
  const byFormula = formulaIndex.get(formulaKey) ?? matches[0];
  if (byFormula) return { compound: byFormula, match: "formula", ...(matches.length > 1 ? { formulaMatches: matches } : {}) };
  return null;
}
