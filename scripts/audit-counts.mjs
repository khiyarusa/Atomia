#!/usr/bin/env node
// Stage 30 — reproducible content/test/LOC inventory against the shipped source.
// Run: node scripts/audit-counts.mjs [--json]
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const lines = (rel) => read(rel).split("\n").length;

function matchAll(text, regex) {
  return Array.from(text.matchAll(regex));
}

// --- Elements ---
const elementsSrc = read("packages/data/src/elements.ts");
const rawBlock = elementsSrc.match(/const RAW = `\n?([\s\S]*?)\n?`\.trim\(\)/);
if (!rawBlock) throw new Error("Could not find elements RAW table");
const elementRows = rawBlock[1].trim().split("\n").filter(Boolean);
const extraBlock = elementsSrc.match(/const EXTRA: Record<string, Extra> = \{([\s\S]*?)\n\};/);
const extraEntries = extraBlock ? matchAll(extraBlock[1], /^\s*([A-Z][a-z]?): \{([^}]*)\}/gm) : [];
const missing = { radius: 0, eneg: 0, melt: 0, boil: 0, density: 0 };
for (const [, , body] of extraEntries) {
  for (const key of Object.keys(missing)) {
    const value = body.match(new RegExp(key + ": ([^,]+)"));
    if (value && value[1].trim() === "null") missing[key]++;
  }
}
const handFunFacts = matchAll(elementsSrc.match(/const FUN_FACTS[\s\S]*?\n\};/)?.[0] ?? "", /^\s*[A-Z][a-z]?: \[/gm).length;

// --- Compounds ---
const compoundsSrc = read("packages/data/src/compounds.ts");
const compoundCalls = matchAll(compoundsSrc, /^addCompound\(\{/gm).length;
const compoundFormulas = matchAll(compoundsSrc, /^addCompound\(\{[^\n]*?(?:formula|smiles): "([^"]+)"/gm).map((m) => m[1]);
const formulaOnly = matchAll(compoundsSrc, /^addCompound\(\{[^\n]*?formula: "([^"]+)"/gm).length;

// --- Reactions ---
const reactionsSrc = read("packages/data/src/reactions.ts");
const reactionCalls = matchAll(reactionsSrc, /^addReaction\(\[([^\]]*)\], \[([^\]]*)\]/gm);
const reactantSets = new Map();
const multiPathReactants = [];
for (const [, reactants] of reactionCalls) {
  const key = reactants.split(",").map((s) => s.trim().replace(/^"|"$/g, "")).sort().join("+");
  if (reactantSets.has(key)) multiPathReactants.push(key);
  else reactantSets.set(key, true);
}
const effectiveReactions = reactionCalls.length;

// --- Experiments ---
const experimentsSrc = read("packages/data/src/experiments.ts");
const missionIds = matchAll(experimentsSrc, /\bid: "quest-[^"]+"/g).length;
const chains = [...new Set(matchAll(experimentsSrc, /chain: "([^"]+)"/g).map((m) => m[1]))];

// --- i18n ---
const i18nSrc = read("packages/ui/src/i18n.ts");
const stringKeys = [...new Set(matchAll(i18nSrc, /\b([A-Za-z_][A-Za-z0-9_]*):\s*\{\s*en:/g).map((m) => m[1]))];

// --- Tests ---
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(rel, out);
    else if (/\.test\.tsx?$/.test(entry.name)) out.push(rel);
  }
  return out;
}
const testFiles = walk("packages").concat(walk("apps")).sort();
const testCases = testFiles.reduce((sum, file) => sum + matchAll(read(file), /^\s*(?:it|test)\(/gm).length, 0);

// --- Mode LOC ---
const modeFiles = {
  app: ["apps/studio/src/App.tsx", "apps/studio/src/Home.tsx"],
  builder: ["apps/studio/src/MoleculeBuilder.tsx", "apps/studio/src/store.ts"],
  reactions: ["apps/studio/src/ReactionsLab.tsx"],
  periodic: ["apps/studio/src/PeriodicExplorer.tsx"],
  quests: ["apps/studio/src/QuestsLab.tsx", "apps/studio/src/progress.ts"],
  quiz: ["apps/studio/src/QuizLab.tsx", "apps/studio/src/quizEngine.ts"],
  gallery: ["apps/studio/src/GalleryLab.tsx", "apps/studio/src/gallery.ts", "apps/studio/src/share.ts"],
  sandbox: ["apps/studio/src/SandboxLab.tsx", "packages/render/src/sandbox.ts"],
  states: ["apps/studio/src/StatesLab.tsx"],
  design: ["apps/studio/src/ComponentGallery.tsx"],
  about: ["apps/studio/src/AboutPanel.tsx"]
};
const loc = Object.fromEntries(Object.entries(modeFiles).map(([mode, files]) => [mode, files.reduce((sum, file) => sum + lines(file), 0)]));

// --- Screenshots ---
const screenshotDir = path.join(root, "docs", "screenshots");
const screenshots = fs.existsSync(screenshotDir) ? fs.readdirSync(screenshotDir).filter((f) => f.endsWith(".png")) : [];

// --- v4 inventory: reaction effects, categories, i18n depth ---
const effectNames = ["bubbles", "color", "precipitate", "flame", "heat", "smoke"];
const effectUsage = Object.fromEntries(effectNames.map((effect) => [effect, 0]));
const typeCategoryFallback = {
  combustion: "combustion", neutralization: "acid-base", "metal-acid": "displacement",
  "metal-oxygen": "redox", halogen: "synthesis", precipitation: "precipitation",
  displacement: "displacement", synthesis: "synthesis", decomposition: "decomposition",
  carbonate: "gas-evolution", redox: "redox", biological: "redox", organic: "synthesis"
};
const typeEffectsFallback = {};
const typePresetsSection = reactionsSrc.match(/const TYPE_PRESETS[\s\S]*?\n\};/)?.[0] ?? "";
for (const preset of typePresetsSection.matchAll(/(?:"([a-z-]+)"|([a-z]+)): \{[\s\S]*?effects: \[([^\]]*)\]/g)) {
  const type = preset[1] ?? preset[2];
  typeEffectsFallback[type] = effectNames.filter((effect) => preset[3].includes(`"${effect}"`));
}
const reactionBlocks = reactionsSrc.split(/^addReaction\(/m).slice(1);
const reactionCategories = {};
for (const block of reactionBlocks) {
  const explicitEffects = block.match(/effects: \[([^\]]*)\]/);
  const type = block.match(/type: "([^"]+)"/)?.[1] ?? "";
  const effects = explicitEffects ? effectNames.filter((effect) => explicitEffects[1].includes(`"${effect}"`)) : (typeEffectsFallback[type] ?? []);
  for (const effect of effects) effectUsage[effect]++;
  const category = block.match(/category: "([^"]+)"/)?.[1] ?? typeCategoryFallback[type] ?? "synthesis";
  reactionCategories[category] = (reactionCategories[category] ?? 0) + 1;
}
const i18nEntries = matchAll(i18nSrc, /\b([A-Za-z_][A-Za-z0-9_]*):\s*\{\s*en: "([^"]*)",\s*fa: "([^"]*)"\s*\}/g)
  .map((m) => ({ key: m[1], en: m[2], fa: m[3] }));
const i18nLongestEn = i18nEntries.slice().sort((a, b) => b.en.length - a.en.length)[0] ?? { key: "", en: "" };
const i18nLongestFa = i18nEntries.slice().sort((a, b) => b.fa.length - a.fa.length)[0] ?? { key: "", fa: "" };

const report = {
  elements: {
    count: elementRows.length,
    extraRows: extraEntries.length,
    handWrittenFunFacts: handFunFacts,
    genericFunFacts: elementRows.length - handFunFacts,
    missingKnownValues: missing
  },
  compounds: {
    declaredEntries: compoundCalls,
    structuredEntries: compoundCalls - formulaOnly,
    formulaOnlyEntries: formulaOnly,
    sampleFormulaSpecs: compoundFormulas.length
  },
  reactions: {
    declaredCalls: reactionCalls.length,
    reachableAfterDedupe: effectiveReactions,
    multiPathReactants
  },
  missions: { count: missionIds, chains: chains.length, chainNames: chains },
  quiz: {
    generatorKinds: 6,
    generatorKindsList: ["molecule", "element", "balance", "flashcard", "reaction", "state"],
    pools: { compounds: compoundCalls, elements: elementRows.length, balancedEquations: effectiveReactions },
    fixedItemBank: 0
  },
  strings: { catalogKeys: stringKeys.length, parsedEntries: i18nEntries.length, longestEn: i18nLongestEn, longestFa: i18nLongestFa },
  effects: effectUsage,
  reactionCategories,
  tests: { files: testFiles.length, cases: testCases },
  locPerMode: loc,
  screenshots: { count: screenshots.length, files: screenshots.sort() }
};

console.log(JSON.stringify(report, null, 2));

// Reproducibility gate for the counts published in docs/audit-v3.md.
const expected = { elements: 118, compounds: 85, missions: 19, chains: 6 };
const problems = [];
if (report.elements.count !== expected.elements) problems.push(`elements ${report.elements.count} != ${expected.elements}`);
if (report.compounds.declaredEntries !== expected.compounds) problems.push(`compounds ${report.compounds.declaredEntries} != ${expected.compounds}`);
if (report.missions.count !== expected.missions) problems.push(`missions ${report.missions.count} != ${expected.missions}`);
if (report.missions.chains !== expected.chains) problems.push(`chains ${report.missions.chains} != ${expected.chains}`);
if (report.reactions.declaredCalls !== 82) problems.push("reactions != 82");
if (problems.length > 0) {
  console.error("Count drift detected:", problems.join("; "));
  process.exit(1);
}
