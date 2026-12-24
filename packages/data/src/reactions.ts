import { balanceEquation } from "@atomia/chem";
import type { LocalizedText } from "./index";
const loc = (en: string, fa: string): LocalizedText => ({ en, fa });
type Effect = "bubbles" | "color" | "precipitate" | "flame" | "heat" | "smoke";
type HazardLevel = "none" | "low" | "medium" | "high";
export type ReactionCategory = "synthesis" | "decomposition" | "combustion" | "acid-base" | "precipitation" | "redox" | "displacement" | "gas-evolution";
export type EnergyDirection = "exothermic" | "endothermic" | "neutral";
const TYPE_CATEGORY: Record<string, ReactionCategory> = {
  combustion: "combustion", neutralization: "acid-base", "metal-acid": "displacement",
  "metal-oxygen": "redox", halogen: "synthesis", precipitation: "precipitation",
  displacement: "displacement", synthesis: "synthesis", decomposition: "decomposition",
  carbonate: "gas-evolution", redox: "redox", biological: "redox", organic: "synthesis"
};
const TYPE_ENERGY: Record<string, EnergyDirection> = {
  combustion: "exothermic", neutralization: "exothermic", "metal-acid": "exothermic",
  "metal-oxygen": "exothermic", halogen: "exothermic", precipitation: "neutral",
  displacement: "exothermic", synthesis: "exothermic", decomposition: "endothermic",
  carbonate: "exothermic", redox: "exothermic", biological: "exothermic", organic: "neutral"
};
export const REACTION_SOURCE: LocalizedText = loc(
  "Curated from standard school and general chemistry references; equation verified by Atomia's balancer.",
  "گردآوری‌شده از مراجع استاندارد شیمی مدرسه و عمومی؛ معادله با موازنه‌کننده اتومیا بررسی شده است."
);
interface ReactionOptions {
  type: string; name: LocalizedText; conditions?: LocalizedText; effects?: Effect[];
  hazardLevel?: HazardLevel; observations?: LocalizedText[]; explanation?: LocalizedText; safety?: LocalizedText;
  category?: ReactionCategory; energyDirection?: EnergyDirection;
}
const TYPE_PRESETS: Record<string, { conditions: LocalizedText; effects: Effect[]; hazardLevel: HazardLevel; observations: LocalizedText[]; explanation: LocalizedText; safety: LocalizedText; }> = {
  combustion: {
    conditions: loc("Ignite with a flame or spark in air", "در هوا با شعله یا جرقه مشتعل کنید"), effects: ["flame", "heat"], hazardLevel: "medium",
    observations: [loc("Heat and light are released", "گرما و نور آزاد می‌شود"), loc("A gas forms and rises", "گازی تشکیل می‌شود و بالا می‌رود")],
    explanation: loc("The fuel reacts with oxygen to make oxides, releasing stored energy.", "سوخت با اکسیژن واکنش می‌دهد و اکسید می‌سازد و انرژی ذخیره‌شده آزاد می‌شود."),
    safety: loc("Keep flames and sparks away from fuel containers.", "شعله و جرقه را از ظرف‌های سوخت دور نگه دارید.")
  },
  neutralization: {
    conditions: loc("Mix slowly at room temperature", "در دمای اتاق آهسته مخلوط کنید"), effects: ["heat", "color"], hazardLevel: "low",
    observations: [loc("The mixture warms up slightly", "مخلوط کمی گرم می‌شود"), loc("The acid and base cancel each other", "اسید و باز یکدیگر را خنثی می‌کنند")],
    explanation: loc("An acid gives a proton to a base, making a salt and water.", "اسید یک پروتون به باز می‌دهد و نمک و آب می‌سازد."),
    safety: loc("Wear eye protection and add strong acids slowly.", "از محافظ چشم استفاده کنید و اسیدهای قوی را آهسته اضافه کنید.")
  },
  "metal-acid": {
    conditions: loc("Add the metal to the acid at room temperature", "فلز را در دمای اتاق به اسید اضافه کنید"), effects: ["bubbles", "heat"], hazardLevel: "medium",
    observations: [loc("Bubbles of hydrogen gas rise", "حباب‌های گاز هیدروژن بالا می‌آیند"), loc("The metal slowly dissolves", "فلز آهسته حل می‌شود")],
    explanation: loc("The metal replaces hydrogen in the acid; hydrogen gas bubbles out.", "فلز جای هیدروژن را در اسید می‌گیرد و گاز هیدروژن خارج می‌شود."),
    safety: loc("Hydrogen is flammable — keep flames away.", "هیدروژن قابل اشتعال است — شعله را دور نگه دارید.")
  },
  "metal-oxygen": {
    conditions: loc("Heat the metal in air", "فلز را در هوا گرم کنید"), effects: ["heat", "color"], hazardLevel: "medium",
    observations: [loc("The shiny surface turns dull and changes colour", "سطح براق کدر می‌شود و رنگ عوض می‌کند")],
    explanation: loc("The metal combines with oxygen to form a metal oxide.", "فلز با اکسیژن ترکیب می‌شود و اکسید فلز می‌سازد."),
    safety: loc("Use tongs and goggles — hot metal burns.", "از انبر و عینک محافظ استفاده کنید — فلز داغ می‌سوزاند.")
  },
  halogen: {
    conditions: loc("Mix the metal with the halogen carefully", "فلز را با هالوژن با احتیاط مخلوط کنید"), effects: ["heat", "color"], hazardLevel: "medium",
    observations: [loc("A salt forms with a bright flash or steady glow", "نمکی با درخشش یا نور آرام تشکیل می‌شود")],
    explanation: loc("Metal atoms give electrons to halogen atoms, forming an ionic salt.", "اتم‌های فلز الکترون به اتم‌های هالوژن می‌دهند و نمک یونی می‌سازند."),
    safety: loc("Halogens are irritating — work in a fume hood.", "هالوژن‌ها محرک هستند — در هود آزمایشگاه کار کنید.")
  },
  precipitation: {
    conditions: loc("Mix the two clear solutions", "دو محلول شفاف را مخلوط کنید"), effects: ["precipitate", "color"], hazardLevel: "low",
    observations: [loc("A solid precipitate appears and settles", "رسوب جامد ظاهر می‌شود و ته‌نشین می‌شود"), loc("The solution turns cloudy", "محلول کدر می‌شود")],
    explanation: loc("Two soluble salts swap partners; one new salt is insoluble and falls out as a solid.", "دو نمک محلول شریک عوض می‌کنند؛ نمک جدید نامحلول است و به شکل جامد رسوب می‌کند."),
    safety: loc("Handle heavy-metal salts as hazardous waste.", "نمک‌های فلزات سنگین را به عنوان پسماند خطرناک دفع کنید.")
  },
  displacement: {
    conditions: loc("Place the metal in the salt solution", "فلز را در محلول نمک قرار دهید"), effects: ["color", "precipitate"], hazardLevel: "low",
    observations: [loc("The solution colour fades", "رنگ محلول کم‌رنگ می‌شود"), loc("A new metal coat forms on the surface", "پوشش فلزی جدیدی روی سطح تشکیل می‌شود")],
    explanation: loc("A more reactive metal pushes a less reactive metal out of its compound.", "فلز واکنش‌گرتر، فلز کم‌واکنش‌تر را از ترکیبش بیرون می‌راند."),
    safety: loc("Wear gloves and dispose of metal-salt waste properly.", "دستکش بپوشید و پسماند نمک فلزی را درست دفع کنید.")
  },
  synthesis: {
    conditions: loc("Heat gently or add a small spark if needed", "در صورت نیاز آهسته گرم کنید یا جرقه کوچکی بزنید"), effects: ["heat", "color"], hazardLevel: "low",
    observations: [loc("The reactants combine into one new substance", "واکنش‌دهنده‌ها به یک ماده جدید تبدیل می‌شوند")],
    explanation: loc("Two simpler substances join to form one new compound.", "دو ماده ساده‌تر با هم ترکیب می‌شوند و یک ترکیب جدید می‌سازند."),
    safety: loc("Heat gently and point test tubes away from people.", "آهسته گرم کنید و دهانه لوله آزمایش را از خود و دیگران دور بگیرید.")
  },
  decomposition: {
    conditions: loc("Heat strongly", "به‌شدت گرم کنید"), effects: ["heat", "bubbles"], hazardLevel: "low",
    observations: [loc("The compound breaks apart on heating", "ترکیب با گرما تجزیه می‌شود"), loc("A gas escapes", "گازی خارج می‌شود")],
    explanation: loc("Energy breaks the compound into simpler substances.", "انرژی ترکیب را به مواد ساده‌تر می‌شکند."),
    safety: loc("Use a heat-resistant tube and goggles.", "از لوله مقاوم به حرارت و عینک محافظ استفاده کنید.")
  },
  carbonate: {
    conditions: loc("Add acid to the carbonate", "اسید را به کربنات اضافه کنید"), effects: ["bubbles", "heat"], hazardLevel: "low",
    observations: [loc("Fizzing bubbles of carbon dioxide form", "حباب‌های گاز کربن دی‌اکسید تشکیل می‌شود")],
    explanation: loc("Acid reacts with carbonate to release carbon dioxide gas and water.", "اسید با کربنات واکنش می‌دهد و گاز کربن دی‌اکسید و آب آزاد می‌کند."),
    safety: loc("Add acid slowly to avoid splashing.", "اسید را آهسته اضافه کنید تا پاشیده نشود.")
  },
  redox: {
    conditions: loc("Heat the mixture", "مخلوط را گرم کنید"), effects: ["heat", "color"], hazardLevel: "medium",
    observations: [loc("Colours change as electrons move between substances", "با جابه‌جایی الکترون‌ها رنگ‌ها تغییر می‌کنند")],
    explanation: loc("One substance loses electrons while another gains them.", "یک ماده الکترون از دست می‌دهد و ماده دیگر آن را می‌گیرد."),
    safety: loc("Hot mixtures can spatter — use goggles and a shield.", "مخلوط‌های داغ می‌توانند بپاشند — از عینک و حائل استفاده کنید.")
  },
  biological: {
    conditions: loc("At body or room temperature with a helper", "در دمای بدن یا اتاق با کمک یک عامل کمکی"), effects: ["bubbles", "color"], hazardLevel: "none",
    observations: [loc("A smooth biological change happens", "تغییر زیستی نرمی رخ می‌دهد")],
    explanation: loc("Living systems use helpers such as enzymes to rearrange atoms efficiently.", "سیستم‌های زنده با کمک عواملی مثل آنزیم‌ها اتم‌ها را کارآمد بازآرایی می‌کنند."),
    safety: loc("Handle biological samples with normal hygiene.", "نمونه‌های زیستی را با بهداشت معمول نگه دارید.")
  },
  organic: {
    conditions: loc("Warm gently with a catalyst", "با کاتالیزور آهسته گرم کنید"), effects: ["heat", "color"], hazardLevel: "low",
    observations: [loc("A new organic product forms", "محصول آلی جدیدی تشکیل می‌شود")],
    explanation: loc("Organic molecules rearrange by breaking and making bonds.", "مولکول‌های آلی با شکستن و ساختن پیوندها بازآرایی می‌شوند."),
    safety: loc("Keep organic vapours away from flames.", "بخارهای آلی را از شعله دور نگه دارید.")
  }
};
export interface ReactionDataLike {
  id: string; name: LocalizedText; reactants: string[]; products: string[]; equation: string;
  conditions: LocalizedText; observations: LocalizedText[]; explanation: LocalizedText; safety: LocalizedText;
  hazardLevel: HazardLevel; effects: Effect[]; category: ReactionCategory; energyDirection: EnergyDirection;
  curation: "curated" | "template"; sourceNote: LocalizedText;
}
const list: ReactionDataLike[] = [];
const byReactantSet = new Map<string, ReactionDataLike[]>();
const byEquation = new Set<string>();
const idCounts = new Map<string, number>();
function slug(text: string): string { return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "reaction"; }
function addReaction(reactants: string[], products: string[], options: ReactionOptions): void {
  const preset = TYPE_PRESETS[options.type] ?? TYPE_PRESETS.synthesis;
  const sorted = [...reactants].sort().join("+");
  let balanced;
  try { balanced = balanceEquation(reactants, products); } catch { return; }
  if (byEquation.has(balanced.equation)) return;
  byEquation.add(balanced.equation);
  const baseId = slug(balanced.equation.replace(/→/g, "to"));
  const count = (idCounts.get(baseId) ?? 0) + 1;
  idCounts.set(baseId, count);
  const entry: ReactionDataLike = {
    id: count === 1 ? baseId : `${baseId}-${count}`, name: options.name, reactants, products, equation: balanced.equation,
    conditions: options.conditions ?? preset.conditions, observations: options.observations ?? preset.observations,
    explanation: options.explanation ?? preset.explanation, safety: options.safety ?? preset.safety,
    hazardLevel: options.hazardLevel ?? preset.hazardLevel, effects: options.effects ?? preset.effects,
    category: options.category ?? TYPE_CATEGORY[options.type] ?? "synthesis",
    energyDirection: options.energyDirection ?? TYPE_ENERGY[options.type] ?? "neutral",
    curation: "curated", sourceNote: REACTION_SOURCE
  };
  list.push(entry);
  const group = byReactantSet.get(sorted) ?? [];
  group.push(entry);
  byReactantSet.set(sorted, group);
}

// Combustion
addReaction(["H2", "O2"], ["H2O"], {
  type: "combustion", name: loc("Hydrogen burns in oxygen", "سوختن هیدروژن در اکسیژن"),
  hazardLevel: "high", effects: ["flame", "heat"],
  observations: [loc("A pale flame burns and water droplets fog a cold glass", "شعله کم‌رنگ می‌سوزد و قطرات آب شیشه سرد را بخارآلود می‌کند")],
  explanation: loc("Hydrogen and oxygen combine explosively to form water — the classic synthesis reaction.", "هیدروژن و اکسیژن با هم به‌شدت واکنش می‌دهند و آب می‌سازند — واکنش سنتز کلاسیک."),
  safety: loc("Hydrogen ignites very easily — keep well away from flames.", "هیدروژن خیلی راحت مشتعل می‌شود — از شعله دور نگه دارید.")
});
addReaction(["C", "O2"], ["CO2"], { type: "combustion", name: loc("Carbon burns in oxygen", "سوختن کربن در اکسیژن") });
addReaction(["CH4", "O2"], ["CO2", "H2O"], { type: "combustion", name: loc("Methane combustion", "سوختن متان"),
  observations: [loc("A clean blue flame gives off heat and water vapour", "شعله آبی تمیز گرما و بخار آب می‌دهد")] });
addReaction(["C3H8", "O2"], ["CO2", "H2O"], { type: "combustion", name: loc("Propane combustion", "سوختن پروپان") });
addReaction(["C2H6O", "O2"], ["CO2", "H2O"], { type: "combustion", name: loc("Ethanol combustion", "سوختن اتانول"),
  observations: [loc("A clear blue flame burns without soot", "شعله آبی روشن بدون دوده می‌سوزد")] });
addReaction(["S", "O2"], ["SO2"], { type: "combustion", name: loc("Sulfur burns in oxygen", "سوختن گوگرد در اکسیژن"),
  effects: ["flame", "smoke"], observations: [loc("A blue flame produces a choking gas", "شعله آبی گازی خفه‌کننده تولید می‌کند")] });
addReaction(["Mg", "O2"], ["MgO"], { type: "combustion", name: loc("Magnesium ribbon burns", "سوختن نوار منیزیم"),
  effects: ["flame", "heat"], observations: [loc("A brilliant white light shines and white ash forms", "نور سفید درخشانی می‌درخشد و خاکستر سفید می‌ماند")],
  safety: loc("Never look directly at burning magnesium — the light is intensely bright.", "هرگز مستقیم به منیزیم در حال سوختن نگاه نکنید — نور بسیار شدید است.") });
addReaction(["Fe", "O2"], ["Fe2O3"], { type: "combustion", name: loc("Iron rusts in oxygen", "زنگ زدن آهن در اکسیژن"),
  hazardLevel: "low", effects: ["heat", "color"], observations: [loc("A reddish-brown crust slowly forms", "پوسته قهوه‌ای مایل به قرمز آهسته تشکیل می‌شود")] });
addReaction(["Cu", "O2"], ["CuO"], { type: "metal-oxygen", name: loc("Copper turns black on heating", "سیاه شدن مس با گرما") });
addReaction(["P4", "O2"], ["P4O10"], { type: "combustion", name: loc("White phosphorus burns", "سوختن فسفر سفید"), effects: ["smoke", "flame"], hazardLevel: "high", safety: loc("White phosphorus ignites in air — handle only under water in a lab.", "فسفر سفید در هوا مشتعل می‌شود — فقط زیر آب در آزمایشگاه نگه دارید.") });

// Synthesis & industrial chemistry
addReaction(["N2", "H2"], ["NH3"], { type: "synthesis", name: loc("Haber process makes ammonia", "فرایند هابر آمونیاک می‌سازد"),
  conditions: loc("High temperature and pressure with an iron catalyst", "دمای و فشار بالا با کاتالیزور آهن") });
addReaction(["N2", "O2"], ["NO"], { type: "synthesis", energyDirection: "endothermic", name: loc("Nitrogen and oxygen form nitric oxide", "تشکیل نیتریک اکسید از نیتروژن و اکسیژن"),
  conditions: loc("Very high temperature, such as in an engine or lightning", "دمای بسیار بالا، مانند موتور یا رعدوبرق") });
addReaction(["NO", "O2"], ["NO2"], { type: "synthesis", name: loc("Nitric oxide turns into nitrogen dioxide", "تبدیل نیتریک اکسید به نیتروژن دی‌اکسید") });
addReaction(["NO2", "H2O"], ["HNO3", "NO"], { type: "synthesis", name: loc("Nitrogen dioxide and water make nitric acid", "ساخت نیتریک اسید از نیتروژن دی‌اکسید و آب") });
addReaction(["SO2", "O2"], ["SO3"], { type: "synthesis", name: loc("Contact process oxidises sulfur dioxide", "اکسایش سولفور دی‌اکسید در فرایند تماسی"),
  conditions: loc("Warm with a vanadium oxide catalyst", "گرم کردن با کاتالیزور اکسید وانادیم") });
addReaction(["SO3", "H2O"], ["H2SO4"], { type: "synthesis", name: loc("Sulfur trioxide makes sulfuric acid", "ساخت سولفوریک اسید از سولفور تری‌اکسید") });
addReaction(["CaO", "H2O"], ["Ca(OH)2"], { type: "synthesis", name: loc("Quicklime slakes in water", "آب‌دهی آهک زنده"),
  effects: ["heat", "smoke"], observations: [loc("Steam rises and the mixture gets very hot", "بخار بلند می‌شود و مخلوط بسیار داغ می‌شود")],
  safety: loc("The reaction releases strong heat — add water slowly.", "واکنش گرمای زیادی آزاد می‌کند — آب را آهسته اضافه کنید.") });
addReaction(["CO2", "H2O"], ["H2CO3"], { type: "synthesis", name: loc("Carbon dioxide dissolves to form carbonic acid", "تشکیل کربنیک اسید از حل شدن کربن دی‌اکسید") });
addReaction(["P4O10", "H2O"], ["H3PO4"], { type: "synthesis", name: loc("Phosphorus pentoxide makes phosphoric acid", "ساخت فسفریک اسید از فسفر پنتاکسید") });
addReaction(["NH3", "HCl"], ["NH4Cl"], { type: "synthesis", name: loc("Ammonia and hydrogen chloride form white smoke", "تشکیل دود سفید از آمونیاک و هیدروژن کلرید"),
  effects: ["smoke"], observations: [loc("Thick white smoke of ammonium chloride forms", "دود سفید غلیظ آمونیوم کلرید تشکیل می‌شود")] });
addReaction(["Zn", "S"], ["ZnS"], { type: "synthesis", name: loc("Zinc and sulfur form zinc sulfide", "تشکیل روی سولفید از روی و گوگرد") });
addReaction(["H2", "Cl2"], ["HCl"], { type: "halogen", name: loc("Hydrogen burns in chlorine", "سوختن هیدروژن در کلر"),
  effects: ["heat", "color"], observations: [loc("A pale flame makes a sharp-smelling gas", "شعله کم‌رنگ گازی با بوی تند می‌سازد")] });

// Neutralization
addReaction(["HCl", "NaOH"], ["NaCl", "H2O"], { type: "neutralization", name: loc("Hydrochloric acid neutralises sodium hydroxide", "خنثی شدن سدیم هیدروکسید با اسید کلریدریک"),
  effects: ["heat"], observations: [loc("The solution warms up and becomes neutral salt water", "محلول گرم می‌شود و آب نمک خنثی می‌سازد")] });
addReaction(["H2SO4", "NaOH"], ["Na2SO4", "H2O"], { type: "neutralization", name: loc("Sulfuric acid neutralises sodium hydroxide", "خنثی شدن سدیم هیدروکسید با سولفوریک اسید") });
addReaction(["HNO3", "KOH"], ["KNO3", "H2O"], { type: "neutralization", name: loc("Nitric acid neutralises potassium hydroxide", "خنثی شدن پتاسیم هیدروکسید با نیتریک اسید") });
addReaction(["CuO", "H2SO4"], ["CuSO4", "H2O"], { type: "neutralization", name: loc("Copper oxide dissolves in sulfuric acid", "حل شدن مس اکسید در سولفوریک اسید"), effects: ["color", "heat"], observations: [loc("Black powder dissolves to a bright blue solution", "پودر سیاه در محلول آبی روشن حل می‌شود")] });
addReaction(["CH3COOH", "NaOH"], ["CH3COONa", "H2O"], { type: "neutralization", name: loc("Acetic acid neutralises sodium hydroxide", "خنثی شدن سدیم هیدروکسید با استیک اسید") });

// Carbonates & acids
addReaction(["CaCO3", "HCl"], ["CaCl2", "CO2", "H2O"], { type: "carbonate", name: loc("Marble chips fizz in acid", "حباب زدن سنگ مرمر در اسید"),
  observations: [loc("Vigorous fizzing releases carbon dioxide", "حباب‌های شدید گاز کربن دی‌اکسید آزاد می‌کنند")] });
addReaction(["NaHCO3", "HCl"], ["NaCl", "CO2", "H2O"], { type: "carbonate", name: loc("Baking soda reacts with hydrochloric acid", "واکنش جوش شیرین با اسید کلریدریک") });
addReaction(["Na2CO3", "HCl"], ["NaCl", "CO2", "H2O"], { type: "carbonate", name: loc("Washing soda reacts with hydrochloric acid", "واکنش کربنات سدیم با اسید کلریدریک") });
addReaction(["CH3COOH", "NaHCO3"], ["CH3COONa", "CO2", "H2O"], { type: "carbonate", name: loc("Vinegar and baking soda volcano", "آتشفشان سرکه و جوش شیرین"),
  observations: [loc("Fast foaming bubbles of carbon dioxide erupt", "حباب‌های کف‌آلود سریع کربن دی‌اکسید فوران می‌کنند")] });
addReaction(["CaCO3", "CH3COOH"], ["Ca(CH3COO)2", "CO2", "H2O"], { type: "carbonate", name: loc("Egg shell dissolves in vinegar", "حل شدن پوسته تخم‌مرغ در سرکه") });

// Metal + acid & metal + water
addReaction(["Zn", "HCl"], ["ZnCl2", "H2"], { type: "metal-acid", name: loc("Zinc dissolves in hydrochloric acid", "حل شدن روی در اسید کلریدریک") });
addReaction(["Mg", "HCl"], ["MgCl2", "H2"], { type: "metal-acid", name: loc("Magnesium reacts quickly with acid", "واکنش سریع منیزیم با اسید") });
addReaction(["Fe", "H2SO4"], ["FeSO4", "H2"], { type: "metal-acid", name: loc("Iron dissolves in dilute sulfuric acid", "حل شدن آهن در سولفوریک اسید رقیق"),
  effects: ["bubbles", "color"], observations: [loc("Bubbles rise and the solution turns pale green", "حباب بالا می‌آید و محلول سبز کم‌رنگ می‌شود")] });
addReaction(["Al", "HCl"], ["AlCl3", "H2"], { type: "metal-acid", name: loc("Aluminium reacts with hydrochloric acid", "واکنش آلومینیوم با اسید کلریدریک") });
addReaction(["Na", "H2O"], ["NaOH", "H2"], { type: "metal-acid", name: loc("Sodium dances on water", "رقص سدیم روی آب"),
  hazardLevel: "high", effects: ["flame", "bubbles"],
  observations: [loc("The metal skitters, fizzes and may ignite with a yellow flame", "فلز می‌لغزد، حباب می‌دهد و ممکن است با شعله زرد مشتعل شود")],
  safety: loc("Never handle sodium with bare hands — use small pieces in a lab.", "هرگز سدیم را با دست خالی نگه ندارید — در آزمایشگاه با قطعه‌های کوچک کار کنید.") });
addReaction(["Ca", "H2O"], ["Ca(OH)2", "H2"], { type: "metal-acid", name: loc("Calcium reacts with cold water", "واکنش کلسیم با آب سرد") });

// Displacement
addReaction(["Zn", "CuSO4"], ["ZnSO4", "Cu"], { type: "displacement", name: loc("Zinc displaces copper from blue vitriol", "جایگزینی مس توسط روی در کات کبود"),
  effects: ["color", "precipitate"], observations: [loc("The blue colour fades and a red-brown copper coat forms", "رنگ آبی کم‌رنگ می‌شود و پوشش مسی قهوه‌ای می‌نشیند")] });
addReaction(["Fe", "CuSO4"], ["FeSO4", "Cu"], { type: "displacement", name: loc("Iron nail in copper sulfate", "میخ آهن در مس سولفات") });
addReaction(["Cu", "AgNO3"], ["Cu(NO3)2", "Ag"], { type: "displacement", name: loc("Copper displaces silver crystals", "جایگزینی نقره توسط مس"),
  effects: ["color", "precipitate"], observations: [loc("Silvery crystals grow on the copper and the solution turns blue", "بلورهای نقره‌ای روی مس رشد می‌کنند و محلول آبی می‌شود")] });

// Precipitation
addReaction(["AgNO3", "NaCl"], ["AgCl", "NaNO3"], { type: "precipitation", name: loc("White silver chloride precipitate", "رسوب سفید نقره کلرید"),
  effects: ["precipitate"], observations: [loc("A thick white curd forms and darkens in light", "رسوب سفید غلیظی تشکیل می‌شود که در نور تیره می‌شود")] });
addReaction(["BaCl2", "Na2SO4"], ["BaSO4", "NaCl"], { type: "precipitation", name: loc("Barium sulfate white precipitate", "رسوب سفید باریم سولفات") });
addReaction(["Pb(NO3)2", "KI"], ["PbI2", "KNO3"], { type: "precipitation", name: loc("Golden rain of lead iodide", "باران طلایی سرب یدید"),
  effects: ["precipitate", "color"], observations: [loc("Bright yellow crystals fall out of the clear solution", "بلورهای زرد روشن از محلول شفاف ته‌نشین می‌شوند")] });
addReaction(["CaCl2", "Na2CO3"], ["CaCO3", "NaCl"], { type: "precipitation", name: loc("Calcium carbonate turns milky", "شیری شدن کلسیم کربنات") });
addReaction(["FeCl3", "NaOH"], ["Fe(OH)3", "NaCl"], { type: "precipitation", name: loc("Rust-brown iron hydroxide precipitate", "رسوب قهوه‌ای آهن هیدروکسید"), effects: ["precipitate"], observations: [loc("A gelatinous red-brown solid settles", "جامد ژله‌ای قهوه‌ای مایل به قرمز ته‌نشین می‌شود")] });
addReaction(["CuSO4", "NaOH"], ["Cu(OH)2", "Na2SO4"], { type: "precipitation", name: loc("Pale blue copper hydroxide precipitate", "رسوب آبی روشن مس هیدروکسید") });

// Decomposition
addReaction(["CaCO3"], ["CaO", "CO2"], { type: "decomposition", energyDirection: "endothermic", name: loc("Limestone decomposes in a kiln", "تجزیه سنگ آهک در کوره"),
  conditions: loc("Heat strongly above 800 °C", "گرما دادن شدید بالای ۸۰۰ درجه سانتی‌گراد") });
addReaction(["H2O2"], ["H2O", "O2"], { type: "decomposition", energyDirection: "exothermic", name: loc("Hydrogen peroxide decomposes into water and oxygen", "تجزیه هیدروژن پراکسید به آب و اکسیژن"),
  conditions: loc("Add a catalyst such as manganese dioxide or blood catalase", "افزودن کاتالیزور مثل دی‌اکسید منگنز یا کاتالاز خون"),
  effects: ["bubbles"], observations: [loc("Rapid white foam of oxygen bubbles erupts", "کف سفید سریعی از حباب‌های اکسیژن فوران می‌کند")] });
addReaction(["KClO3"], ["KCl", "O2"], { type: "decomposition", energyDirection: "endothermic", name: loc("Potassium chlorate releases oxygen", "آزاد شدن اکسیژن از پتاسیم کلرات"),
  conditions: loc("Heat with a manganese dioxide catalyst", "گرما دادن با کاتالیزور دی‌اکسید منگنز") });
addReaction(["NaHCO3"], ["Na2CO3", "CO2", "H2O"], { type: "decomposition", name: loc("Heating baking soda releases carbon dioxide", "آزاد شدن کربن دی‌اکسید با گرم کردن جوش شیرین") });

// Redox
addReaction(["CuO", "H2"], ["Cu", "H2O"], { type: "redox", name: loc("Hydrogen reduces copper oxide", "کاهش مس اکسید با هیدروژن"),
  effects: ["color", "heat"], observations: [loc("Black powder turns reddish copper and droplets appear", "پودر سیاه به مس قرمز تبدیل می‌شود و قطرات آب ظاهر می‌شوند")] });
addReaction(["Fe2O3", "CO"], ["Fe", "CO2"], { type: "redox", name: loc("Blast furnace reduces iron oxide", "کاهش آهن اکسید در کوره بلند") });
addReaction(["Fe2O3", "Al"], ["Al2O3", "Fe"], { type: "redox", name: loc("Thermite reaction", "واکنش ترمیت"),
  hazardLevel: "high", effects: ["flame", "smoke", "heat"],
  observations: [loc("Intense white-hot sparks and molten iron form", "جرقه‌های سفید داغ و آهن مذاب تشکیل می‌شود")],
  safety: loc("Thermite burns extremely hot — never attempt outside a controlled lab.", "ترمیت بسیار داغ می‌سوزد — هرگز خارج از آزمایشگاه کنترل‌شده انجام ندهید.") });
addReaction(["CuO", "C"], ["Cu", "CO2"], { type: "redox", name: loc("Carbon reduces copper oxide", "کاهش مس اکسید با کربن") });

// Organic
addReaction(["CH4", "Cl2"], ["CH3Cl", "HCl"], { type: "organic", name: loc("Chlorination of methane", "کلرینه کردن متان") });
addReaction(["C2H4", "H2"], ["C2H6"], { type: "organic", name: loc("Hydrogen adds to ethene", "افزودن هیدروژن به اتن") });
addReaction(["C2H4", "HBr"], ["C2H5Br"], { type: "organic", name: loc("Hydrogen bromide adds to ethene", "افزودن هیدروژن برومید به اتن") });
addReaction(["C6H6", "HNO3"], ["C6H5NO2", "H2O"], { type: "organic", name: loc("Nitration of benzene", "نیتروژن‌دار کردن بنزن") });
addReaction(["C6H5OH", "NaOH"], ["C6H5ONa", "H2O"], { type: "organic", name: loc("Phenol reacts with sodium hydroxide", "واکنش فنل با سدیم هیدروکسید") });

// Biological
addReaction(["C6H12O6"], ["C2H6O", "CO2"], { type: "biological", name: loc("Yeast fermentation of glucose", "تخمیر گلوکز با مخمر"),
  observations: [loc("Bubbles of carbon dioxide rise and a faint alcohol smell appears", "حباب‌های کربن دی‌اکسید بالا می‌آیند و بوی ملایم الکل ظاهر می‌شود")] });
addReaction(["C6H12O6"], ["C3H6O3"], { type: "biological", name: loc("Lactic acid fermentation", "تخمیر لاکتیک اسید") });
addReaction(["CO2", "H2O"], ["C6H12O6", "O2"], { type: "biological", energyDirection: "endothermic", name: loc("Photosynthesis stores sunlight", "فتوسنتز نور خورشید را ذخیره می‌کند"),
  conditions: loc("In green leaves with sunlight and chlorophyll", "در برگ‌های سبز با نور خورشید و کلروفیل"),
  observations: [loc("Oxygen bubbles rise from the leaf", "حباب‌های اکسیژن از برگ بالا می‌آیند")] });
addReaction(["C6H12O6", "O2"], ["CO2", "H2O"], { type: "biological", name: loc("Cellular respiration releases energy", "تنفس سلولی انرژی آزاد می‌کند") });


// --- Stage 44 — hand-curated additions: solubility, electrochemistry, acids and organic links ---
addReaction(["CaO", "CO2"], ["CaCO3"], { type: "synthesis", name: loc("Quicklime absorbs carbon dioxide", "جذب کربن دی‌اکسید توسط آهک زنده"),
  observations: [loc("White calcium carbonate powder forms on the damp solid", "پودر سفید کلسیم کربنات روی جامد نمناک تشکیل می‌شود")] });
addReaction(["Na", "Cl2"], ["NaCl"], { type: "halogen", category: "synthesis", name: loc("Sodium burns in chlorine gas", "سوختن سدیم در گاز کلر"),
  effects: ["flame", "heat"], hazardLevel: "high",
  observations: [loc("A bright yellow flame gives clouds of white salt", "شعله زرد روشن ابرهایی از نمک سفید می‌سازد")],
  safety: loc("Chlorine is irritating and sodium reacts violently — only as a sealed lab demo.", "کلر محرک است و سدیم شدید واکنش می‌دهد — فقط به صورت نمایش بسته آزمایشگاهی.") });
addReaction(["Mg", "CuSO4"], ["MgSO4", "Cu"], { type: "displacement", name: loc("Magnesium displaces copper from copper sulfate", "جایگزینی مس توسط منیزیم در مس سولفات"),
  effects: ["color", "heat", "precipitate"], observations: [loc("The blue solution fades to colourless and red-brown copper settles", "محلول آبی بی‌رنگ می‌شود و مس قهوه‌ای مایل به قرمز ته‌نشین می‌شود")] });
addReaction(["CaCO3", "H2SO4"], ["CaSO4", "CO2", "H2O"], { type: "carbonate", name: loc("Limestone chips react with sulfuric acid", "واکنش خرده سنگ آهک با سولفوریک اسید"),
  observations: [loc("Bubbles form and a cloudy calcium sulfate layer slows the reaction", "حباب تشکیل می‌شود و لایه شیری کلسیم سولفات واکنش را کند می‌کند")] });
addReaction(["HCl", "AgNO3"], ["AgCl", "HNO3"], { type: "precipitation", name: loc("Dilute hydrochloric acid tests for silver ions", "آزمایش یون نقره با اسید کلریدریک رقیق"),
  effects: ["precipitate"], observations: [loc("A white curd of silver chloride appears and darkens in light", "رسوب سفید نقره کلرید ظاهر می‌شود و در نور تیره می‌گردد")] });
addReaction(["Fe", "S"], ["FeS"], { type: "synthesis", name: loc("Heated iron filings combine with sulfur", "ترکیب براده آهن با گوگرد در گرما"),
  conditions: loc("Heat the mixture gently until it glows", "مخلوط را آرام گرم کنید تا بدرخشد"),
  effects: ["heat", "color"], observations: [loc("The mixture glows and turns into black iron sulfide", "مخلوط می‌درخشد و به آهن سولفید سیاه تبدیل می‌شود")] });
addReaction(["KOH", "H2SO4"], ["K2SO4", "H2O"], { type: "neutralization", name: loc("Potassium hydroxide neutralises sulfuric acid", "خنثی شدن سولفوریک اسید با پتاسیم هیدروکسید"),
  effects: ["heat"], observations: [loc("The solution warms and potassium sulfate stays dissolved", "محلول گرم می‌شود و پتاسیم سولفات حل‌شده باقی می‌ماند")] });
addReaction(["KBr", "Cl2"], ["KCl", "Br2"], { type: "displacement", name: loc("Chlorine displaces bromine from potassium bromide", "جایگزینی برم توسط کلر در پتاسیم برومید"),
  effects: ["color"], hazardLevel: "medium",
  observations: [loc("The solution turns orange-brown as bromine forms", "با تشکیل برم رنگ محلول نارنجی-قهوه‌ای می‌شود")],
  safety: loc("Bromine vapour is irritating — keep the vessel closed.", "بخار برم محرک است — ظرف را بسته نگه دارید.") });
addReaction(["Ca(OH)2", "CO2"], ["CaCO3", "H2O"], { type: "precipitation", name: loc("Limewater turns milky with carbon dioxide", "شیری شدن آب آهک با کربن دی‌اکسید"),
  effects: ["precipitate"], observations: [loc("A fine white precipitate of calcium carbonate makes the water cloudy", "رسوب سفید ریز کلسیم کربنات آب را کدر می‌کند")] });
addReaction(["H2O"], ["H2", "O2"], { type: "decomposition", energyDirection: "endothermic", name: loc("Electrolysis splits water into hydrogen and oxygen", "الکترولیز آب را به هیدروژن و اکسیژن می‌شکند"),
  conditions: loc("Pass electric current through water with a little acid or salt", "جریان برق را با کمی اسید یا نمک از آب عبور دهید"),
  effects: ["bubbles"], observations: [loc("Bubbles form at both electrodes — twice as much hydrogen as oxygen", "در هر دو الکترود حباب تشکیل می‌شود — هیدروژن دو برابر اکسیژن")],
  safety: loc("Both product gases are flammable — collect them safely and keep flames away.", "هر دو گاز محصول قابل اشتعال‌اند — ایمن جمع کنید و از شعله دور نگه دارید.") });

// --- Stage 65: hand-authored reactions (balanced by tests) ---
addReaction(["Fe", "Cl2"], ["FeCl3"], { type: "halogen", name: loc("Iron glows in chlorine gas to form iron chloride", "درخشش آهن در گاز کلر و تشکیل آهن کلرید"),
  effects: ["heat", "color", "smoke"], hazardLevel: "medium", observations: [loc("The metal glows and brown-red iron chloride smoke forms", "فلز می‌درخشد و دود قهوه‌ای-قرمز آهن کلرید تشکیل می‌شود")],
  safety: loc("Chlorine is toxic and irritating — only in a fume hood with small amounts.", "کلر سمی و محرک است — فقط در هود و با مقدار کم انجام دهید.") });
addReaction(["C4H10", "O2"], ["CO2", "H2O"], { type: "combustion", name: loc("Butane burns in a lighter flame", "سوختن بوتان در شعله فندک"),
  observations: [loc("A bright flame forms soot and water vapour", "شعله روشن دوده و بخار آب تولید می‌کند")],
  safety: loc("Never use in a small closed space — incomplete burning makes toxic carbon monoxide.", "هرگز در فضای بسته کوچک استفاده نکنید — سوختن ناقص کربن مونوکسید سمی می‌سازد.") });
addReaction(["CO", "O2"], ["CO2"], { type: "combustion", name: loc("Carbon monoxide burns to carbon dioxide", "سوختن کربن مونوکسید به کربن دی‌اکسید"),
  observations: [loc("A pale blue flame turns the colourless gas into carbon dioxide", "شعله آبی کم‌رنگ گاز بی‌رنگ را به کربن دی‌اکسید تبدیل می‌کند")],
  safety: loc("Carbon monoxide is odourless and toxic — never test it outside a controlled lab.", "کربن مونوکسید بی‌بو و سمی است — هرگز بیرون آزمایشگاه کنترل‌شده امتحانش نکنید.") });
addReaction(["KI", "Cl2"], ["KCl", "I2"], { type: "displacement", category: "displacement", name: loc("Chlorine displaces iodine from potassium iodide", "جایگزینی ید توسط کلر در پتاسیم یدید"),
  effects: ["color"], hazardLevel: "medium", observations: [loc("The clear solution turns brown as purple iodine forms", "محلول شفاف با تشکیل ید بنفش قهوه‌ای می‌شود")],
  safety: loc("Halogens and iodine stain and irritate — work in a fume hood with gloves.", "هالوژن‌ها و ید لکه می‌گذارند و محرک‌اند — با دستکش در هود کار کنید.") });
addReaction(["KNO3"], ["KNO2", "O2"], { type: "decomposition", energyDirection: "endothermic", name: loc("Heating potassium nitrate releases oxygen", "آزاد شدن اکسیژن با گرم کردن پتاسیم نیترات"),
  conditions: loc("Strong heating in a test tube with a delivery tube", "گرمایش شدید در لوله آزمایش با لوله خروجی"),
  effects: ["bubbles", "heat"], hazardLevel: "medium", observations: [loc("Gas bubbles form and a glowing splint relights", "حباب گاز تشکیل می‌شود و ترکش ملتهب دوباره روشن می‌شود")],
  safety: loc("Nitrate melts are strongly oxidising — heat small amounts with eye protection.", "دمای ذوب نیترات اکسیدکننده قوی است — مقدار کم را با محافظ چشم گرم کنید.") });
addReaction(["HBr", "NaOH"], ["NaBr", "H2O"], { type: "neutralization", name: loc("Hydrobromic acid neutralises sodium hydroxide", "خنثی شدن سدیم هیدروکسید با اسید برومیدریک"),
  effects: ["heat"], observations: [loc("The solution warms slightly and becomes neutral", "محلول کمی گرم و خنثی می‌شود")],
  safety: loc("Both reactants are corrosive — add slowly with goggles and gloves.", "هر دو واکنش‌دهنده خورنده‌اند — آهسته و با عینک و دستکش اضافه کنید.") });
addReaction(["CuCl2", "NaOH"], ["Cu(OH)2", "NaCl"], { type: "precipitation", name: loc("Copper chloride and sodium hydroxide make blue gel precipitate", "تشکیل رسوب ژله‌ای آبی از مس کلرید و سدیم هیدروکسید"),
  effects: ["precipitate", "color"], observations: [loc("A pale blue gelatinous solid appears in the solution", "جامد ژله‌ای آبی روشن در محلول ظاهر می‌شود")],
  safety: loc("Copper salts are harmful if swallowed — wash hands and dispose properly.", "نمک‌های مس در صورت بلع مضرند — دست‌ها را بشویید و درست دفع کنید.") });
addReaction(["NH4Cl", "Ca(OH)2"], ["CaCl2", "NH3", "H2O"], { type: "synthesis", category: "gas-evolution", energyDirection: "endothermic", name: loc("Ammonium chloride and slaked lime release ammonia", "آزاد شدن آمونیاک از آمونیوم کلرید و آهک هیدراته"),
  conditions: loc("Warm the mixture gently in a fume hood", "مخلوط را با ملایمت در هود آزمایشگاه گرم کنید"),
  effects: ["bubbles"], hazardLevel: "medium", observations: [loc("A pungent gas turns damp red litmus paper blue", "گاز تند و تیز کاغذ تورنسل قرمز مرطوب را آبی می‌کند")],
  safety: loc("Ammonia gas is irritating — do this only in a fume hood with small amounts.", "گاز آمونیاک محرک است — فقط در هود و با مقدار کم انجام دهید.") });

export const reactions: ReactionDataLike[] = list;
export function findReactions(reactants: string[]): ReactionDataLike[] { return byReactantSet.get([...reactants].sort().join("+")) ?? []; }
export function findReaction(reactants: string[]): ReactionDataLike | undefined { return findReactions(reactants)[0]; }
export function reactantFormulas(): string[] { return Array.from(new Set(list.flatMap((reaction) => reaction.reactants))).sort(); }
export function reactionTypes(): string[] { return Array.from(new Set(list.map((reaction) => reaction.reactants.length === 2 ? "mix" : "single"))); }
export function reactionCategories(): ReactionCategory[] { return Array.from(new Set(list.map((reaction) => reaction.category))); }
