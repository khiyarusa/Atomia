import type { LocalizedText } from "./index";
const loc = (en: string, fa: string): LocalizedText => ({ en, fa });

export interface SolubilityRule { id: string; rule: LocalizedText; soluble: boolean; exceptions: LocalizedText[]; }
export const solubilityRules: SolubilityRule[] = [
  { id: "nitrates", soluble: true, rule: loc("Most nitrate (NO3−) salts are soluble.", "بیشتر نمک‌های نیترات (NO3−) محلول‌اند."), exceptions: [] },
  { id: "ammonium", soluble: true, rule: loc("Ammonium (NH4+) and group-1 (Li+, Na+, K+) salts are soluble.", "نمک‌های آمونیوم (NH4+) و فلزهای گروه ۱ (Li+, Na+, K+) محلول‌اند."), exceptions: [] },
  { id: "chlorides", soluble: true, rule: loc("Most chloride salts are soluble.", "بیشتر نمک‌های کلرید محلول‌اند."), exceptions: [loc("Silver, lead and mercury chlorides are insoluble.", "کلریدهای نقره، سرب و جیوه نامحلول‌اند.")] },
  { id: "sulfates", soluble: true, rule: loc("Most sulfate salts are soluble.", "بیشتر نمک‌های سولفات محلول‌اند."), exceptions: [loc("Barium, lead and calcium sulfates are insoluble or only slightly soluble.", "سولفات‌های باریم، سرب و کلسیم نامحلول یا کم‌حل‌اند.")] },
  { id: "carbonates", soluble: false, rule: loc("Most carbonate and phosphate salts are insoluble.", "بیشتر نمک‌های کربنات و فسفات نامحلول‌اند."), exceptions: [loc("Group-1 and ammonium carbonates are soluble.", "کربنات‌های گروه ۱ و آمونیوم محلول‌اند.")] },
  { id: "hydroxides", soluble: false, rule: loc("Most hydroxide salts are insoluble.", "بیشتر نمک‌های هیدروکسید نامحلول‌اند."), exceptions: [loc("Group-1 hydroxides and barium hydroxide are soluble.", "هیدروکسیدهای گروه ۱ و باریم هیدروکسید محلول‌اند.")] },
  { id: "sulfides", soluble: false, rule: loc("Most metal sulfides are insoluble.", "بیشتر سولفیدهای فلزی نامحلول‌اند."), exceptions: [loc("Group-1 and ammonium sulfides are soluble.", "سولفیدهای گروه ۱ و آمونیوم محلول‌اند.")] }
];

export interface SolubilityExample { formula: string; name: LocalizedText; soluble: boolean; reason: LocalizedText; }
export const solubilityExamples: SolubilityExample[] = [
  { formula: "NaCl", name: loc("Sodium chloride", "سدیم کلرید"), soluble: true, reason: loc("Group-1 salt — soluble.", "نمک گروه ۱ — محلول.") },
  { formula: "AgCl", name: loc("Silver chloride", "نقره کلرید"), soluble: false, reason: loc("Chloride exception — falls as white precipitate.", "استثنای کلرید — رسوب سفید می‌دهد.") },
  { formula: "BaSO4", name: loc("Barium sulfate", "باریم سولفات"), soluble: false, reason: loc("Sulfate exception — white precipitate.", "استثنای سولفات — رسوب سفید.") },
  { formula: "KNO3", name: loc("Potassium nitrate", "پتاسیم نیترات"), soluble: true, reason: loc("Nitrate and group-1 — soluble.", "نیترات و گروه ۱ — محلول.") },
  { formula: "CaCO3", name: loc("Calcium carbonate", "کلسیم کربنات"), soluble: false, reason: loc("Carbonate — insoluble, turns mixtures milky.", "کربنات — نامحلول، مخلوط را شیری می‌کند.") },
  { formula: "Cu(OH)2", name: loc("Copper hydroxide", "مس هیدروکسید"), soluble: false, reason: loc("Hydroxide — pale blue precipitate.", "هیدروکسید — رسوب آبی روشن.") }
];
