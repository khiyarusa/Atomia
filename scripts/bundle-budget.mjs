#!/usr/bin/env node
// Shared CI bundle budget gate (Stage 36): initial JS ≤ 300 KB gzip, total JS ≤ 1.5 MB gzip.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

export const BUNDLE_BUDGETS = { initialJsGzipBytes: 300 * 1024, totalJsGzipBytes: 1536 * 1024 };

export function measureBundle(distDir = path.join(process.cwd(), "apps", "studio", "dist")) {
  const indexHtml = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
  const initialFiles = new Set();
  for (const match of indexHtml.matchAll(/(?:src|href)="\/?(assets\/[^"]+)"/g)) initialFiles.add(match[1].split("/").pop());
  const assetsDir = path.join(distDir, "assets");
  let initialGzip = 0; let totalGzip = 0; let totalRaw = 0;
  const chunks = [];
  for (const file of fs.readdirSync(assetsDir)) {
    if (!file.endsWith(".js")) continue;
    const raw = fs.readFileSync(path.join(assetsDir, file));
    const gz = zlib.gzipSync(raw).length;
    totalGzip += gz; totalRaw += raw.length;
    const initial = initialFiles.has(file);
    if (initial) initialGzip += gz;
    chunks.push({ file, rawBytes: raw.length, gzipBytes: gz, initial });
  }
  return { initialGzip, totalGzip, totalRaw, chunks: chunks.sort((a, b) => b.gzipBytes - a.gzipBytes) };
}

export function checkBundleBudgets(result, budgets = BUNDLE_BUDGETS) {
  const violations = [];
  if (result.initialGzip > budgets.initialJsGzipBytes) violations.push(`initial JS gzip ${result.initialGzip} > ${budgets.initialJsGzipBytes}`);
  if (result.totalGzip > budgets.totalJsGzipBytes) violations.push(`total JS gzip ${result.totalGzip} > ${budgets.totalJsGzipBytes}`);
  return violations;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const result = measureBundle();
  console.log(`Initial JS gzip: ${result.initialGzip} B (budget ${BUNDLE_BUDGETS.initialJsGzipBytes} B)`);
  console.log(`Total JS gzip: ${result.totalGzip} B (budget ${BUNDLE_BUDGETS.totalJsGzipBytes} B)`);
  const violations = checkBundleBudgets(result);
  if (violations.length > 0) {
    console.error("Bundle budget violations:\n- " + violations.join("\n- "));
    process.exit(1);
  }
  console.log("Bundle budgets PASS");
}
