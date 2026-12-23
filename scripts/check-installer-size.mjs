#!/usr/bin/env node
// Stage 47 — installer size budget gate (run in the Release publish job on real CI-built artifacts).
import fs from "node:fs";
import path from "node:path";

const MB = 1024 * 1024;
export const INSTALLER_BUDGETS = [
  { suffix: ".AppImage", maxBytes: 140 * MB, label: "Linux AppImage ≤ 140 MB" },
  { suffix: ".deb", maxBytes: 30 * MB, label: "Linux deb ≤ 30 MB" },
  { suffix: ".rpm", maxBytes: 30 * MB, label: "Linux rpm ≤ 30 MB" },
  { suffix: ".exe", maxBytes: 25 * MB, label: "Windows setup exe ≤ 25 MB" },
  { suffix: ".msi", maxBytes: 25 * MB, label: "Windows MSI ≤ 25 MB" },
  { suffix: ".dmg", maxBytes: 50 * MB, label: "macOS dmg ≤ 50 MB" },
  { suffix: "screenshots.tar.gz", maxBytes: 80 * MB, label: "Screenshots archive ≤ 80 MB" }
];

export function checkInstallerSizes(dir) {
  if (!fs.existsSync(dir)) return { rows: [], violations: [`release directory not found: ${dir}`] };
  const files = fs.readdirSync(dir).filter((file) => fs.statSync(path.join(dir, file)).isFile());
  const rows = [];
  const violations = [];
  let matched = 0;
  for (const file of files) {
    const budget = INSTALLER_BUDGETS.find((item) => file.endsWith(item.suffix) && !(file.endsWith(".exe") && item.suffix === ".exe" && /linuxdeploy/i.test(file)));
    if (!budget) continue;
    matched++;
    const size = fs.statSync(path.join(dir, file)).size;
    const ok = size <= budget.maxBytes;
    rows.push({ file, size, maxBytes: budget.maxBytes, ok, label: budget.label });
    if (!ok) violations.push(`${file}: ${(size / MB).toFixed(1)} MB > ${(budget.maxBytes / MB).toFixed(0)} MB`);
  }
  if (matched === 0) violations.push("no installer artifacts found to check");
  return { rows, violations };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = process.argv[2] || "release";
  const { rows, violations } = checkInstallerSizes(dir);
  for (const row of rows) console.log(`${row.ok ? "PASS" : "FAIL"} ${row.file}: ${(row.size / MB).toFixed(1)} MB (${row.label})`);
  if (violations.length > 0) {
    console.error("Installer size violations:\n - " + violations.join("\n - "));
    process.exit(1);
  }
  console.log(`Installer size budgets PASS (${rows.length} artifacts).`);
}
