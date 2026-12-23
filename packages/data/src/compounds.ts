import { addAtom, canonicalHash, createGraph, formulaOfGraph, hillFormula, parseFormula, type MoleculeGraph } from "@atomia/chem";
import type { CompoundData, LocalizedText } from "./index";
import { graphFromSmiles } from "./smiles";
const loc = (en: string, fa: string): LocalizedText => ({ en, fa });
export const compoundCategoryLabels: Record<string, LocalizedText> = {
  water: loc("Water", "آب"), organic: loc("Organic compound", "ترکیب آلی"), aromatic: loc("Aromatic compound", "ترکیب آروماتیک"),
  acid: loc("Acid", "اسید"), base: loc("Base", "باز"), gas: loc("Gas", "گاز"), oxide: loc("Oxide", "اکسید"),
  "ionic-salt": loc("Ionic salt", "نمک یونی"), biomolecule: loc("Biomolecule", "زیست‌مولکول"), inorganic: loc("Inorganic compound", "ترکیب معدنی")
};
interface CompoundSpec { en: string; fa: string; smiles?: string; formula?: string; category: string; properties?: Record<string, LocalizedText>; uses?: LocalizedText[]; hazards?: LocalizedText[]; funFact?: LocalizedText; curation?: "curated" | "template"; }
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
    funFact: spec.funFact ?? loc(`${spec.en} has the formula ${displayFormula}.`, `${spec.fa} فرمول ${displayFormula} را دارد.`),
    curation: spec.curation ?? "curated"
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
for (let n = 1; n <= 20; n++) addCompound({ en: n === 1 ? "Methane" : n === 2 ? "Ethane" : `${STEMS[n]}ane`, fa: ALKANE_FA[n], smiles: "C".repeat(n), category: "organic", curation: "template" });
for (let n = 2; n <= 15; n++) addCompound({ en: n === 2 ? "Ethene" : n === 3 ? "Propene" : `${STEMS[n]}ene`, fa: ALKENE_FA[n], smiles: `${"C".repeat(n - 1)}=C`, category: "organic", curation: "template" });
for (let n = 2; n <= 10; n++) addCompound({ en: n === 2 ? "Ethyne" : n === 3 ? "Propyne" : `${STEMS[n]}yne`, fa: ALKYNE_FA[n], smiles: `${"C".repeat(n - 1)}#C`, category: "organic", curation: "template" });
for (let n = 1; n <= 12; n++) addCompound({ en: n === 1 ? "Methanol" : n === 2 ? "Ethanol" : `${STEMS[n]}an-1-ol`, fa: `${ALKANE_FA[n]}ول`, smiles: `${"C".repeat(n)}O`, category: "organic", curation: "template" });
for (let n = 1; n <= 12; n++) addCompound({ en: `${STEMS[n]}anoic acid`, fa: `اسید ${ALKANE_FA[n].replace(/ان$/, "انوئیک")}`, smiles: n === 1 ? "OC=O" : `${"C".repeat(n - 1)}C(=O)O`, category: "acid", curation: "template" });
for (let n = 1; n <= 10; n++) addCompound({ en: `${STEMS[n]}anal`, fa: `${ALKANE_FA[n]}‌آل`, smiles: `${"C".repeat(n - 1)}C=O`, category: "organic", curation: "template" });
for (let n = 3; n <= 12; n++) addCompound({ en: `${STEMS[n]}anone`, fa: `${ALKANE_FA[n]}ون`, smiles: `${"C".repeat(n - 2)}C(=O)C`, category: "organic", curation: "template" });
for (let n = 1; n <= 12; n++) addCompound({ en: `${STEMS[n]}anamine`, fa: `${ALKANE_FA[n]}‌آمین`, smiles: `${"C".repeat(n)}N`, category: "base", curation: "template" });
for (let n = 2; n <= 12; n++) addCompound({ en: `${STEMS[n]}anenitrile`, fa: `${ALKANE_FA[n]}نیتریل`, smiles: `${"C".repeat(n - 1)}C#N`, category: "organic", curation: "template" });
for (let m = 1; m <= 10; m++) addCompound({ en: `${STEMS[m]}oxy${STEMS[m]}ane`, fa: `دی${ALKYL_FA[m]} اتر`, smiles: `${"C".repeat(m)}O${"C".repeat(m)}`, category: "organic", curation: "template" });
for (let n = 2; n <= 12; n++) addCompound({ en: `${STEMS[n]}ane-1,${n}-diol`, fa: `${ALKANE_FA[n]}‌دی‌ال`, smiles: `OC${"C".repeat(n - 2)}CO`, category: "organic", curation: "template" });
for (let n = 1; n <= 10; n++) addCompound({ en: `${STEMS[n]}anethiol`, fa: `${ALKANE_FA[n]}‌تیول`, smiles: `${"C".repeat(n)}S`, category: "organic", curation: "template" });
for (let n = 1; n <= 8; n++) {
  const alkane = n === 1 ? "methane" : n === 2 ? "ethane" : `${STEMS[n]}ane`;
  for (const [symbol, prefix, faPrefix] of [["Cl", "chloro", "کلرو"], ["Br", "bromo", "برومو"]] as const) {
    addCompound({ en: n === 1 ? `${prefix}methane` : `1-${prefix}${alkane}`, fa: `${faPrefix}${ALKANE_FA[n]}`, smiles: `${"C".repeat(n)}${symbol}`, category: "organic", curation: "template" });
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
    addCompound({ en: `${cation.en} ${anion.en}`, fa: `${cation.fa} ${anion.fa}`, formula, category: "ionic-salt", curation: "template" });
  }
}
const EXTRA_FUN_FACTS: Record<string, LocalizedText> = {
  H2O: loc("A water molecule is bent — that shape makes ice float.", "مولکول آب خمیده است — همین شکل باعث می‌شود یخ روی آب شناور بماند."),
  CH4: loc("Natural gas is mostly methane — one carbon holding four hydrogens.", "گاز طبیعی بیشتر متان است — یک کربن که چهار هیدروژن را نگه داشته."),
  NH3: loc("Ammonia is made industrially by the Haber process.", "آمونیاک در صنعت با فرایند هابر ساخته می‌شود."),
  CO2: loc("Carbon dioxide is a greenhouse gas and the fizz in soda.", "کربن دی‌اکسید یک گاز گلخانه‌ای و حباب‌ساز نوشابه است."),
  O2: loc("Oxygen gas has a double bond between two oxygen atoms.", "گاز اکسیژن یک پیوند دوگانه بین دو اتم اکسیژن دارد."),
  N2: loc("Nitrogen gas has a very strong triple bond.", "گاز نیتروژن یک پیوند سه‌گانه بسیار قوی دارد."),
  C2H6O: loc("Ethanol is the alcohol in fermentation and hand sanitisers.", "اتانول الکل تخمیر و ضدعفونی‌کننده‌های دست است."),
  C2H4O2: loc("Acetic acid gives vinegar its sour taste.", "استیک اسید طعم ترش سرکه را می‌سازد."),
  C6H12O6: loc("Glucose is the sugar cells burn for energy.", "گلوکز قندی است که سلول‌ها برای انرژی می‌سوزانند."),
  C6H6: loc("Benzene has a flat hexagonal ring of six carbons.", "بنزن یک حلقه شش‌گوش مسطح از شش کربن دارد."),
  C8H10N4O2: loc("Caffeine is the wake-up molecule in coffee and tea.", "کافئین مولکول بیدارکننده قهوه و چای است."),
  C9H8O4: loc("Aspirin comes from a compound once found in willow bark.", "آسپیرین از ترکیبی می‌آید که زمانی در پوست بید پیدا می‌شد."),
  C6H8O7: loc("Citric acid gives lemons and oranges their tartness.", "سیتریک اسید ترشی لیمو و پرتقال را می‌سازد."),
  C6H8O6: loc("Vitamin C helps the body build healthy collagen.", "ویتامین ث به بدن برای ساخت کلاژن سالم کمک می‌کند."),
  C8H18: loc("Octane is a common reference for petrol quality.", "اکتان معیار رایجی برای کیفیت بنزین است."),
  NaCl: loc("Table salt is an ionic crystal of sodium and chloride.", "نمک خوراکی بلور یونی سدیم و کلرید است."),
  NaHCO3: loc("Baking soda releases carbon dioxide bubbles in cakes.", "جوش شیرین در کیک حباب‌های کربن دی‌اکسید آزاد می‌کند.")
};
for (const compound of list) {
  if (compound.funFact.en.includes("has the formula") && EXTRA_FUN_FACTS[compound.formula]) {
    compound.funFact = EXTRA_FUN_FACTS[compound.formula];
  }
}
const EXPANSION_COMPOUNDS: Array<[string, string, string, string, LocalizedText]> = [
  ["Baking soda", "جوش شیرین", "NaHCO3", "ionic-salt", loc("Baking soda releases bubbles when it meets acid — that is how pancakes rise.", "جوش شیرین با اسید حباب آزاد می‌کند — پنکیک این‌طور پف می‌کند.")],
  ["Washing soda", "کربنات سدیم", "Na2CO3", "ionic-salt", loc("Used in glass making and water softening.", "در شیشه‌سازی و نرم کردن آب استفاده می‌شود.")],
  ["Bleach", "سفیدکننده", "NaClO", "ionic-salt", loc("Household bleach oxidises stains; never mix it with acids or ammonia.", "سفیدکننده خانگی لکه‌ها را اکسید می‌کند؛ هرگز آن را با اسید یا آمونیاک مخلوط نکنید.")],
  ["Slaked lime", "آهک هیدراته", "Ca(OH)2", "base", loc("Slaked lime is used to make mortar and adjust soil acidity.", "آهک هیدراته برای ساختن ملات و تنظیم اسیدیته خاک استفاده می‌شود.")],
  ["Gypsum", "گچ", "CaSO4", "ionic-salt", loc("Gypsum is the mineral used to make plasterboard.", "گچ همان کانی است که برای ساخت دیوار گچی استفاده می‌شود.")],
  ["Epsom salt", "نمک اپسوم", "MgSO4", "ionic-salt", loc("Epsom salt is a hydrated magnesium sulfate crystal.", "نمک اپسوم بلور منیزیم سولفات آبدار است.")],
  ["Blue vitriol", "کات کبود", "CuSO4", "ionic-salt", loc("Copper sulfate is bright blue when hydrated and white when dry.", "سولفات مس وقتی آبدار است آبی روشن و وقتی خشک است سفید است.")],
  ["Green vitriol", "زاج سبز", "FeSO4", "ionic-salt", loc("Iron sulfate was used in inks and dyes for centuries.", "سولفات آهن قرن‌ها در جوهر و رنگ استفاده می‌شد.")],
  ["Saltpetre", "شوره", "KNO3", "ionic-salt", loc("Potassium nitrate is an oxidiser used in fertilisers and fireworks.", "پتاسیم نیترات اکسیدکننده‌ای است که در کود و آتش‌بازی استفاده می‌شود.")],
  ["Permanganate", "پرمنگنات پتاسیم", "KMnO4", "ionic-salt", loc("Potassium permanganate is a deep purple oxidising crystal.", "پتاسیم پرمنگنات بلور اکسیدکننده بنفش تیره است.")],
  ["Dichromate", "دیکرومات پتاسیم", "K2Cr2O7", "ionic-salt", loc("Orange dichromate is a strong oxidiser and a hazardous waste.", "دیکرومات نارنجی اکسیدکننده قوی و پسماند خطرناک است.")],
  ["Lunar caustic", "نیترات نقره", "AgNO3", "ionic-salt", loc("Silver nitrate darkens in light and tests for chloride ions.", "نقره نیترات در نور تیره می‌شود و برای آزمایش یون کلرید است.")],
  ["Barite", "باریم سولفات", "BaSO4", "ionic-salt", loc("Barite is very insoluble — it blocks X-rays in medical scans.", "باریم سولفات بسیار نامحلول است — در تصویربرداری پزشکی پرتو ایکس را مسدود می‌کند.")],
  ["Bone phosphate", "کلسیم فسفات", "Ca3(PO4)2", "ionic-salt", loc("Calcium phosphate is the mineral part of bones and teeth.", "کلسیم فسفات بخش معدنی استخوان و دندان است.")],
  ["Ammonium nitrate", "آمونیوم نیترات", "NH4NO3", "ionic-salt", loc("A common nitrogen fertiliser that must be stored and handled safely.", "کود نیتروژنی رایجی که باید ایمن نگهداری و استفاده شود.")],
  ["Sal ammoniac", "آمونیوم کلرید", "NH4Cl", "ionic-salt", loc("Ammonium chloride is used in dry cells and salty-sweet sweets.", "آمونیوم کلرید در باتری خشک و شیرینی‌های شور‌وشیرین استفاده می‌شود.")],
  ["White vitriol", "روی سولفات", "ZnSO4", "ionic-salt", loc("Zinc sulfate is used in skin lotions and zinc plating.", "روی سولفات در لوسیون پوست و آبکاری روی استفاده می‌شود.")],
  ["Hypo", "تیوسولفات سدیم", "Na2S2O3", "ionic-salt", loc("Photographers used sodium thiosulfate as a fixer for film.", "عکاسان از سدیم تیوسولفات به عنوان ثبوت‌کننده فیلم استفاده می‌کردند.")],
  ["Sodium peroxide", "سدیم پراکسید", "Na2O2", "oxide", loc("Sodium peroxide releases oxygen and reacts vigorously with water.", "سدیم پراکسید اکسیژن آزاد می‌کند و با آب شدید واکنش می‌دهد.")],
  ["Alum", "آلوم", "Al2(SO4)3", "ionic-salt", loc("Aluminium sulfate helps purify drinking water.", "آلومینیوم سولفات به تصفیه آب آشامیدنی کمک می‌کند.")],
  ["Borax", "بوراکس", "Na2B4O7", "ionic-salt", loc("Borax is a borax mineral used in glass, detergents and slime.", "بوراکس کانی‌ای است که در شیشه، شوینده و لجن‌بازی استفاده می‌شود.")],
  ["Caustic potash", "پتاسیم هیدروکسید", "KOH", "base", loc("Potassium hydroxide is a strong base used to make soap.", "پتاسیم هیدروکسید باز قوی است که برای ساخت صابون استفاده می‌شود.")],
  ["Limewater", "آب آهک", "CaO", "oxide", loc("Quicklime reacts with water releasing heat to form slaked lime.", "آهک زنده با آب واکنش می‌دهد و با آزاد کردن گرما آهک هیدراته می‌سازد.")],
  ["Alum crystal", "کریستال آلوم", "KAl(SO4)2", "ionic-salt", loc("Potassium alum has been used to clarify water for centuries.", "آلوم پتاسیم قرن‌ها برای شفاف کردن آب استفاده شده است.")],
  ["Milk of magnesia", "شیر منیزیم", "Mg(OH)2", "base", loc("Magnesium hydroxide neutralises stomach acid gently.", "منیزیم هیدروکسید اسید معده را آرام خنثی می‌کند.")],
  ["Stearic acid", "استئاریک اسید", "C18H36O2", "acid", loc("Stearic acid is a long-chain fatty acid used in soaps and candles.", "استئاریک اسید یک اسید چرب زنجیره‌بلند است که در صابون و شمع استفاده می‌شود.")]
];
for (const [en, fa, formula, category, funFact] of EXPANSION_COMPOUNDS) addCompound({ en, fa, formula, category, funFact });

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
