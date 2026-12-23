import { balanceEquation } from "@atomia/chem";
import type { LocalizedText } from "./index";
const loc = (en: string, fa: string): LocalizedText => ({ en, fa });
type Effect = "bubbles" | "color" | "precipitate" | "flame" | "heat" | "smoke";
type HazardLevel = "none" | "low" | "medium" | "high";
interface ReactionOptions { type: string; conditions?: LocalizedText; effects?: Effect[]; hazardLevel?: HazardLevel; observations?: LocalizedText[]; explanation?: LocalizedText; safety?: LocalizedText; curation?: "curated" | "template"; }
const TYPE_PRESETS: Record<string, { conditions: LocalizedText; effects: Effect[]; hazardLevel: HazardLevel; observations: LocalizedText[]; explanation: LocalizedText; safety: LocalizedText; }> = {
  combustion: {
    conditions: loc("Ignite with a flame or spark", "با شعله یا جرقه مشتعل کنید"), effects: ["flame", "heat"], hazardLevel: "medium",
    observations: [loc("Heat and light are released", "گرما و نور آزاد می‌شود"), loc("A gas forms and rises", "گازی تشکیل می‌شود و بالا می‌رود")],
    explanation: loc("The fuel reacts with oxygen to make carbon dioxide and water, releasing stored energy.", "سوخت با اکسیژن واکنش می‌دهد و کربن دی‌اکسید و آب می‌سازد و انرژی ذخیره‌شده آزاد می‌شود."),
    safety: loc("Keep flames and sparks away from fuel containers.", "شعله و جرقه را از ظرف‌های سوخت دور نگه دارید.")
  },
  neutralization: {
    conditions: loc("Mix slowly at room temperature", "در دمای اتاق آهسته مخلوط کنید"), effects: ["heat", "color"], hazardLevel: "low",
    observations: [loc("The mixture warms up", "مخلوط گرم می‌شود"), loc("The acid and base cancel each other", "اسید و باز یکدیگر را خنثی می‌کنند")],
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
    conditions: loc("Mix the metal with the halogen", "فلز را با هالوژن مخلوط کنید"), effects: ["heat", "color"], hazardLevel: "medium",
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
export interface ReactionDataLike { id: string; reactants: string[]; products: string[]; equation: string; conditions: LocalizedText; observations: LocalizedText[]; explanation: LocalizedText; safety: LocalizedText; hazardLevel: HazardLevel; effects: Effect[]; curation: "curated" | "template"; }
const list: ReactionDataLike[] = [];
const usedReactantSets = new Map<string, ReactionDataLike>();
const idCounts = new Map<string, number>();
function slug(text: string): string { return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "reaction"; }
function addReaction(reactants: string[], products: string[], options: ReactionOptions): void {
  const preset = TYPE_PRESETS[options.type] ?? TYPE_PRESETS.synthesis;
  const sorted = [...reactants].sort().join("+");
  if (usedReactantSets.has(sorted)) return;
  let balanced;
  try { balanced = balanceEquation(reactants, products); } catch { return; }
  const baseId = slug(balanced.equation.replace(/→/g, "to"));
  const count = (idCounts.get(baseId) ?? 0) + 1;
  idCounts.set(baseId, count);
  const entry: ReactionDataLike = {
    id: count === 1 ? baseId : `${baseId}-${count}`, reactants, products, equation: balanced.equation,
    conditions: options.conditions ?? preset.conditions, observations: options.observations ?? preset.observations,
    explanation: options.explanation ?? preset.explanation, safety: options.safety ?? preset.safety,
    hazardLevel: options.hazardLevel ?? preset.hazardLevel, effects: options.effects ?? preset.effects, curation: options.curation ?? "curated"
  };
  list.push(entry); usedReactantSets.set(sorted, entry);
}
const alkaneFormulas = ["CH4","C2H6","C3H8","C4H10","C5H12","C6H14","C7H16","C8H18","C9H20","C10H22","C11H24","C12H26","C13H28","C14H30","C15H32","C16H34","C17H36","C18H38","C19H40","C20H42"];
const alkeneFormulas = ["C2H4","C3H6","C4H8","C5H10","C6H12","C7H14","C8H16","C9H18","C10H20","C11H22","C12H24","C13H26","C14H28","C15H30"];
const alkyneFormulas = ["C2H2","C3H4","C4H6","C5H8","C6H10","C7H12","C8H14","C9H16","C10H18"];
const alcoholFormulas = ["CH4O","C2H6O","C3H8O","C4H10O","C5H12O","C6H14O","C7H16O","C8H18O","C9H20O","C10H22O","C11H24O","C12H26O"];
const aldehydeFormulas = ["CH2O","C2H4O","C3H6O","C4H8O","C5H10O","C6H12O","C7H14O","C8H16O"];
const ketoneFormulas = ["C3H6O","C4H8O","C5H10O","C6H12O","C7H14O","C8H16O"];
const acidFormulas = ["CH2O2","C2H4O2","C3H6O2","C4H8O2","C5H10O2","C6H12O2","C7H14O2","C8H16O2"];
for (const fuel of [...alkaneFormulas, ...alkeneFormulas, ...alkyneFormulas, ...alcoholFormulas, ...aldehydeFormulas, ...ketoneFormulas, ...acidFormulas, "C6H6", "C7H8", "C8H8", "C6H12O6", "C12H22O11"]) addReaction([fuel, "O2"], ["CO2", "H2O"], { type: "combustion", curation: "template" });
addReaction(["C", "O2"], ["CO2"], { type: "combustion" });
addReaction(["S", "O2"], ["SO2"], { type: "combustion" });
addReaction(["H2", "O2"], ["H2O"], { type: "combustion", hazardLevel: "high", safety: loc("Hydrogen ignites very easily — keep well away from flames.", "هیدروژن خیلی راحت مشتعل می‌شود — از شعله دور نگه دارید.") });
addReaction(["CO", "O2"], ["CO2"], { type: "combustion" });
addReaction(["H2S", "O2"], ["SO2", "H2O"], { type: "combustion" });
addReaction(["NH3", "O2"], ["NO", "H2O"], { type: "combustion", conditions: loc("Burn with a platinum catalyst at high temperature", "با کاتالیزور پلاتین در دمای بالا بسوزانید") });
addReaction(["Mg", "O2"], ["MgO"], { type: "combustion", effects: ["flame", "heat"], observations: [loc("A brilliant white light shines", "نور سفید درخشانی می‌درخشد")] });
addReaction(["Fe", "O2"], ["Fe2O3"], { type: "combustion", hazardLevel: "low", effects: ["heat", "color"] });
addReaction(["Cu", "O2"], ["CuO"], { type: "metal-oxygen" });
addReaction(["P4", "O2"], ["P4O10"], { type: "combustion" });
const neutralizations: Array<[string, string, string]> = [
  ["HCl","NaOH","NaCl"],["HCl","KOH","KCl"],["HCl","LiOH","LiCl"],["HBr","NaOH","NaBr"],["HI","KOH","KI"],
  ["HNO3","NaOH","NaNO3"],["HNO3","KOH","KNO3"],["HNO3","LiOH","LiNO3"],["HClO4","NaOH","NaClO4"],
  ["CH3COOH","NaOH","CH3COONa"],["CH3COOH","KOH","CH3COOK"],["H2SO4","NaOH","Na2SO4"],["H2SO4","KOH","K2SO4"],
  ["H2SO4","LiOH","Li2SO4"],["H3PO4","NaOH","Na3PO4"],["H3PO4","KOH","K3PO4"],["HCl","Ca(OH)2","CaCl2"],
  ["HNO3","Ca(OH)2","Ca(NO3)2"],["H2SO4","Ca(OH)2","CaSO4"],["H3PO4","Ca(OH)2","Ca3(PO4)2"],["HCl","Mg(OH)2","MgCl2"],
  ["H2SO4","Mg(OH)2","MgSO4"],["HCl","Ba(OH)2","BaCl2"],["HNO3","Ba(OH)2","Ba(NO3)2"],["H2SO4","Ba(OH)2","BaSO4"],
  ["HCl","Al(OH)3","AlCl3"],["H2SO4","Al(OH)3","Al2(SO4)3"],["HCl","NH3","NH4Cl"],["HNO3","NH3","NH4NO3"],
  ["CH3COOH","NH3","CH3COONH4"],["H2SO4","NH3","NH42SO4"],["HBr","NH3","NH4Br"],["HI","NH3","NH4I"],
  ["HNO3","Fe(OH)3","Fe(NO3)3"],["HCl","Fe(OH)3","FeCl3"],["H2SO4","Fe(OH)3","Fe2(SO4)3"]
];
for (const [acid, base, salt] of neutralizations) addReaction([acid, base], [salt, "H2O"], { type: "neutralization", curation: "template" });
const carbonateReactions: Array<[string, string, string]> = [
  ["CaCO3","HCl","CaCl2"],["CaCO3","HNO3","Ca(NO3)2"],["MgCO3","HCl","MgCl2"],["Na2CO3","HCl","NaCl"],
  ["Na2CO3","H2SO4","Na2SO4"],["K2CO3","HCl","KCl"],["K2CO3","HNO3","KNO3"],["NaHCO3","HCl","NaCl"],
  ["NaHCO3","CH3COOH","CH3COONa"],["KHCO3","HCl","KCl"],["Li2CO3","HCl","LiCl"],["BaCO3","HNO3","Ba(NO3)2"],
  ["ZnCO3","H2SO4","ZnSO4"],["FeCO3","HCl","FeCl2"],["CuCO3","HNO3","Cu(NO3)2"],["NaHCO3","HNO3","NaNO3"],
  ["K2CO3","H2SO4","K2SO4"],["CaCO3","CH3COOH","Ca(CH3COO)2"]
];
for (const [carbonate, acid, salt] of carbonateReactions) addReaction([carbonate, acid], [salt, "CO2", "H2O"], { type: "carbonate", curation: "template" });
const metalAcid: Array<[string, string, string]> = [
  ["Zn","HCl","ZnCl2"],["Zn","H2SO4","ZnSO4"],["Mg","HCl","MgCl2"],["Mg","H2SO4","MgSO4"],
  ["Fe","HCl","FeCl2"],["Fe","H2SO4","FeSO4"],["Al","HCl","AlCl3"],["Al","H2SO4","Al2(SO4)3"],
  ["Ca","HCl","CaCl2"],["Na","HCl","NaCl"],["Ni","HCl","NiCl2"],["Sn","HCl","SnCl2"],
  ["Mn","HCl","MnCl2"],["Cr","HCl","CrCl3"],["Co","HCl","CoCl2"],["Zn","HBr","ZnBr2"],
  ["Mg","HNO3","Mg(NO3)2"],["Ca","HNO3","Ca(NO3)2"],["Zn","HNO3","Zn(NO3)2"],["Zn","CH3COOH","Zn(CH3COO)2"]
];
for (const [metal, acid, salt] of metalAcid) addReaction([metal, acid], [salt, "H2"], { type: "metal-acid", curation: "template" });
const metalWater: Array<[string, string, string]> = [["Na","H2O","NaOH"],["K","H2O","KOH"],["Li","H2O","LiOH"],["Ca","H2O","Ca(OH)2"],["Ba","H2O","Ba(OH)2"]];
for (const [metal, water, hydroxide] of metalWater) addReaction([metal, water], [hydroxide, "H2"], { type: "metal-acid", curation: "template", hazardLevel: "high" });
const metalOxygen: Array<[string, string]> = [["Na","Na2O"],["K","K2O"],["Li","Li2O"],["Mg","MgO"],["Ca","CaO"],["Ba","BaO"],["Al","Al2O3"],["Zn","ZnO"],["Pb","PbO"],["Ag","Ag2O"],["Hg","HgO"],["Ti","TiO2"],["Si","SiO2"],["Sn","SnO2"],["Ni","NiO"]];
for (const [metal, oxide] of metalOxygen) addReaction([metal, "O2"], [oxide], { type: "metal-oxygen", curation: "template" });
const halideReactions: Array<[string, string, string]> = [
  ["Na","Cl2","NaCl"],["K","Cl2","KCl"],["Li","Cl2","LiCl"],["Mg","Cl2","MgCl2"],["Ca","Cl2","CaCl2"],
  ["Al","Cl2","AlCl3"],["Fe","Cl2","FeCl3"],["Cu","Cl2","CuCl2"],["Zn","Cl2","ZnCl2"],["Na","Br2","NaBr"],
  ["K","Br2","KBr"],["Mg","Br2","MgBr2"],["Al","Br2","AlBr3"],["H2","Cl2","HCl"],["H2","Br2","HBr"],
  ["H2","I2","HI"],["H2","F2","HF"]
];
for (const [metal, halogen, salt] of halideReactions) addReaction([metal, halogen], [salt], { type: "halogen", curation: "template" });
const displacement: Array<[string, string, string, string]> = [
  ["Zn","CuSO4","ZnSO4","Cu"],["Fe","CuSO4","FeSO4","Cu"],["Mg","CuSO4","MgSO4","Cu"],["Al","CuSO4","Al2(SO4)3","Cu"],
  ["Cu","AgNO3","Cu(NO3)2","Ag"],["Zn","AgNO3","Zn(NO3)2","Ag"],["Fe","AgNO3","Fe(NO3)2","Ag"],["Mg","ZnSO4","MgSO4","Zn"],
  ["Fe","Pb(NO3)2","Fe(NO3)2","Pb"],["Zn","Pb(NO3)2","Zn(NO3)2","Pb"],["Cu","Hg(NO3)2","Cu(NO3)2","Hg"],["Fe","SnCl2","FeCl2","Sn"],
  ["Zn","FeSO4","ZnSO4","Fe"],["Mg","FeCl2","MgCl2","Fe"]
];
for (const [metal, salt, newSalt, displaced] of displacement) addReaction([metal, salt], [newSalt, displaced], { type: "displacement", curation: "template" });
const precipitation: Array<[string, string, string, string]> = [
  ["AgNO3","NaCl","AgCl","NaNO3"],["AgNO3","KCl","AgCl","KNO3"],["AgNO3","NaBr","AgBr","NaNO3"],["AgNO3","KI","AgI","KNO3"],
  ["BaCl2","Na2SO4","BaSO4","NaCl"],["BaCl2","H2SO4","BaSO4","HCl"],["Ba(NO3)2","Na2SO4","BaSO4","NaNO3"],
  ["Pb(NO3)2","KI","PbI2","KNO3"],["Pb(NO3)2","NaCl","PbCl2","NaNO3"],["CaCl2","Na2CO3","CaCO3","NaCl"],
  ["CaCl2","K2CO3","CaCO3","KCl"],["MgCl2","NaOH","Mg(OH)2","NaCl"],["FeCl3","NaOH","Fe(OH)3","NaCl"],
  ["CuSO4","NaOH","Cu(OH)2","Na2SO4"],["AlCl3","NaOH","Al(OH)3","NaCl"],["BaCl2","K2CrO4","BaCrO4","KCl"],
  ["AgNO3","K2CrO4","Ag2CrO4","KNO3"],["Pb(NO3)2","Na2SO4","PbSO4","NaNO3"],["CuCl2","Na2S","CuS","NaCl"],
  ["ZnSO4","BaCl2","BaSO4","ZnCl2"],["FeCl2","Na2S","FeS","NaCl"],["AgNO3","Na2S","Ag2S","NaNO3"]
];
for (const [a, b, c, d] of precipitation) addReaction([a, b], [c, d], { type: "precipitation", curation: "template" });
const synthesis: Array<[string[], string[]]> = [
  [["N2","H2"],["NH3"]],[["N2","O2"],["NO"]],[["NO","O2"],["NO2"]],[["NO2","H2O"],["HNO3","NO"]],
  [["SO2","O2"],["SO3"]],[["SO3","H2O"],["H2SO4"]],[["SO2","H2O"],["H2SO3"]],[["CaO","H2O"],["Ca(OH)2"]],
  [["Na2O","H2O"],["NaOH"]],[["K2O","H2O"],["KOH"]],[["MgO","H2O"],["Mg(OH)2"]],[["CO2","H2O"],["H2CO3"]],
  [["P4O10","H2O"],["H3PO4"]],[["NH3","HCl"],["NH4Cl"]],[["Ca","N2"],["Ca3N2"]],[["Mg","N2"],["Mg3N2"]],
  [["Fe","S"],["FeS"]],[["Zn","S"],["ZnS"]],[["Cu","S"],["Cu2S"]],[["C2H4","H2"],["C2H6"]],
  [["C2H4","H2O"],["C2H6O"]],[["C2H4","Cl2"],["C2H4Cl2"]],[["CH3COOH","C2H6O"],["C4H8O2","H2O"]]
];
for (const [reactants, products] of synthesis) addReaction(reactants, products, { type: "synthesis", curation: "template" });
const decomposition: Array<[string[], string[]]> = [
  [["CaCO3"],["CaO","CO2"]],[["MgCO3"],["MgO","CO2"]],[["H2O2"],["H2O","O2"]],[["KClO3"],["KCl","O2"]],
  [["NaHCO3"],["Na2CO3","CO2","H2O"]],[["NH4NO2"],["N2","H2O"]],[["NH4NO3"],["N2O","H2O"]],
  [["Ca(OH)2"],["CaO","H2O"]],[["H2CO3"],["CO2","H2O"]],[["H2SO3"],["SO2","H2O"]],
  [["Cu(OH)2"],["CuO","H2O"]],[["Fe(OH)3"],["Fe2O3","H2O"]],[["Al(OH)3"],["Al2O3","H2O"]],
  [["HgO"],["Hg","O2"]],[["Ag2O"],["Ag","O2"]],[["KClO4"],["KCl","O2"]]
];
for (const [reactants, products] of decomposition) addReaction(reactants, products, { type: "decomposition", curation: "template" });
const redox: Array<[string[], string[]]> = [
  [["Fe2O3","CO"],["Fe","CO2"]],[["CuO","H2"],["Cu","H2O"]],[["CuO","C"],["Cu","CO2"]],
  [["Fe2O3","Al"],["Al2O3","Fe"]],[["ZnO","C"],["Zn","CO"]],[["PbO","C"],["Pb","CO2"]],
  [["Fe3O4","CO"],["Fe","CO2"]],[["MnO2","HCl"],["MnCl2","Cl2","H2O"]],[["H2S","O2"],["SO2","H2O"]],[["C","H2O"],["CO","H2"]]
];
for (const [reactants, products] of redox) addReaction(reactants, products, { type: "redox", curation: "template" });
addReaction(["C6H12O6"], ["C2H6O", "CO2"], { type: "biological" });
addReaction(["C6H12O6"], ["C3H6O3"], { type: "biological" });
addReaction(["CO2", "H2O"], ["C6H12O6", "O2"], { type: "biological", conditions: loc("In green plants with sunlight", "در گیاهان سبز با نور خورشید") });
addReaction(["C2H6O", "O2"], ["CH3COOH", "H2O"], { type: "organic" });
addReaction(["C2H6O", "O2"], ["CH3CHO", "H2O"], { type: "organic" });
addReaction(["CH4", "Cl2"], ["CH3Cl", "HCl"], { type: "organic" });
addReaction(["C2H6", "Cl2"], ["C2H5Cl", "HCl"], { type: "organic" });
addReaction(["C2H4", "HBr"], ["C2H5Br"], { type: "organic" });
addReaction(["C6H6", "HNO3"], ["C6H5NO2", "H2O"], { type: "organic" });
addReaction(["C6H5OH", "NaOH"], ["C6H5ONa", "H2O"], { type: "organic" });
addReaction(["CH3CHO", "H2"], ["C2H6O"], { type: "organic" });
addReaction(["CH3COOH", "NaOH"], ["CH3COONa", "H2O"], { type: "neutralization" });
const extraBases: Array<[string, string, string]> = [["RbOH","RbCl","RbNO3"],["CsOH","CsCl","CsNO3"],["Sr(OH)2","SrCl2","Sr(NO3)2"]];
for (const [base, chloride, nitrate] of extraBases) {
  addReaction(["HCl", base], [chloride, "H2O"], { type: "neutralization", curation: "template" });
  addReaction(["HNO3", base], [nitrate, "H2O"], { type: "neutralization", curation: "template" });
}

// --- Expansion set (Stage 17) ----------------------------------------------
const expansionAcidOxides: Array<[string, string, string, string]> = [
  ["CuO","H2SO4","CuSO4","H2O"], ["MgO","HCl","MgCl2","H2O"], ["CaO","HCl","CaCl2","H2O"],
  ["ZnO","H2SO4","ZnSO4","H2O"], ["Na2O","HCl","NaCl","H2O"], ["K2O","HNO3","KNO3","H2O"]
];
for (const [oxide, acid, salt, water] of expansionAcidOxides) addReaction([oxide, acid], [salt, water], { type: "neutralization", curation: "template" });
addReaction(["Fe2O3", "HCl"], ["FeCl3", "H2O"], { type: "neutralization" });
addReaction(["Al2O3", "HCl"], ["AlCl3", "H2O"], { type: "neutralization" });
addReaction(["CuO", "HNO3"], ["Cu(NO3)2", "H2O"], { type: "neutralization" });
addReaction(["Fe2O3", "H2SO4"], ["Fe2(SO4)3", "H2O"], { type: "neutralization" });
addReaction(["Zn", "H3PO4"], ["Zn3(PO4)2", "H2"], { type: "metal-acid" });
addReaction(["Mg", "H3PO4"], ["Mg3(PO4)2", "H2"], { type: "metal-acid" });
addReaction(["Ca", "H3PO4"], ["Ca3(PO4)2", "H2"], { type: "metal-acid" });
addReaction(["Al", "H3PO4"], ["AlPO4", "H2"], { type: "metal-acid" });
addReaction(["Ba", "S"], ["BaS"], { type: "synthesis" });
addReaction(["Ca", "S"], ["CaS"], { type: "synthesis" });
addReaction(["Mg", "S"], ["MgS"], { type: "synthesis" });
addReaction(["Al", "S"], ["Al2S3"], { type: "synthesis" });
addReaction(["Fe", "Br2"], ["FeBr3"], { type: "halogen" });
addReaction(["Cu", "Br2"], ["CuBr2"], { type: "halogen" });
addReaction(["Zn", "I2"], ["ZnI2"], { type: "halogen" });
addReaction(["Mg", "I2"], ["MgI2"], { type: "halogen" });
addReaction(["Pb(NO3)2"], ["PbO", "NO2", "O2"], { type: "decomposition" });
addReaction(["CuCO3"], ["CuO", "CO2"], { type: "decomposition" });
addReaction(["ZnCO3"], ["ZnO", "CO2"], { type: "decomposition" });
addReaction(["BaCO3"], ["BaO", "CO2"], { type: "decomposition" });
addReaction(["Fe(OH)2"], ["FeO", "H2O"], { type: "decomposition" });
addReaction(["Mg(OH)2"], ["MgO", "H2O"], { type: "decomposition" });
addReaction(["Ca", "CuSO4"], ["CaSO4", "Cu"], { type: "displacement" });
addReaction(["Mg", "AgNO3"], ["Mg(NO3)2", "Ag"], { type: "displacement" });
addReaction(["Al", "AgNO3"], ["Al(NO3)3", "Ag"], { type: "displacement" });
addReaction(["Zn", "Cu(NO3)2"], ["Zn(NO3)2", "Cu"], { type: "displacement" });
addReaction(["Fe", "Cu(NO3)2"], ["Fe(NO3)2", "Cu"], { type: "displacement" });
addReaction(["Na2S", "CuSO4"], ["CuS", "Na2SO4"], { type: "precipitation" });
addReaction(["K2SO4", "BaCl2"], ["BaSO4", "KCl"], { type: "precipitation" });
addReaction(["FeCl3", "KOH"], ["Fe(OH)3", "KCl"], { type: "precipitation" });
addReaction(["CuCl2", "NaOH"], ["Cu(OH)2", "NaCl"], { type: "precipitation" });
addReaction(["ZnCl2", "NaOH"], ["Zn(OH)2", "NaCl"], { type: "precipitation" });
addReaction(["Ca(NO3)2", "Na2CO3"], ["CaCO3", "NaNO3"], { type: "precipitation" });
addReaction(["P4", "Cl2"], ["PCl3"], { type: "synthesis" });
addReaction(["C3H6", "H2"], ["C3H8"], { type: "organic" });
addReaction(["C2H2", "H2"], ["C2H4"], { type: "organic" });
addReaction(["C2H2", "HCl"], ["C2H3Cl"], { type: "organic" });
addReaction(["C6H6", "Cl2"], ["C6H5Cl", "HCl"], { type: "organic" });

export const reactions: ReactionDataLike[] = list;
export function findReaction(reactants: string[]): ReactionDataLike | undefined { return usedReactantSets.get([...reactants].sort().join("+")); }
export function reactantFormulas(): string[] { return Array.from(new Set(list.flatMap((reaction) => reaction.reactants))).sort(); }
export function reactionTypes(): string[] { return Array.from(new Set(list.map((reaction) => reaction.reactants.length === 2 ? "mix" : "single"))); }
