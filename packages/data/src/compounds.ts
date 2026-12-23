import { addAtom, canonicalHash, createGraph, formulaOfGraph, hillFormula, parseFormula, type MoleculeGraph } from "@atomia/chem";
import type { CompoundData, LocalizedText } from "./index";
import { graphFromSmiles } from "./smiles";
const loc = (en: string, fa: string): LocalizedText => ({ en, fa });
export const compoundCategoryLabels: Record<string, LocalizedText> = {
  water: loc("Water", "آب"), organic: loc("Organic compound", "ترکیب آلی"), aromatic: loc("Aromatic compound", "ترکیب آروماتیک"),
  acid: loc("Acid", "اسید"), base: loc("Base", "باز"), gas: loc("Gas", "گاز"), oxide: loc("Oxide", "اکسید"),
  "ionic-salt": loc("Ionic salt", "نمک یونی"), biomolecule: loc("Biomolecule", "زیست‌مولکول"), inorganic: loc("Inorganic compound", "ترکیب معدنی")
};
interface CompoundSpec { en: string; fa: string; smiles?: string; formula?: string; category: string; properties?: Record<string, LocalizedText>; uses?: LocalizedText[]; hazards?: LocalizedText[]; funFact?: LocalizedText; }
const list: CompoundData[] = [];
const idCounts = new Map<string, number>();
const exactHashIndex = new Map<string, CompoundData>();
const formulaIndex = new Map<string, CompoundData>();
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
  const compound: CompoundData = {
    id, formula: displayFormula, name: loc(spec.en, spec.fa), graph, category: spec.category,
    properties: spec.properties ?? {}, uses: spec.uses ?? [], hazards: spec.hazards ?? [],
    funFact: spec.funFact ?? loc(`${spec.en} has the formula ${displayFormula}.`, `${spec.fa} فرمول ${displayFormula} را دارد.`)
  };
  list.push(compound);
  if (spec.smiles) { const hash = canonicalHash(graph); if (!exactHashIndex.has(hash)) exactHashIndex.set(hash, compound); }
  const formulaKey = hillFormula(parseFormula(displayFormula));
  if (!formulaIndex.has(formulaKey)) formulaIndex.set(formulaKey, compound);
  return compound;
}
addCompound({ en: "Water", fa: "آب", smiles: "O", category: "water",
  properties: { state: loc("Liquid at room temperature", "مایع در دمای اتاق"), melting: loc("0 °C", "۰ درجه سانتی‌گراد"), boiling: loc("100 °C", "۱۰۰ درجه سانتی‌گراد") },
  uses: [loc("Drinking, cooking and every known living cell", "نوشیدن، آشپزی و همه سلول‌های زنده شناخته‌شده")],
  funFact: loc("A water molecule is bent — that shape makes ice float.", "مولکول آب خمیده است — همین شکل باعث می‌شود یخ روی آب شناور بماند.") });
addCompound({ en: "Methane", fa: "متان", smiles: "C", category: "organic", funFact: loc("The main gas in natural gas, made of one carbon and four hydrogens.", "گاز اصلی گاز طبیعی، ساخته‌شده از یک کربن و چهار هیدروژن.") });
addCompound({ en: "Ammonia", fa: "آمونیاک", smiles: "N", category: "base", properties: { odor: loc("Sharp, pungent smell", "بوی تند و زننده") }, uses: [loc("Fertilisers", "کودها")] });
addCompound({ en: "Oxygen gas", fa: "گاز اکسیژن", smiles: "O=O", category: "gas", funFact: loc("Two oxygen atoms share a double bond.", "دو اتم اکسیژن یک پیوند دوگانه را به اشتراک می‌گذارند.") });
addCompound({ en: "Nitrogen gas", fa: "گاز نیتروژن", smiles: "N#N", category: "gas", funFact: loc("A very strong triple bond makes nitrogen gas calm and unreactive.", "پیوند سه‌گانه بسیار قوی باعث می‌شود گاز نیتروژن آرام و کم‌واکنش باشد.") });
addCompound({ en: "Hydrogen gas", fa: "گاز هیدروژن", smiles: "[H][H]", category: "gas" });
addCompound({ en: "Carbon dioxide", fa: "کربن دی‌اکسید", smiles: "O=C=O", category: "oxide", funFact: loc("Plants turn carbon dioxide and water into sugar using sunlight.", "گیاهان با نور خورشید کربن دی‌اکسید و آب را به قند تبدیل می‌کنند.") });
addCompound({ en: "Carbon monoxide", fa: "کربن مونوکسید", smiles: "[C-]#[O+]", category: "gas", hazards: [loc("Toxic — never breathe it.", "سمی — هرگز آن را تنفس نکنید.")] });
addCompound({ en: "Hydrogen chloride", fa: "هیدروژن کلرید", smiles: "Cl", category: "acid", hazards: [loc("Corrosive gas.", "گاز خورنده.")] });
addCompound({ en: "Hydrogen sulfide", fa: "هیدروژن سولفید", smiles: "S", category: "gas", hazards: [loc("Toxic and smells of rotten eggs.", "سمی است و بوی تخم‌مرغ فاسد می‌دهد.")] });
addCompound({ en: "Sulfur dioxide", fa: "سولفور دی‌اکسید", smiles: "O=S=O", category: "oxide", hazards: [loc("Irritating gas.", "گاز محرک.")] });
addCompound({ en: "Sulfur trioxide", fa: "سولفور تری‌اکسید", smiles: "O=S(=O)=O", category: "oxide", hazards: [loc("Reacts violently with water.", "با آب به‌شدت واکنش می‌دهد.")] });
addCompound({ en: "Nitric oxide", fa: "نیتریک اکسید", smiles: "[N]=O", category: "gas" });
addCompound({ en: "Nitrogen dioxide", fa: "نیتروژن دی‌اکسید", smiles: "O=[N]=O", category: "gas", hazards: [loc("Toxic brown gas.", "گاز قهوه‌ای سمی.")] });
addCompound({ en: "Nitrous oxide", fa: "نیتروز اکسید", smiles: "[N-]=[N+]=O", category: "gas" });
addCompound({ en: "Ozone", fa: "اوزون", smiles: "[O-][O+]=O", category: "gas" });
addCompound({ en: "Hydrogen peroxide", fa: "هیدروژن پراکسید", smiles: "OO", category: "oxide", hazards: [loc("Irritating to skin and eyes.", "برای پوست و چشم محرک است.")] });
addCompound({ en: "Hydrazine", fa: "هیدرازین", smiles: "NN", category: "base", hazards: [loc("Toxic and reactive.", "سمی و واکنش‌گر است.")] });
addCompound({ en: "Phosphoric acid", fa: "فسفریک اسید", smiles: "OP(=O)(O)O", category: "acid" });
addCompound({ en: "Sulfuric acid", fa: "سولفوریک اسید", smiles: "OS(=O)(=O)O", category: "acid", hazards: [loc("Strongly corrosive.", "به‌شدت خورنده.")] });
addCompound({ en: "Nitric acid", fa: "نیتریک اسید", smiles: "O[N+](=O)[O-]", category: "acid", hazards: [loc("Corrosive and oxidising.", "خورنده و اکسیدکننده.")] });
addCompound({ en: "Carbonic acid", fa: "کربنیک اسید", smiles: "OC(=O)O", category: "acid" });
addCompound({ en: "Hydrofluoric acid", fa: "هیدروفلوئوریک اسید", smiles: "F", category: "acid", hazards: [loc("Very dangerous — etches glass and burns skin.", "بسیار خطرناک — شیشه را می‌خورد و پوست را می‌سوزاند.")] });
addCompound({ en: "Hydrobromic acid", fa: "هیدروبرومیک اسید", smiles: "Br", category: "acid" });
addCompound({ en: "Hydroiodic acid", fa: "هیدرویودیک اسید", smiles: "I", category: "acid" });
const STEMS = ["", "meth", "eth", "prop", "but", "pent", "hex", "hept", "oct", "non", "dec", "undec", "dodec", "tridec", "tetradec", "pentadec", "hexadec", "heptadec", "octadec", "nonadec", "icos"];
const ALKANE_FA = ["", "متان", "اتان", "پروپان", "بوتان", "پنتان", "هکسان", "هپتان", "اکتان", "نونان", "دکان", "اوندکان", "دودکان", "تریدکان", "تترادکان", "پنتادکان", "هگزادکان", "هپتادکان", "اکتادکان", "نونادکان", "ایکوزان"];
const ALKENE_FA = ["", "", "اتن", "پروپن", "بوتن", "پنتن", "هکسن", "هپتن", "اکتن", "نونن", "دکن", "اوندکن", "دودکن", "تریدکن", "تترادکن", "پنتادکن"];
const ALKYNE_FA = ["", "", "اتین", "پروپین", "بوتین", "پنتین", "هگزین", "هپتین", "اکتین", "نونین", "دکین"];
const ALKYL_FA = ["", "متیل", "اتیل", "پروپیل", "بوتیل", "پنتیل", "هگزیل", "هپتیل", "اکتیل", "نونیل", "دسیل"];
for (let n = 1; n <= 20; n++) addCompound({ en: n === 1 ? "Methane" : n === 2 ? "Ethane" : `${STEMS[n]}ane`, fa: ALKANE_FA[n], smiles: "C".repeat(n), category: "organic" });
for (let n = 2; n <= 15; n++) addCompound({ en: n === 2 ? "Ethene" : n === 3 ? "Propene" : `${STEMS[n]}ene`, fa: ALKENE_FA[n], smiles: `${"C".repeat(n - 1)}=C`, category: "organic" });
for (let n = 2; n <= 10; n++) addCompound({ en: n === 2 ? "Ethyne" : n === 3 ? "Propyne" : `${STEMS[n]}yne`, fa: ALKYNE_FA[n], smiles: `${"C".repeat(n - 1)}#C`, category: "organic" });
for (let n = 1; n <= 12; n++) addCompound({ en: n === 1 ? "Methanol" : n === 2 ? "Ethanol" : `${STEMS[n]}an-1-ol`, fa: `${ALKANE_FA[n]}ول`, smiles: `${"C".repeat(n)}O`, category: "organic" });
for (let n = 1; n <= 12; n++) addCompound({ en: `${STEMS[n]}anoic acid`, fa: `اسید ${ALKANE_FA[n].replace(/ان$/, "انوئیک")}`, smiles: n === 1 ? "OC=O" : `${"C".repeat(n - 1)}C(=O)O`, category: "acid" });
for (let n = 1; n <= 10; n++) addCompound({ en: `${STEMS[n]}anal`, fa: `${ALKANE_FA[n]}‌آل`, smiles: `${"C".repeat(n - 1)}C=O`, category: "organic" });
for (let n = 3; n <= 12; n++) addCompound({ en: `${STEMS[n]}anone`, fa: `${ALKANE_FA[n]}ون`, smiles: `${"C".repeat(n - 2)}C(=O)C`, category: "organic" });
for (let n = 1; n <= 12; n++) addCompound({ en: `${STEMS[n]}anamine`, fa: `${ALKANE_FA[n]}‌آمین`, smiles: `${"C".repeat(n)}N`, category: "base" });
for (let n = 2; n <= 12; n++) addCompound({ en: `${STEMS[n]}anenitrile`, fa: `${ALKANE_FA[n]}نیتریل`, smiles: `${"C".repeat(n - 1)}C#N`, category: "organic" });
for (let m = 1; m <= 10; m++) addCompound({ en: `${STEMS[m]}oxy${STEMS[m]}ane`, fa: `دی${ALKYL_FA[m]} اتر`, smiles: `${"C".repeat(m)}O${"C".repeat(m)}`, category: "organic" });
for (let n = 2; n <= 12; n++) addCompound({ en: `${STEMS[n]}ane-1,${n}-diol`, fa: `${ALKANE_FA[n]}‌دی‌ال`, smiles: `OC${"C".repeat(n - 2)}CO`, category: "organic" });
for (let n = 1; n <= 10; n++) addCompound({ en: `${STEMS[n]}anethiol`, fa: `${ALKANE_FA[n]}‌تیول`, smiles: `${"C".repeat(n)}S`, category: "organic" });
for (let n = 1; n <= 8; n++) {
  const alkane = n === 1 ? "methane" : n === 2 ? "ethane" : `${STEMS[n]}ane`;
  for (const [symbol, prefix, faPrefix] of [["Cl", "chloro", "کلرو"], ["Br", "bromo", "برومو"]] as const) {
    addCompound({ en: n === 1 ? `${prefix}methane` : `1-${prefix}${alkane}`, fa: `${faPrefix}${ALKANE_FA[n]}`, smiles: `${"C".repeat(n)}${symbol}`, category: "organic" });
  }
}
const AMINO_ACIDS: Array<[string, string, string?]> = [
  ["Glycine", "گلیسین", "NCC(=O)O"], ["Alanine", "آلانین", "CC(N)C(=O)O"], ["Valine", "والین", "CC(C)C(N)C(=O)O"],
  ["Leucine", "لوسین", "CC(C)CC(N)C(=O)O"], ["Isoleucine", "ایزولوسین", "CCC(C)C(N)C(=O)O"], ["Serine", "سرین", "OCC(N)C(=O)O"],
  ["Threonine", "ترئونین", "CC(O)C(N)C(=O)O"], ["Cysteine", "سیستئین", "SCC(N)C(=O)O"], ["Methionine", "متیونین", "CSCCC(N)C(=O)O"],
  ["Aspartic acid", "آسپارتیک اسید", "OC(=O)CC(N)C(=O)O"], ["Glutamic acid", "گلوتامیک اسید", "OC(=O)CCC(N)C(=O)O"],
  ["Asparagine", "آسپاراژین", "NC(=O)CC(N)C(=O)O"], ["Glutamine", "گلوتامین", "NC(=O)CCC(N)C(=O)O"],
  ["Lysine", "لیزین", "NCCCCC(N)C(=O)O"], ["Arginine", "آرژینین", "NC(=N)NCCCC(N)C(=O)O"],
  ["Phenylalanine", "فنیل‌آلانین", "NC(CC1=CC=CC=C1)C(=O)O"], ["Tyrosine", "تیروزین", "NC(CC1=CC=C(O)C=C1)C(=O)O"], ["Proline", "پرولین", "OC(=O)C1CCCN1"]
];
for (const [en, fa, smiles] of AMINO_ACIDS) addCompound({ en, fa, smiles, category: "biomolecule" });
addCompound({ en: "Histidine", fa: "هیستیدین", formula: "C6H9N3O2", category: "biomolecule" });
addCompound({ en: "Tryptophan", fa: "تریپتوفان", formula: "C11H12N2O2", category: "biomolecule" });
const CURATED_FORMULA: Array<[string, string, string, string]> = [
  ["Benzene", "بنزن", "C6H6", "aromatic"], ["Toluene", "تولوئن", "C7H8", "aromatic"], ["Phenol", "فنل", "C6H6O", "aromatic"],
  ["Aniline", "آنیلین", "C6H7N", "base"], ["Benzoic acid", "بنزوئیک اسید", "C7H6O2", "acid"], ["Salicylic acid", "سالیسیلیک اسید", "C7H6O3", "acid"],
  ["Naphthalene", "نفتالن", "C10H8", "aromatic"], ["Anthracene", "آنتراسن", "C14H10", "aromatic"], ["Pyridine", "پیریدین", "C5H5N", "aromatic"],
  ["Furan", "فوران", "C4H4O", "aromatic"], ["Thiophene", "تیوفن", "C4H4S", "aromatic"], ["Pyrrole", "پیرول", "C4H5N", "aromatic"],
  ["Imidazole", "ایمیدازول", "C3H4N2", "aromatic"], ["Pyrimidine", "پیریمیدین", "C4H4N2", "aromatic"], ["Purine", "پورین", "C5H4N4", "aromatic"],
  ["Indole", "ایندول", "C8H7N", "aromatic"], ["Quinoline", "کینولین", "C9H7N", "aromatic"], ["Isoquinoline", "ایزوکینولین", "C9H7N", "aromatic"],
  ["Biphenyl", "بی‌فنیل", "C12H10", "aromatic"], ["Styrene", "استایرن", "C8H8", "aromatic"], ["Anisole", "آنیزول", "C7H8O", "aromatic"],
  ["Benzaldehyde", "بنزآلدهید", "C7H6O", "aromatic"], ["Acetophenone", "استوفنون", "C8H8O", "aromatic"],
  ["o-Xylene", "اورتو‌زایلن", "C8H10", "aromatic"], ["m-Xylene", "متا‌زایلن", "C8H10", "aromatic"], ["p-Xylene", "پارا‌زایلن", "C8H10", "aromatic"],
  ["Cresol", "کرسول", "C7H8O", "aromatic"], ["Caffeine", "کافئین", "C8H10N4O2", "biomolecule"], ["Aspirin", "آسپیرین", "C9H8O4", "biomolecule"],
  ["Paracetamol", "استامینوفن", "C8H9NO2", "biomolecule"], ["Ibuprofen", "ایبوپروفن", "C13H18O2", "biomolecule"], ["Vitamin C", "ویتامین ث", "C6H8O6", "biomolecule"],
  ["Adenine", "آدنین", "C5H5N5", "biomolecule"], ["Guanine", "گوانین", "C5H5N5O", "biomolecule"], ["Cytosine", "سیتوزین", "C4H5N3O", "biomolecule"],
  ["Thymine", "تیمین", "C5H6N2O2", "biomolecule"], ["Uracil", "اوراسیل", "C4H4N2O2", "biomolecule"], ["Sucrose", "ساکارز", "C12H22O11", "biomolecule"],
  ["Lactose", "لاکتوز", "C12H22O11", "biomolecule"], ["Urea", "اوره", "CH4N2O", "biomolecule"],
  ["Calcium oxide", "کلسیم اکسید", "CaO", "oxide"], ["Magnesium oxide", "منیزیم اکسید", "MgO", "oxide"], ["Aluminium oxide", "آلومینیوم اکسید", "Al2O3", "oxide"],
  ["Iron(III) oxide", "آهن(III) اکسید", "Fe2O3", "oxide"], ["Iron(II,III) oxide", "آهن(II,III) اکسید", "Fe3O4", "oxide"], ["Copper(II) oxide", "مس(II) اکسید", "CuO", "oxide"],
  ["Zinc oxide", "روی اکسید", "ZnO", "oxide"], ["Titanium dioxide", "تیتانیوم دی‌اکسید", "TiO2", "oxide"], ["Silicon dioxide", "سیلیسیم دی‌اکسید", "SiO2", "oxide"],
  ["Sodium oxide", "سدیم اکسید", "Na2O", "oxide"], ["Potassium oxide", "پتاسیم اکسید", "K2O", "oxide"], ["Phosphorus pentoxide", "فسفر پنتاکسید", "P4O10", "oxide"]
];
for (const [en, fa, formula, category] of CURATED_FORMULA) addCompound({ en, fa, formula, category });
const CURATED_SMILES: Array<[string, string, string, string]> = [
  ["Acetic acid", "استیک اسید", "CC(=O)O", "acid"], ["Formic acid", "فرمیک اسید", "OC=O", "acid"], ["Propionic acid", "پروپیونیک اسید", "CCC(=O)O", "acid"],
  ["Lactic acid", "لاکتیک اسید", "CC(O)C(=O)O", "acid"], ["Citric acid", "سیتریک اسید", "OC(=O)CC(O)(C(=O)O)CC(=O)O", "acid"], ["Oxalic acid", "اگزالیک اسید", "OC(=O)C(=O)O", "acid"],
  ["Acetone", "استون", "CC(=O)C", "organic"], ["Formaldehyde", "فرمالدهید", "C=O", "organic"], ["Acetaldehyde", "استالدهید", "CC=O", "organic"],
  ["Glucose", "گلوکز", "OCC1OC(O)C(O)C(O)C1O", "biomolecule"], ["Fructose", "فروکتوز", "OCC(=O)C(O)C(O)C(O)CO", "biomolecule"],
  ["Benzene ring", "حلقه بنزن", "C1=CC=CC=C1", "aromatic"], ["Toluene ring", "حلقه تولوئن", "CC1=CC=CC=C1", "aromatic"],
  ["Phenol ring", "حلقه فنل", "OC1=CC=CC=C1", "aromatic"], ["Aniline ring", "حلقه آنیلین", "NC1=CC=CC=C1", "aromatic"],
  ["Benzoic acid ring", "حلقه بنزوئیک اسید", "OC(=O)C1=CC=CC=C1", "aromatic"], ["Salicylic acid ring", "حلقه سالیسیلیک اسید", "OC(=O)C1=CC=CC=C1O", "aromatic"],
  ["Benzaldehyde ring", "حلقه بنزآلدهید", "O=CC1=CC=CC=C1", "aromatic"], ["Acetophenone ring", "حلقه استوفنون", "CC(=O)C1=CC=CC=C1", "aromatic"],
  ["Anisole ring", "حلقه آنیزول", "COC1=CC=CC=C1", "aromatic"], ["Styrene ring", "حلقه استایرن", "C=CC1=CC=CC=C1", "aromatic"],
  ["Naphthalene ring", "حلقه نفتالن", "C1=CC=C2C=CC=CC2=C1", "aromatic"], ["Pyridine ring", "حلقه پیریدین", "C1=CC=NC=C1", "aromatic"],
  ["Furan ring", "حلقه فوران", "C1=COC=C1", "aromatic"], ["Thiophene ring", "حلقه تیوفن", "C1=CSC=C1", "aromatic"], ["Pyrrole ring", "حلقه پیرول", "C1=CNC=C1", "aromatic"]
];
for (const [en, fa, smiles, category] of CURATED_SMILES) addCompound({ en, fa, smiles, category });
interface Ion { en: string; fa: string; formula: string; charge: number; }
const CATIONS: Ion[] = [
  { en: "Ammonium", fa: "آمونیوم", formula: "NH4", charge: 1 }, { en: "Lithium", fa: "لیتیوم", formula: "Li", charge: 1 }, { en: "Sodium", fa: "سدیم", formula: "Na", charge: 1 },
  { en: "Potassium", fa: "پتاسیم", formula: "K", charge: 1 }, { en: "Rubidium", fa: "روبیدیم", formula: "Rb", charge: 1 }, { en: "Caesium", fa: "سزیم", formula: "Cs", charge: 1 },
  { en: "Silver", fa: "نقره", formula: "Ag", charge: 1 }, { en: "Copper(I)", fa: "مس(I)", formula: "Cu", charge: 1 }, { en: "Magnesium", fa: "منیزیم", formula: "Mg", charge: 2 },
  { en: "Calcium", fa: "کلسیم", formula: "Ca", charge: 2 }, { en: "Strontium", fa: "استرانسیم", formula: "Sr", charge: 2 }, { en: "Barium", fa: "باریم", formula: "Ba", charge: 2 },
  { en: "Zinc", fa: "روی", formula: "Zn", charge: 2 }, { en: "Iron(II)", fa: "آهن(II)", formula: "Fe", charge: 2 }, { en: "Copper(II)", fa: "مس(II)", formula: "Cu", charge: 2 },
  { en: "Lead(II)", fa: "سرب(II)", formula: "Pb", charge: 2 }, { en: "Tin(II)", fa: "قلع(II)", formula: "Sn", charge: 2 }, { en: "Manganese(II)", fa: "منگنز(II)", formula: "Mn", charge: 2 },
  { en: "Cobalt(II)", fa: "کبالت(II)", formula: "Co", charge: 2 }, { en: "Nickel(II)", fa: "نیکل(II)", formula: "Ni", charge: 2 }, { en: "Cadmium", fa: "کادمیم", formula: "Cd", charge: 2 },
  { en: "Mercury(II)", fa: "جیوه(II)", formula: "Hg", charge: 2 }, { en: "Iron(III)", fa: "آهن(III)", formula: "Fe", charge: 3 }, { en: "Aluminium", fa: "آلومینیوم", formula: "Al", charge: 3 },
  { en: "Chromium(III)", fa: "کروم(III)", formula: "Cr", charge: 3 }, { en: "Bismuth(III)", fa: "بیسموت(III)", formula: "Bi", charge: 3 }, { en: "Gold(III)", fa: "طلا(III)", formula: "Au", charge: 3 }
];
const ANIONS: Ion[] = [
  { en: "fluoride", fa: "فلورید", formula: "F", charge: -1 }, { en: "chloride", fa: "کلرید", formula: "Cl", charge: -1 }, { en: "bromide", fa: "برومید", formula: "Br", charge: -1 },
  { en: "iodide", fa: "یدید", formula: "I", charge: -1 }, { en: "hydroxide", fa: "هیدروکسید", formula: "OH", charge: -1 }, { en: "nitrate", fa: "نیترات", formula: "NO3", charge: -1 },
  { en: "nitrite", fa: "نیتریت", formula: "NO2", charge: -1 }, { en: "hydrogen carbonate", fa: "هیدروژن‌کربنات", formula: "HCO3", charge: -1 }, { en: "acetate", fa: "استات", formula: "CH3COO", charge: -1 },
  { en: "chlorate", fa: "کلرات", formula: "ClO3", charge: -1 }, { en: "perchlorate", fa: "پرکلرات", formula: "ClO4", charge: -1 }, { en: "cyanide", fa: "سیانید", formula: "CN", charge: -1 },
  { en: "thiocyanate", fa: "تیوسیانات", formula: "SCN", charge: -1 }, { en: "permanganate", fa: "پرمنگنات", formula: "MnO4", charge: -1 }, { en: "dihydrogen phosphate", fa: "دی‌هیدروژن‌فسفات", formula: "H2PO4", charge: -1 },
  { en: "oxide", fa: "اکسید", formula: "O", charge: -2 }, { en: "sulfide", fa: "سولفید", formula: "S", charge: -2 }, { en: "sulfate", fa: "سولفات", formula: "SO4", charge: -2 },
  { en: "sulfite", fa: "سولفیت", formula: "SO3", charge: -2 }, { en: "carbonate", fa: "کربنات", formula: "CO3", charge: -2 }, { en: "oxalate", fa: "اگزالات", formula: "C2O4", charge: -2 },
  { en: "chromate", fa: "کرومات", formula: "CrO4", charge: -2 }, { en: "hydrogen phosphate", fa: "هیدروژن‌فسفات", formula: "HPO4", charge: -2 }, { en: "phosphate", fa: "فسفات", formula: "PO4", charge: -3 }
];
function gcd(a: number, b: number): number { let x = Math.abs(a); let y = Math.abs(b); while (y) [x, y] = [y, x % y]; return x || 1; }
function ionGroup(formula: string, count: number): string {
  const counts = parseFormula(formula);
  const polyatomic = Object.keys(counts).length > 1;
  const base = polyatomic && count > 1 ? `(${formula})` : formula;
  return count > 1 ? `${base}${count}` : base;
}
for (const cation of CATIONS) {
  for (const anion of ANIONS) {
    const common = gcd(cation.charge, Math.abs(anion.charge));
    const cationCount = Math.abs(anion.charge) / common;
    const anionCount = cation.charge / common;
    const formula = `${ionGroup(cation.formula, cationCount)}${ionGroup(anion.formula, anionCount)}`;
    const counts = parseFormula(formula);
    const totalAtoms = Object.values(counts).reduce((sum, value) => sum + value, 0);
    if (totalAtoms > 18) continue;
    addCompound({ en: `${cation.en} ${anion.en}`, fa: `${cation.fa} ${anion.fa}`, formula, category: "ionic-salt" });
  }
}
export const compounds: CompoundData[] = list;
export function compoundByFormula(formula: string): CompoundData | undefined {
  try { return formulaIndex.get(hillFormula(parseFormula(formula))); } catch { return undefined; }
}
export interface RecognitionResult { compound: CompoundData; match: "structure" | "formula"; }
export function recognizeCompound(graph: MoleculeGraph): RecognitionResult | null {
  if (graph.atoms.length === 0) return null;
  const exact = exactHashIndex.get(canonicalHash(graph));
  if (exact) return { compound: exact, match: "structure" };
  const byFormula = formulaIndex.get(formulaOfGraph(graph));
  if (byFormula) return { compound: byFormula, match: "formula" };
  return null;
}
