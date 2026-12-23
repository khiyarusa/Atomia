#!/usr/bin/env node
// Stage 51/57 — Anti-paper gate run on real CI screenshots (canvas regions + 500ms motion pairs).
// Fails if a scene is flat/paper, static, mostly white, or if the deliberate flat fixture passes.
import fs from "node:fs";
import path from "node:path";
import { ANTI_PAPER_THRESHOLDS, evaluateAntiPaper, makeFlatFixturePng } from "./visual-assert.mjs";

const root = process.cwd();
const shotsDir = path.resolve(root, process.env.SCREENSHOT_OUT || "screenshots-current");
const manifestPath = path.resolve(root, process.env.SCREENSHOT_MANIFEST || path.join(shotsDir, "manifest.json"));
if (!fs.existsSync(manifestPath)) {
  console.error("Missing screenshot manifest:", manifestPath);
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const required = (process.env.VISUAL_REQUIRED || [
  "home-en.png", "home-fa.png", "home-en-light.png", "home-fa-light.png",
  "builder-en.png", "builder-fa.png", "builder-en-light.png", "builder-fa-light.png",
  "builder-tier-low-en.png", "builder-tier-low-fa.png",
  "gallery-en.png", "gallery-fa.png", "gallery-en-light.png", "gallery-fa-light.png",
  "reactions-en.png", "reactions-fa.png", "reactions-en-light.png", "reactions-fa-light.png",
  "states-en.png", "states-fa.png", "states-en-light.png", "states-fa-light.png",
  "sandbox-en.png", "sandbox-fa.png", "sandbox-en-light.png", "sandbox-fa-light.png",
  "periodic-en.png", "periodic-fa.png", "periodic-en-light.png", "periodic-fa-light.png",
  "quests-en.png", "quests-fa.png", "quests-en-light.png", "quests-fa-light.png",
  "quiz-en.png", "quiz-fa.png", "quiz-en-light.png", "quiz-fa-light.png",
  "periodic-detail-en.png"
].join(",")).split(",").map((s) => s.trim()).filter(Boolean);

const rows = [];
let failed = 0;
const failures = [];
for (const name of required) {
  const entry = manifest.shots?.[name];
  if (!entry) { failures.push(`${name}: missing shot in manifest`); rows.push(`| ${name} | missing | FAIL |`); failed++; continue; }
  const file = path.join(shotsDir, entry.file);
  if (!fs.existsSync(file)) { failures.push(`${name}: missing file ${file}`); rows.push(`| ${name} | missing file | FAIL |`); failed++; continue; }
  const png = fs.readFileSync(file);
  if (!entry.scene) { failures.push(`${name}: no 3D scene region recorded (the molecule view is not rendered in WebGL)`); rows.push(`| ${name} | no WebGL scene | FAIL |`); failed++; continue; }
  let secondFrame = null;
  if (entry.motion) {
    const secondPath = path.resolve(shotsDir, entry.motion);
    if (fs.existsSync(secondPath)) secondFrame = fs.readFileSync(secondPath);
    else failures.push(`${name}: missing 500ms motion frame ${entry.motion}`);
  } else {
    failures.push(`${name}: missing 500ms motion frame (animation proof required)`);
  }
  const result = evaluateAntiPaper({ png, region: entry.scene, secondFrame: secondFrame ?? undefined, reducedMotion: false });
  const m = result.metrics;
  rows.push(`| ${name} | ${m.width}x${m.height} | ${m.distinctColors} | ${m.luminanceRange} | ${m.brightFraction} | ${m.shadowFraction} | ${m.edgeDensity} | ${m.backgroundDistinctColors}/${m.backgroundNearWhiteFraction} | ${m.frameDiffFraction ?? "n/a"} | ${result.pass ? "PASS" : "FAIL"} |`);
  if (!result.pass) {
    failed++;
    failures.push(`${name}: ${result.failures.join("; ")}`);
  }
}
const flat = evaluateAntiPaper({ png: makeFlatFixturePng(), reducedMotion: false });
const flatCaught = !flat.pass && flat.failures.some((f) => f.startsWith("distinctColors") || f.startsWith("shadowFraction"));
if (!flatCaught) { failures.push("flat fixture was NOT caught by anti-paper assertions"); failed++; }

const md = [
  "# Atomia v5 — anti-paper visual proof report",
  "",
  `Generated: ${new Date().toISOString()}`,
  `Screenshots dir: ${path.relative(root, shotsDir)}`,
  `Thresholds: ${JSON.stringify(ANTI_PAPER_THRESHOLDS)}`,
  "",
  "| Shot | Size | Colors | Lum range | Bright | Shadow | Edges | Backdrop colors/white | Frame diff (500ms) | Result |",
  "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |",
  ...rows,
  "",
  `Flat 2D fixture (deliberate negative test): **${flat.pass ? "PASSED (BUG!)" : "FAIL as expected"}** — failures: ${flat.failures.join("; ")}`,
  "",
  failures.length === 0 ? "Result: PASS — all required scenes are lit 3D lab renders, alive across 500ms, and the flat fixture fails." : `Result: FAIL\n\n${failures.map((f) => `- ${f}`).join("\n")}`
].join("\n");
fs.writeFileSync(path.join(root, "visual-proof-report.md"), md + "\n");
console.log(md);
if (failed > 0 || !flatCaught) process.exit(1);
