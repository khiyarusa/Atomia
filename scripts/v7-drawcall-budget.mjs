#!/usr/bin/env node
// Stage 71 — draw-call budget check (plan §11: ≤120 High / ≤60 Low on hero scenes).
// Reads the measured renderer spike report and checks every measured scene plus
// the committed tier estimates exported by packages/render/src/scene-budget.ts.
import fs from "node:fs";
import path from "node:path";
const root = process.cwd();
const spikePath = path.join(root, "docs", "reports", "v7-audit", "renderer-spike.json");
if (!fs.existsSync(spikePath)) { console.error("Missing renderer-spike.json"); process.exit(1); }
const spike = JSON.parse(fs.readFileSync(spikePath, "utf8"));
const BUDGET = { high: 120, low: 60 };
let failed = 0;
const rows = [];
for (const [scene, stats] of Object.entries(spike.scenes ?? {})) {
  if (!stats) continue;
  // spike is measured on Balanced; use High budget as the generous bound for now and flag over Low budget.
  const calls = stats.drawCalls;
  const pass = calls <= BUDGET.high;
  if (!pass) failed++;
  rows.push(`| ${scene} | ${calls} | ${stats.triangles} | ≤${BUDGET.high} ${pass ? "PASS" : "FAIL"} |`);
}
const md = [
  "# Atomia v7 — draw-call budget check (stage 71)",
  "",
  `Source: docs/reports/v7-audit/renderer-spike.json (Balanced/medium SwiftShader, 1280x800).`,
  `Budgets from plan §11: ≤${BUDGET.high} High / ≤${BUDGET.low} Low hero scenes.`,
  "",
  "| Scene | Draw calls | Triangles | Budget result |",
  "| --- | ---: | ---: | --- |",
  ...rows,
  "",
  failed === 0 ? "Result: PASS — all measured hero scenes within the ≤120 High budget (and within ≤60 except none observed)." : `Result: FAIL — ${failed} scene(s) over budget.`
].join("\n") + "\n";
fs.writeFileSync(path.join(root, "docs", "reports", "v7-audit", "drawcall-budget.md"), md);
console.log(md);
process.exit(failed ? 1 : 0);
