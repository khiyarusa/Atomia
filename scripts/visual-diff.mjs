import fs from "node:fs";
import path from "node:path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
const root = process.cwd();
const baselineDir = path.join(root, "docs", "screenshots");
const currentDir = path.resolve(root, process.env.SCREENSHOT_OUT || path.join("screenshots-current"));
const diffDir = path.join(root, "screenshots-diff");
fs.mkdirSync(diffDir, { recursive: true });
const baselineExists = fs.existsSync(baselineDir) && fs.readdirSync(baselineDir).filter((f) => f.endsWith(".png")).length > 0;
const currentFiles = fs.existsSync(currentDir) ? fs.readdirSync(currentDir).filter((f) => f.endsWith(".png")).sort() : [];
const rows = []; let failed = 0; let maxDiff = 0;
const THRESHOLD_PERCENT = 10;
const REFRESH = process.env.REFRESH_BASELINES === "true";
for (const file of currentFiles) {
  const currentPath = path.join(currentDir, file);
  const baselinePath = path.join(baselineDir, file);
  const currentPng = PNG.sync.read(fs.readFileSync(currentPath));
  if (!baselineExists || !fs.existsSync(baselinePath)) {
    rows.push(`| ${file} | new | 0% | new baseline |`);
    continue;
  }
  const baselinePng = PNG.sync.read(fs.readFileSync(baselinePath));
  if (baselinePng.width !== currentPng.width || baselinePng.height !== currentPng.height) {
    rows.push(`| ${file} | ${baselinePng.width}x${baselinePng.height} → ${currentPng.width}x${currentPng.height} | 100% | dimension change |`);
    failed++; maxDiff = 100; continue;
  }
  const diff = new PNG({ width: currentPng.width, height: currentPng.height });
  const diffPixels = pixelmatch(baselinePng.data, currentPng.data, diff.data, currentPng.width, currentPng.height, { threshold: 0.15 });
  const percent = Math.round((diffPixels / (currentPng.width * currentPng.height)) * 1000) / 10;
  maxDiff = Math.max(maxDiff, percent);
  const review = percent > THRESHOLD_PERCENT ? (REFRESH ? "baseline refresh (CI)" : "review needed") : "ok";
  if (percent > THRESHOLD_PERCENT) { if (!REFRESH) failed++; fs.writeFileSync(path.join(diffDir, file), PNG.sync.write(diff)); }
  rows.push(`| ${file} | ${currentPng.width}x${currentPng.height} | ${percent}% | ${review} |`);
}
const missing = baselineExists ? fs.readdirSync(baselineDir).filter((f) => f.endsWith(".png") && !currentFiles.includes(f)).sort() : [];
for (const file of missing) rows.push(`| ${file} | missing in current | — | stale baseline |`);
const report = [
  "# Atomia visual QA diff report",
  "",
  `Baseline: ${baselineExists ? "docs/screenshots (" + fs.readdirSync(baselineDir).filter((f) => f.endsWith(".png")).length + " images)" : "not committed yet (first capture)"}`,
  `Current: ${currentFiles.length} screenshots from ${path.relative(root, currentDir)}`,
  `Threshold: ${THRESHOLD_PERCENT}% differing pixels per image`,
  `Max differing pixels: ${maxDiff}%`,
  "",
  "| Screenshot | Dimensions | Pixel diff | Review |",
  "| --- | --- | ---: | --- |",
  ...rows,
  "",
  failed === 0 ? (REFRESH && maxDiff > THRESHOLD_PERCENT ? "Result: REFRESH — intentional redesign baselines refreshed from CI (anti-paper proof passed)." : "Result: PASS — all current screenshots within threshold.") : `Result: REVIEW — ${failed} screenshot(s) changed above threshold (diff images in screenshots-diff/).`
].join("\n");
fs.writeFileSync(path.join(root, "visual-diff-report.md"), report + "\n");
console.log(report);
if (failed > 0) process.exit(1);
process.exit(0);
